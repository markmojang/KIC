import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler";
import calculateRouter from "./routes/calculate.routes";
import plansRouter from "./routes/plans.routes";

export function createApp() {
  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";

  app.use(
    cors({
      origin: corsOrigin,
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/calculate", calculateRouter);
  app.use("/api/plans", plansRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
  });

  app.use(errorHandler);

  return app;
}
