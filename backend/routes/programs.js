
import express from "express";
import prisma from "../lib/prisma.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const programs = await prisma.program.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(programs);
  } catch (error) {
    console.error("Erreur programmes :", error);
    res.status(500).json({ message: "Impossible de charger les émissions." });
  }
});

router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const programs = await prisma.program.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(programs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur de chargement." });
  }
});

router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, type, coverUrl } = req.body;

    if (!title || !type) {
      return res.status(400).json({ message: "Titre et type obligatoires." });
    }

    const program = await prisma.program.create({
      data: { title, description, type, coverUrl },
    });

    res.status(201).json(program);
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

    const { title, description, type, coverUrl, isActive } = req.body;

    const program = await prisma.program.update({
      where: { id },
      data: { title, description, type, coverUrl, isActive },
    });

    res.json(program);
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

    await prisma.program.delete({ where: { id } });
    res.json({ message: "Émission supprimée." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
});

export default router;
