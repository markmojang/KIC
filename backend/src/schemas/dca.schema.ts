import { z } from "zod";

/**
 * Strict validation schema for DCA calculation requests.
 * Avoids z.coerce.number() so empty strings, booleans, or null values are strictly rejected.
 */
export const calculateSchema = z.object({
  initialLumpSum: z
    .number({
      invalid_type_error: "Initial lump sum must be a valid number",
    })
    .finite("Initial lump sum must be a finite number")
    .min(0, "Initial lump sum cannot be negative")
    .max(1_000_000_000_000, "Initial lump sum is too large")
    .optional()
    .default(0),
  monthlyAmount: z
    .number({
      required_error: "Monthly investment amount is required",
      invalid_type_error: "Monthly investment amount must be a valid number",
    })
    .finite("Monthly investment amount must be a finite number")
    .gt(0, "Monthly investment amount must be greater than 0")
    .max(1_000_000_000, "Monthly investment amount is too large"),
  durationYears: z
    .number({
      required_error: "Duration is required",
      invalid_type_error: "Duration must be a valid number",
    })
    .finite("Duration must be a finite number")
    .int("Duration must be a whole number of years")
    .min(1, "Duration must be at least 1 year")
    .max(100, "Duration cannot exceed 100 years"),
  annualReturnRate: z
    .number({
      required_error: "Expected annual return is required",
      invalid_type_error: "Expected annual return must be a valid number",
    })
    .finite("Expected annual return must be a finite number")
    .min(0, "Expected annual return cannot be negative")
    .max(100, "Expected annual return cannot exceed 100%"),
});

/**
 * Validation schema for saving a DCA investment plan.
 */
export const createPlanSchema = calculateSchema.extend({
  name: z
    .string({
      required_error: "Plan name is required",
      invalid_type_error: "Plan name must be a string",
    })
    .trim()
    .min(1, "Plan name cannot be empty")
    .max(100, "Plan name must be 100 characters or fewer"),
  targetAsset: z
    .string({
      invalid_type_error: "Target asset must be a string",
    })
    .trim()
    .max(80, "Target asset must be 80 characters or fewer")
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export type CalculateInputDto = z.infer<typeof calculateSchema>;
export type CreatePlanDto = z.infer<typeof createPlanSchema>;
