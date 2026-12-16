import assert from "node:assert/strict";
import test from "node:test";
import { calculateSchema, createPlanSchema } from "../src/schemas/dca.schema";
import { calculateDca } from "../src/services/dcaCalculator";

test("calculates standard monthly-compounded DCA returns accurately", () => {
  const result = calculateDca({
    initialLumpSum: 10000,
    monthlyAmount: 5000,
    durationYears: 10,
    annualReturnRate: 8,
  });

  assert.equal(result.totalPrincipal, 610000);
  assert.equal(result.yearlyBreakdown.length, 10);
  assert.equal(result.yearlyBreakdown[0].year, 1);
  assert.equal(result.yearlyBreakdown[9].year, 10);
  assert.equal(result.yearlyBreakdown[9].totalValue, result.totalValue);
  assert.ok(result.compoundProfit > 0);
  assert.equal(
    Math.round((result.totalPrincipal + result.compoundProfit) * 100) / 100,
    result.totalValue
  );
});

test("handles 0% expected annual return safely without division by zero", () => {
  const result = calculateDca({
    initialLumpSum: 1000,
    monthlyAmount: 500,
    durationYears: 5,
    annualReturnRate: 0,
  });

  assert.equal(result.totalPrincipal, 31000);
  assert.equal(result.compoundProfit, 0);
  assert.equal(result.totalValue, 31000);
  assert.equal(result.returnPercentage, 0);
  assert.equal(result.yearlyBreakdown.length, 5);
});

test("supports optional initialLumpSum defaulting to 0", () => {
  const parsed = calculateSchema.parse({
    monthlyAmount: 1000,
    durationYears: 3,
    annualReturnRate: 5,
  });

  assert.equal(parsed.initialLumpSum, 0);
  const result = calculateDca(parsed);
  assert.equal(result.totalPrincipal, 36000);
  assert.ok(result.totalValue > 36000);
});

test("rejects invalid inputs strictly in Zod schemas", () => {
  const invalidPayloads = [
    { initialLumpSum: -100, monthlyAmount: 500, durationYears: 5, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: 0, durationYears: 5, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: -50, durationYears: 5, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: 500, durationYears: 0, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: 500, durationYears: 2.5, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: 500, durationYears: 5, annualReturnRate: -2 },
    { initialLumpSum: 0, monthlyAmount: "abc", durationYears: 5, annualReturnRate: 8 },
    { initialLumpSum: "", monthlyAmount: 500, durationYears: 5, annualReturnRate: 8 },
    { initialLumpSum: 0, monthlyAmount: null, durationYears: 5, annualReturnRate: 8 },
  ];

  for (const payload of invalidPayloads) {
    const parsed = calculateSchema.safeParse(payload);
    assert.equal(parsed.success, false, `Expected failure for ${JSON.stringify(payload)}`);
  }
});

test("createPlanSchema trims name and normalizes empty targetAsset to null", () => {
  const parsed = createPlanSchema.parse({
    name: "  Retirement Fund 2036  ",
    targetAsset: "   ",
    initialLumpSum: 10000,
    monthlyAmount: 5000,
    durationYears: 10,
    annualReturnRate: 8,
  });

  assert.equal(parsed.name, "Retirement Fund 2036");
  assert.equal(parsed.targetAsset, null);

  const emptyName = createPlanSchema.safeParse({
    name: "   ",
    monthlyAmount: 5000,
    durationYears: 10,
    annualReturnRate: 8,
  });
  assert.equal(emptyName.success, false);
});
