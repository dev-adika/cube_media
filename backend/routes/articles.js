
import express from "express";
import prisma from "../lib/prisma.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Impossible de charger les articles." });
  }
});

router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur de chargement." });
  }
});

router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, slug, excerpt, content, imageUrl, category } = req.body;

    if (!title || !slug || !content || !category) {
      return res.status(400).json({ message: "Veuillez remplir les champs obligatoires." });
    }

    const article = await prisma.article.create({
      data: { title, slug, excerpt, content, imageUrl, category },
    });

    res.status(201).json(article);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création." });
  }
});

router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const { title, slug, excerpt, content, imageUrl, category, isPublished } = req.body;

    const article = await prisma.article.update({
      where: { id },
      data: { title, slug, excerpt, content, imageUrl, category, isPublished },
    });

    res.json(article);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la modification." });
  }
});

router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    await prisma.article.delete({ where: { id } });
    res.json({ message: "Article supprimé." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
});

export default router;
