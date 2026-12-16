import { formatCurrency } from "@/lib/format";
import { YearlyBreakdownItem } from "@/lib/types";

interface YearlyTableProps {
  data: YearlyBreakdownItem[];
}

export function YearlyTable({ data }: YearlyTableProps) {
  return (
    <div className="overflow-x-auto max-h-80 overflow-y-auto border border-slate-100 rounded-lg">
      <table className="w-full text-left border-collapse text-sm">
        <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
          <tr>
            <th className="py-2.5 px-3.5">Year</th>
            <th className="py-2.5 px-3.5 text-right">Principal</th>
            <th className="py-2.5 px-3.5 text-right">Compound Profit</th>
            <th className="py-2.5 px-3.5 text-right">Total Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 tabular-nums">
          {data.map((row) => (
            <tr key={row.year} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-2.5 px-3.5 font-medium text-slate-700">
                Year {row.year}
              </td>
              <td className="py-2.5 px-3.5 text-right text-slate-700">
                {formatCurrency(row.principal)}
              </td>
              <td className="py-2.5 px-3.5 text-right font-medium text-emerald-600">
                +{formatCurrency(row.compoundProfit)}
              </td>
              <td className="py-2.5 px-3.5 text-right font-semibold text-slate-900">
                {formatCurrency(row.totalValue)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
