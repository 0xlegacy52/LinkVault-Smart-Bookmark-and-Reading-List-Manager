import { Router, Response } from "express";
import prisma from "../db";
import { authMiddleware, AuthRequest } from "../auth";

const router = Router();

router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const tags = await prisma.tag.findMany({
      where: { userId: req.userId },
      include: { _count: { select: { bookmarks: true } } },
      orderBy: { name: "asc" },
    });
    res.json(tags);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const tag = await prisma.tag.create({
      data: { userId: req.userId!, name, color: color || "#6366f1" },
      include: { _count: { select: { bookmarks: true } } },
    });
    res.json(tag);
  } catch (err: any) {
    if (err.code === "P2002") {
      return res.status(400).json({ error: "Tag already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.tag.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Tag not found" });
    const { name, color } = req.body;
    const tag = await prisma.tag.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(color !== undefined && { color }),
      },
      include: { _count: { select: { bookmarks: true } } },
    });
    res.json(tag);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.tag.findFirst({ where: { id, userId: req.userId } });
    if (!existing) return res.status(404).json({ error: "Tag not found" });
    await prisma.tag.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
