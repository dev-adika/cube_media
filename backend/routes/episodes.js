import express from "express";
import prisma from "../lib/prisma.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Épisodes publiés : visibles sur le site
router.get("/", async (req, res) => {
  try {
    const where = {
      publishedAt: { not: null },
      program: { isActive: true },
    };

    if (req.query.programId) {
      const programId = Number(req.query.programId);

      if (!Number.isInteger(programId)) {
        return res.status(400).json({ message: "Identifiant d'émission invalide." });
      }

      where.programId = programId;
    }

    const episodes = await prisma.episode.findMany({
      where,
      include: { program: true },
      orderBy: { publishedAt: "desc" },
    });

    res.json(episodes);
  } catch (error) {
    console.error("Erreur épisodes :", error);
    res.status(500).json({ message: "Impossible de charger les épisodes." });
  }
});

// Tous les épisodes : administration
router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const episodes = await prisma.episode.findMany({
      include: { program: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(episodes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur de chargement des épisodes." });
  }
});

// Ajouter un épisode
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      videoUrl,
      audioUrl,
      thumbnail,
      programId,
      publishedAt,
    } = req.body;

    const id = Number(programId);

    if (!title?.trim() || !Number.isInteger(id)) {
      return res.status(400).json({
        message: "Le titre et l'émission sont obligatoires.",
      });
    }

    const program = await prisma.program.findUnique({ where: { id } });

    if (!program) {
      return res.status(404).json({ message: "Émission introuvable." });
    }

    const date = publishedAt ? new Date(publishedAt) : null;

    if (date && Number.isNaN(date.getTime())) {
      return res.status(400).json({ message: "Date de publication invalide." });
    }

    const episode = await prisma.episode.create({
      data: {
        title: title.trim(),
        description: description || null,
        videoUrl: videoUrl || null,
        audioUrl: audioUrl || null,
        thumbnail: thumbnail || null,
        programId: id,
        publishedAt: date,
      },
      include: { program: true },
    });

    res.status(201).json(episode);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création de l'épisode." });
  }
});

// Modifier un épisode
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const {
      title,
      description,
      videoUrl,
      audioUrl,
      thumbnail,
      programId,
      publishedAt,
    } = req.body;

    const data = {};

    if (title !== undefined) data.title = title.trim();
    if (description !== undefined) data.description = description || null;
    if (videoUrl !== undefined) data.videoUrl = videoUrl || null;
    if (audioUrl !== undefined) data.audioUrl = audioUrl || null;
    if (thumbnail !== undefined) data.thumbnail = thumbnail || null;

    if (programId !== undefined) {
      const newProgramId = Number(programId);

      if (!Number.isInteger(newProgramId)) {
        return res.status(400).json({ message: "Émission invalide." });
      }

      const program = await prisma.program.findUnique({
        where: { id: newProgramId },
      });

      if (!program) {
        return res.status(404).json({ message: "Émission introuvable." });
      }

      data.programId = newProgramId;
    }

    if (publishedAt !== undefined) {
      const date = publishedAt ? new Date(publishedAt) : null;

      if (date && Number.isNaN(date.getTime())) {
        return res.status(400).json({ message: "Date de publication invalide." });
      }

      data.publishedAt = date;
    }

    const episode = await prisma.episode.update({
      where: { id },
      data,
      include: { program: true },
    });

    res.json(episode);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la modification." });
  }
});

// Supprimer un épisode
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    await prisma.episode.delete({ where: { id } });

    res.json({ message: "Épisode supprimé." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
});

export default router;