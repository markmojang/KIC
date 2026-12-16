"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { YearlyBreakdownItem } from "@/lib/types";

interface PortfolioChartProps {
  data: YearlyBreakdownItem[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: YearlyBreakdownItem;
  }>;
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0].payload;
  const growthPct =
    item.principal > 0
      ? ((item.compoundProfit / item.principal) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-md px-3.5 py-2.5 text-xs">
      <p className="font-semibold text-slate-900 mb-1.5">Year {item.year}</p>
      <div className="space-y-1 tabular-nums">
        <p className="text-slate-600 flex items-center justify-between gap-4">
          <span>Principal:</span>
          <span className="font-medium text-slate-900">
            {formatCurrency(item.principal)}
          </span>
        </p>
        <p className="text-emerald-600 flex items-center justify-between gap-4">
          <span>Compound Profit:</span>
          <span className="font-medium">
            +{formatCurrency(item.compoundProfit)} (+{growthPct}%)
          </span>
        </p>
        <p className="pt-1 mt-1 border-t border-slate-100 text-slate-900 font-semibold flex items-center justify-between gap-4">
          <span>Total Value:</span>
          <span>{formatCurrency(item.totalValue)}</span>
        </p>
      </div>
    </div>
  );
}

export function PortfolioChart({ data }: PortfolioChartProps) {
  return (
    <div>
      <div className="flex items-center justify-center gap-5 mb-4 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-900 inline-block" />
          <span>Principal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          <span>Compound Profit</span>
        </div>
      </div>

      <div className="w-full h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />
            <XAxis
              dataKey="year"
              tickFormatter={(val) => `Yr ${val}`}
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatCompactCurrency}
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              cursor={{ fill: "rgba(241, 245, 249, 0.7)" }}
              content={<CustomChartTooltip />}
            />
            <Bar
              dataKey="principal"
              stackId="portfolio"
              fill="#0F172A"
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="compoundProfit"
              stackId="portfolio"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
