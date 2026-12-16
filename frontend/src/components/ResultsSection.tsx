"use client";

import { useState } from "react";
import { BarChart3, Table2 } from "lucide-react";
import { DcaCalculationResult } from "@/lib/types";
import { PortfolioChart } from "./PortfolioChart";
import { SummaryCards } from "./SummaryCards";
import { YearlyTable } from "./YearlyTable";

interface ResultsSectionProps {
  result: DcaCalculationResult | null;
  durationYears: number;
  isLoading: boolean;
}

export function ResultsSection({
  result,
  durationYears,
  isLoading,
}: ResultsSectionProps) {
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");

  return (
    <div className="space-y-4">
      <SummaryCards
        totalPrincipal={result?.totalPrincipal ?? 0}
        compoundProfit={result?.compoundProfit ?? 0}
        totalValue={result?.totalValue ?? 0}
        returnPercentage={result?.returnPercentage ?? 0}
        durationYears={durationYears}
        isLoading={isLoading || !result}
      />

      <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Portfolio Growth Over Time
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Year-by-year breakdown of principal contributions and compound
              returns
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode("chart")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "chart"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Chart
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Yearly Table
            </button>
          </div>
        </div>

        {isLoading || !result ? (
          <div className="h-72 sm:h-80 flex items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-200 animate-pulse">
            <p className="text-sm text-slate-400">
              Calculating compound returns...
            </p>
          </div>
        ) : viewMode === "chart" ? (
          <PortfolioChart data={result.yearlyBreakdown} />
        ) : (
          <YearlyTable data={result.yearlyBreakdown} />
        )}
      </section>
    </div>
  );
}
