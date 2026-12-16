import { Router } from "express";
import { calculateSchema } from "../schemas/dca.schema";
import { calculateDca } from "../services/dcaCalculator";

const router = Router();

/**
 * POST /api/calculate
 * Validates DCA parameters and computes compound returns server-side.
 */
router.post("/", (req, res, next) => {
  try {
    const parsed = calculateSchema.parse(req.body);
    const result = calculateDca(parsed);
    res.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
});

export default router;
