import { Plan, Prisma } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { createPlanSchema } from "../schemas/dca.schema";
import { calculateDca, round2 } from "../services/dcaCalculator";

const router = Router();

/**
 * Attaches computed returnPercentage so every plan response has a consistent shape.
 */
function serializePlan(plan: Plan) {
  const returnPercentage =
    plan.totalPrincipal > 0
      ? round2((plan.compoundProfit / plan.totalPrincipal) * 100)
      : 0;

  return {
    ...plan,
    returnPercentage,
  };
}

/**
 * GET /api/plans
 * Returns all saved investment plans sorted newest first.
 */
router.get("/", async (_req, res, next) => {
  try {
    const plans = await prisma.plan.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ data: plans.map(serializePlan) });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/plans/:id
 * Returns full details of a single saved plan.
 */
router.get("/:id", async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      res.status(400).json({ error: "Plan ID is required" });
      return;
    }

    const plan = await prisma.plan.findUnique({ where: { id } });
    if (!plan) {
      res.status(404).json({ error: "Plan not found" });
      return;
    }

    res.status(200).json({ data: serializePlan(plan) });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/plans
 * Re-computes DCA metrics server-side (Single Source of Truth) and persists the plan.
 */
router.post("/", async (req, res, next) => {
  try {
    const parsed = createPlanSchema.parse(req.body);
    const calculation = calculateDca({
      initialLumpSum: parsed.initialLumpSum,
      monthlyAmount: parsed.monthlyAmount,
      durationYears: parsed.durationYears,
      annualReturnRate: parsed.annualReturnRate,
    });

    const created = await prisma.plan.create({
      data: {
        name: parsed.name,
        targetAsset: parsed.targetAsset,
        initialLumpSum: parsed.initialLumpSum,
        monthlyAmount: parsed.monthlyAmount,
        durationYears: parsed.durationYears,
        annualReturnRate: parsed.annualReturnRate,
        totalPrincipal: calculation.totalPrincipal,
        compoundProfit: calculation.compoundProfit,
        totalValue: calculation.totalValue,
        yearlyBreakdown:
          calculation.yearlyBreakdown as unknown as Prisma.InputJsonValue,
      },
    });

    res.status(201).json({ data: serializePlan(created) });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/plans/:id
 * Validates updated inputs, recomputes DCA server-side, and updates the saved plan.
 */
router.put("/:id", async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      res.status(400).json({ error: "Plan ID is required" });
      return;
    }

    const parsed = createPlanSchema.parse(req.body);
    const calculation = calculateDca({
      initialLumpSum: parsed.initialLumpSum,
      monthlyAmount: parsed.monthlyAmount,
      durationYears: parsed.durationYears,
      annualReturnRate: parsed.annualReturnRate,
    });

    const updated = await prisma.plan.update({
      where: { id },
      data: {
        name: parsed.name,
        targetAsset: parsed.targetAsset,
        initialLumpSum: parsed.initialLumpSum,
        monthlyAmount: parsed.monthlyAmount,
        durationYears: parsed.durationYears,
        annualReturnRate: parsed.annualReturnRate,
        totalPrincipal: calculation.totalPrincipal,
        compoundProfit: calculation.compoundProfit,
        totalValue: calculation.totalValue,
        yearlyBreakdown:
          calculation.yearlyBreakdown as unknown as Prisma.InputJsonValue,
      },
    });

    res.status(200).json({ data: serializePlan(updated) });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/plans/:id
 * Deletes a saved plan by ID.
 */
router.delete("/:id", async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      res.status(400).json({ error: "Plan ID is required" });
      return;
    }

    await prisma.plan.delete({ where: { id } });
    res.status(200).json({ message: "Plan deleted successfully", id });
  } catch (error) {
    next(error);
  }
});

export default router;
