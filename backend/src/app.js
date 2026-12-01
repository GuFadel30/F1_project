import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import raceRoutes from "./routes/raceRoutes.js";
import standingRoutes from "./routes/standingRoutes.js";
import { errorHandler, notFound } from "./middlewares/errorMiddleware.js";

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", authRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/races", raceRoutes);
app.use("/api/standings", standingRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use(notFound);
app.use(errorHandler);

export default app;
