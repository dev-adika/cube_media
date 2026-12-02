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
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/episodes", episodeRoutes);

// Accueil API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Bienvenue sur l'API CUBE MÉDIAS",
    status: "Serveur opérationnel",
  });
});

// Test PostgreSQL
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

app.listen(PORT, () => {
  console.log(`CUBE MÉDIAS API démarrée sur http://localhost:${PORT}`);
});