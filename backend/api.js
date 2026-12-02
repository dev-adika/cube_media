
import express from "express";
import cors from "cors";
import "dotenv/config";
import prisma, { isDatabaseConfigured } from "./lib/prisma.js";

import authRoutes from "./routes/auth.js";
import programRoutes from "./routes/programs.js";
import articleRoutes from "./routes/articles.js";
import projectRoutes from "./routes/projects.js";
import episodeRoutes from "./routes/episodes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/episodes", episodeRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Bienvenue sur l'API CUBE MÉDIAS",
    status: "Serveur opérationnel",
  });
});

app.get("/api/db-test", async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      success: false,
      code: "DATABASE_NOT_CONFIGURED",
      message: "La connexion PostgreSQL n'est pas configurée",
    });
  }

  try {
    const users = await prisma.user.count();

    res.json({
      success: true,
      message: "Connexion à PostgreSQL réussie",
      users,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Erreur de connexion à la base de données",
    });
  }
});

export default app;
