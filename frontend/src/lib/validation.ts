import { CreatePlanInput, DcaInput } from "./types";

export interface CalculatorFormValues {
  initialLumpSum: string;
  monthlyAmount: string;
  durationYears: string;
  annualReturnRate: string;
  targetAsset: string;
  planName: string;
}

export type ValidationErrors = Partial<Record<keyof CalculatorFormValues, string>>;

/**
 * Parses a strict finite number from user text input (rejects whitespace-only, commas, or non-numeric strings).
 */
function parseStrictNumber(raw: string): number | null {
  const cleaned = raw.trim().replaceAll(",", "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Validates DCA calculation parameters on the client side before calling the Backend API.
 */
export function validateCalculationForm(values: CalculatorFormValues): {
  errors: ValidationErrors;
  parsed: DcaInput | null;
} {
  const errors: ValidationErrors = {};

  let initialLumpSum = 0;
  if (values.initialLumpSum.trim() !== "") {
    const parsedInitial = parseStrictNumber(values.initialLumpSum);
    if (parsedInitial === null) {
      errors.initialLumpSum = "Initial lump sum must be a valid number.";
    } else if (parsedInitial < 0) {
      errors.initialLumpSum = "Initial lump sum cannot be negative.";
    } else if (parsedInitial > 1_000_000_000_000) {
      errors.initialLumpSum = "Initial lump sum is too large.";
    } else {
      initialLumpSum = parsedInitial;
    }
  }

  const parsedMonthly = parseStrictNumber(values.monthlyAmount);
  if (values.monthlyAmount.trim() === "") {
    errors.monthlyAmount = "Monthly investment amount is required.";
  } else if (parsedMonthly === null) {
    errors.monthlyAmount = "Monthly investment must be a valid number.";
  } else if (parsedMonthly <= 0) {
    errors.monthlyAmount = "Monthly investment must be greater than 0.";
  } else if (parsedMonthly > 1_000_000_000) {
    errors.monthlyAmount = "Monthly investment is too large.";
  }

  const parsedDuration = parseStrictNumber(values.durationYears);
  if (values.durationYears.trim() === "") {
    errors.durationYears = "Duration (years) is required.";
  } else if (parsedDuration === null) {
    errors.durationYears = "Duration must be a valid number.";
  } else if (!Number.isInteger(parsedDuration)) {
    errors.durationYears = "Duration must be a whole number of years.";
  } else if (parsedDuration < 1) {
    errors.durationYears = "Duration must be at least 1 year.";
  } else if (parsedDuration > 100) {
    errors.durationYears = "Duration cannot exceed 100 years.";
  }

  const parsedReturn = parseStrictNumber(values.annualReturnRate);
  if (values.annualReturnRate.trim() === "") {
    errors.annualReturnRate = "Expected annual return (%) is required.";
  } else if (parsedReturn === null) {
    errors.annualReturnRate = "Expected annual return must be a valid number.";
  } else if (parsedReturn < 0) {
    errors.annualReturnRate = "Expected annual return cannot be negative.";
  } else if (parsedReturn > 100) {
    errors.annualReturnRate = "Expected annual return cannot exceed 100%.";
  }

  if (values.targetAsset.trim().length > 80) {
    errors.targetAsset = "Target asset must be 80 characters or fewer.";
  }

  if (Object.keys(errors).length > 0 || parsedMonthly === null || parsedDuration === null || parsedReturn === null) {
    return { errors, parsed: null };
  }

  return {
    errors: {},
    parsed: {
      initialLumpSum,
      monthlyAmount: parsedMonthly,
      durationYears: parsedDuration,
      annualReturnRate: parsedReturn,
    },
  };
}

/**
 * Validates both calculation inputs and plan metadata before saving to the database.
 */
export function validateSavePlanForm(values: CalculatorFormValues): {
  errors: ValidationErrors;
  parsed: CreatePlanInput | null;
} {
  const { errors, parsed } = validateCalculationForm(values);
  const trimmedName = values.planName.trim();
  const trimmedAsset = values.targetAsset.trim();

  if (!trimmedName) {
    errors.planName = "Please enter a plan name before saving.";
  } else if (trimmedName.length > 100) {
    errors.planName = "Plan name must be 100 characters or fewer.";
  }

  if (Object.keys(errors).length > 0 || !parsed) {
    return { errors, parsed: null };
  }

  return {
    errors: {},
    parsed: {
      ...parsed,
      name: trimmedName,
      targetAsset: trimmedAsset.length > 0 ? trimmedAsset : null,
    },
  };
}
