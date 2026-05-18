import { Router, Response } from "express";
import prisma from "../db";
import { authMiddleware, AuthRequest } from "../auth";
import ogs from "open-graph-scraper";
import dns from "dns";
import { URL } from "url";

const router = Router();

const BLOCKED_HOSTNAMES = ["localhost", "127.0.0.1", "0.0.0.0", "[::1]", "metadata.google.internal"];

function isUrlSafe(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    if (BLOCKED_HOSTNAMES.some((h) => parsed.hostname === h)) return false;
    if (parsed.hostname.endsWith(".internal") || parsed.hostname.endsWith(".local")) return false;
    if (/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function validateOwnership(userId: number, collectionId?: number | null, tagIds?: number[]) {
  if (collectionId) {
    const col = await prisma.collection.findFirst({ where: { id: collectionId, userId } });
    if (!col) throw new Error("Collection not found or not owned by you");
  }
  if (tagIds?.length) {
    const count = await prisma.tag.count({ where: { id: { in: tagIds }, userId } });
    if (count !== tagIds.length) throw new Error("One or more tags not found or not owned by you");
  }
}

router.post("/preview", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });
    if (!isUrlSafe(url)) return res.status(400).json({ error: "URL not allowed" });

    const { result } = await ogs({ url, timeout: 10000 });
    const domain = new URL(url).hostname.replace("www.", "");
    res.json({
      title: result.ogTitle || result.dcTitle || domain,
      description: result.ogDescription || result.dcDescription || "",
      imageUrl: result.ogImage?.[0]?.url || "",
      faviconUrl: result.favicon ? new URL(result.favicon, url).href : `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
      domain,
    });
  } catch (err: any) {
    try {
      const domain = new URL(req.body.url).hostname.replace("www.", "");
      res.json({
        title: domain,
        description: "",
        imageUrl: "",
        faviconUrl: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
        domain,
      });
    } catch {
      res.status(400).json({ error: "Invalid URL" });
    }
  }
});

router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const {
      search, collectionId, tagId, status, isFavorite, isArchived,
      domain, sort, order, page, limit, recent
    } = req.query;

    const where: any = { userId: req.userId, isArchived: isArchived === "true" };

    if (search) {
      const s = String(search);
      where.OR = [
        { title: { contains: s, mode: "insensitive" } },
        { description: { contains: s, mode: "insensitive" } },
        { notes: { contains: s, mode: "insensitive" } },
        { url: { contains: s, mode: "insensitive" } },
        { domain: { contains: s, mode: "insensitive" } },
        { tags: { some: { tag: { name: { contains: s, mode: "insensitive" } } } } },
      ];
    }
    if (collectionId) where.collectionId = Number(collectionId);
    if (tagId) where.tags = { some: { tagId: Number(tagId) } };
    if (status) where.readStatus = String(status);
    if (isFavorite === "true") where.isFavorite = true;
    if (domain) where.domain = String(domain);
    if (recent === "true") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      where.savedAt = { gte: sevenDaysAgo };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const take = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * take;

    const allowedSortFields = ["savedAt", "title", "domain", "updatedAt"];
    const sortField = allowedSortFields.includes(String(sort)) ? String(sort) : "savedAt";
    const sortOrder = order === "asc" ? "asc" : "desc";

    const [bookmarks, total] = await Promise.all([
      prisma.bookmark.findMany({
        where,
        include: { tags: { include: { tag: true } }, collection: true },
        orderBy: { [sortField]: sortOrder },
        skip,
        take,
      }),
      prisma.bookmark.count({ where }),
    ]);

    res.json({ bookmarks, total, page: pageNum, totalPages: Math.ceil(total / take) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { url, title, description, faviconUrl, imageUrl, domain, collectionId, notes, tagIds } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    await validateOwnership(req.userId!, collectionId ? Number(collectionId) : null, tagIds);

    const bookmark = await prisma.bookmark.create({
      data: {
        userId: req.userId!,
        url,
        title: title || url,
        description,
        faviconUrl,
        imageUrl,
        domain,
        collectionId: collectionId ? Number(collectionId) : null,
        notes,
        tags: tagIds?.length ? { create: tagIds.map((tagId: number) => ({ tagId })) } : undefined,
      },
      include: { tags: { include: { tag: true } }, collection: true },
    });
    res.json(bookmark);
  } catch (err: any) {
    if (err.message?.includes("not found") || err.message?.includes("not owned")) {
      return res.status(403).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.bookmark.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Bookmark not found" });

    const { title, description, imageUrl, collectionId, notes, readStatus, isFavorite, isArchived, tagIds } = req.body;

    await validateOwnership(
      req.userId!,
      collectionId !== undefined ? (collectionId ? Number(collectionId) : null) : undefined,
      tagIds
    );

    if (tagIds !== undefined) {
      await prisma.bookmarkTag.deleteMany({ where: { bookmarkId: id } });
      if (tagIds.length > 0) {
        await prisma.bookmarkTag.createMany({
          data: tagIds.map((tagId: number) => ({ bookmarkId: id, tagId })),
        });
      }
    }

    const bookmark = await prisma.bookmark.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(collectionId !== undefined && { collectionId: collectionId ? Number(collectionId) : null }),
        ...(notes !== undefined && { notes }),
        ...(readStatus !== undefined && { readStatus }),
        ...(isFavorite !== undefined && { isFavorite }),
        ...(isArchived !== undefined && { isArchived }),
      },
      include: { tags: { include: { tag: true } }, collection: true },
    });
    res.json(bookmark);
  } catch (err: any) {
    if (err.message?.includes("not found") || err.message?.includes("not owned")) {
      return res.status(403).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.bookmark.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Bookmark not found" });
    await prisma.bookmark.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/bulk", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { ids, action, collectionId, tagIds } = req.body;
    if (!ids?.length || !action) return res.status(400).json({ error: "ids and action required" });

    if (action === "move" && collectionId) {
      await validateOwnership(req.userId!, Number(collectionId));
    }
    if (action === "tag" && tagIds?.length) {
      await validateOwnership(req.userId!, null, tagIds.map(Number));
    }

    const where = { id: { in: ids.map(Number) }, userId: req.userId! };

    switch (action) {
      case "archive":
        await prisma.bookmark.updateMany({ where, data: { isArchived: true } });
        break;
      case "unarchive":
        await prisma.bookmark.updateMany({ where, data: { isArchived: false } });
        break;
      case "delete":
        await prisma.bookmark.deleteMany({ where });
        break;
      case "favorite":
        await prisma.bookmark.updateMany({ where, data: { isFavorite: true } });
        break;
      case "unfavorite":
        await prisma.bookmark.updateMany({ where, data: { isFavorite: false } });
        break;
      case "move":
        await prisma.bookmark.updateMany({ where, data: { collectionId: collectionId ? Number(collectionId) : null } });
        break;
      case "tag":
        if (tagIds?.length) {
          for (const id of ids) {
            for (const tagId of tagIds) {
              await prisma.bookmarkTag.upsert({
                where: { bookmarkId_tagId: { bookmarkId: Number(id), tagId: Number(tagId) } },
                create: { bookmarkId: Number(id), tagId: Number(tagId) },
                update: {},
              });
            }
          }
        }
        break;
    }
    res.json({ success: true });
  } catch (err: any) {
    if (err.message?.includes("not found") || err.message?.includes("not owned")) {
      return res.status(403).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/import", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { bookmarks } = req.body;
    if (!Array.isArray(bookmarks)) return res.status(400).json({ error: "bookmarks array required" });

    const created = [];
    for (const b of bookmarks.slice(0, 500)) {
      if (!b.url) continue;
      let domain = "";
      try { domain = new URL(b.url).hostname.replace("www.", ""); } catch {}
      const bookmark = await prisma.bookmark.create({
        data: {
          userId: req.userId!,
          url: b.url,
          title: b.title || b.url,
          description: b.description || null,
          domain,
          faviconUrl: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
        },
      });
      created.push(bookmark);
    }
    res.json({ imported: created.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/export", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.userId },
      include: { tags: { include: { tag: true } }, collection: true },
    });
    res.json(bookmarks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
