import { formatCurrency, formatPercent } from "@/lib/format";

interface SummaryCardsProps {
  totalPrincipal: number;
  compoundProfit: number;
  totalValue: number;
  returnPercentage: number;
  durationYears?: number;
  isLoading?: boolean;
}

export function SummaryCards({
  totalPrincipal,
  compoundProfit,
  totalValue,
  returnPercentage,
  durationYears,
  isLoading = false,
}: SummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs animate-pulse"
          >
            <div className="h-3.5 w-32 bg-slate-200 rounded mb-3" />
            <div className="h-7 w-28 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-24 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500">
          Total Principal Invested
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
          {formatCurrency(totalPrincipal)}
        </p>
        {durationYears !== undefined && (
          <p className="mt-1 text-xs text-slate-400">
            Principal over {durationYears}{" "}
            {durationYears === 1 ? "year" : "years"}
          </p>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500">Compound Profit</p>
        <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
          <p className="text-2xl font-bold text-emerald-600 tabular-nums tracking-tight">
            +{formatCurrency(compoundProfit)}
          </p>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70 tabular-nums">
            {formatPercent(returnPercentage)}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">Total investment growth</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500">
          Total Portfolio Value
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
          {formatCurrency(totalValue)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Initial + monthly + compound interest
        </p>
      </div>
    </div>
  );
}
