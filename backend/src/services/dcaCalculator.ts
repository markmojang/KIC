export interface DcaCalculationInput {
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

/**
 * Rounds a number to 2 decimal places using EPSILON to minimize binary floating-point drift.
 */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates monthly compounded Dollar-Cost Averaging returns and a yearly breakdown.
 * Simulates month-by-month compounding so 0% return and yearly snapshots remain exact.
 */
export function calculateDca(input: DcaCalculationInput): DcaCalculationResult {
  const monthlyRate = input.annualReturnRate / 100 / 12;
  let balance = input.initialLumpSum;
  let principal = input.initialLumpSum;
  const yearlyBreakdown: YearlyBreakdownItem[] = [];

  for (let year = 1; year <= input.durationYears; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      balance = balance * (1 + monthlyRate) + input.monthlyAmount;
      principal += input.monthlyAmount;
    }

    const yearPrincipal = round2(principal);
    const yearTotalValue = round2(balance);
    const yearCompoundProfit = round2(yearTotalValue - yearPrincipal);

    yearlyBreakdown.push({
      year,
      principal: yearPrincipal,
      compoundProfit: yearCompoundProfit,
      totalValue: yearTotalValue,
    });
  }

  const finalYear = yearlyBreakdown[yearlyBreakdown.length - 1];
  const totalPrincipal = finalYear.principal;
  const compoundProfit = finalYear.compoundProfit;
  const totalValue = finalYear.totalValue;
  const returnPercentage =
    totalPrincipal > 0 ? round2((compoundProfit / totalPrincipal) * 100) : 0;

  return {
    totalPrincipal,
    compoundProfit,
    totalValue,
    returnPercentage,
    yearlyBreakdown,
  };
}
