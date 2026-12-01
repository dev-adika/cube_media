
import express from "express";
import prisma from "../lib/prisma.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
    });
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Impossible de charger les projets." });
  }
});

router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur de chargement." });
  }
});

router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, slug, description, category, imageUrl, status } = req.body;

    if (!title || !slug || !description || !category) {
      return res.status(400).json({ message: "Veuillez remplir les champs obligatoires." });
    }

    const project = await prisma.project.create({
      data: { title, slug, description, category, imageUrl, status: status || "DRAFT" },
    });

    res.status(201).json(project);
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

    const { title, slug, description, category, imageUrl, status } = req.body;

    const project = await prisma.project.update({
      where: { id },
      data: { title, slug, description, category, imageUrl, status },
    });

    res.json(project);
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

    await prisma.project.delete({ where: { id } });
    res.json({ message: "Projet supprimé." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
});

export default router;
