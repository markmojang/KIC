import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

/**
 * Centralized Express error handler mapping validation, JSON syntax, and Prisma errors
 * to clean HTTP responses without crashing the server.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({ error: "Invalid JSON payload" });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ error: "Plan not found" });
      return;
    }
    if (err.code === "P2002") {
      res.status(409).json({ error: "Resource conflict" });
      return;
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error("[Prisma Initialization Error]", err.message);
    res.status(503).json({
      error:
        "Database connection unavailable. Please verify PostgreSQL is running and DATABASE_URL is configured.",
    });
    return;
  }

  console.error("[Unhandled Server Error]", err);
  res.status(500).json({ error: "Internal server error" });
}
