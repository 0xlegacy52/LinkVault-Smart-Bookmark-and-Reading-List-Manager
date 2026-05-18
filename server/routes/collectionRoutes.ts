import { Router, Response } from "express";
import prisma from "../db";
import { authMiddleware, AuthRequest } from "../auth";
import crypto from "crypto";

const router = Router();

router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const collections = await prisma.collection.findMany({
      where: { userId: req.userId },
      include: { _count: { select: { bookmarks: true } }, children: true },
      orderBy: { name: "asc" },
    });
    res.json(collections);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, color, parentId } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const collection = await prisma.collection.create({
      data: {
        userId: req.userId!,
        name,
        description,
        color: color || "#6366f1",
        parentId: parentId ? Number(parentId) : null,
      },
      include: { _count: { select: { bookmarks: true } } },
    });
    res.json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.collection.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Collection not found" });

    const { name, description, color, isPublic, parentId } = req.body;
    let shareToken = existing.shareToken;
    if (isPublic && !shareToken) {
      shareToken = crypto.randomBytes(16).toString("hex");
    }

    const collection = await prisma.collection.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(color !== undefined && { color }),
        ...(isPublic !== undefined && { isPublic, shareToken }),
        ...(parentId !== undefined && { parentId: parentId ? Number(parentId) : null }),
      },
      include: { _count: { select: { bookmarks: true } } },
    });
    res.json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.collection.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Collection not found" });
    await prisma.collection.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/public/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const collection = await prisma.collection.findUnique({
      where: { shareToken: token },
      include: {
        bookmarks: {
          where: { isArchived: false },
          include: { tags: { include: { tag: true } } },
          orderBy: { savedAt: "desc" },
        },
        user: { select: { name: true } },
      },
    });
    if (!collection || !collection.isPublic) {
      return res.status(404).json({ error: "Collection not found" });
    }
    res.json(collection);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
