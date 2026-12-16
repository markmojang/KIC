export interface DcaInput {
  initialLumpSum: number;
  monthlyAmount: number;
  durationYears: number;
  annualReturnRate: number;
}

export interface YearlyBreakdownItem {
  year: number;
  principal: number;
  compoundProfit: number;
  totalValue: number;
}

export interface DcaCalculationResult {
  totalPrincipal: number;
  compoundProfit: number;
  totalValue: number;
  returnPercentage: number;
  yearlyBreakdown: YearlyBreakdownItem[];
}

export interface SavedPlan extends DcaInput, DcaCalculationResult {
  id: string;
  name: string;
  targetAsset: string | null;
  createdAt: string;
}

export interface CreatePlanInput extends DcaInput {
  name: string;
  targetAsset?: string | null;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  error: string;
  details?: ApiErrorDetail[];
}
