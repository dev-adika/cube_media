
import jwt from "jsonwebtoken";

// Vérifier le token de connexion
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentification requise",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: "Session invalide ou expirée",
    });
  }
};

// Réserver l'accès aux administrateurs
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Accès réservé à l'administrateur",
    });
  }

  next();
};
