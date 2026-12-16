"use client";

import Link from "next/link";
import { AlertCircle, Eye, FolderOpen, Loader2, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { SavedPlan } from "@/lib/types";

interface SavedPlansTableProps {
  plans: SavedPlan[];
  isLoading: boolean;
  error: string | null;
  deletingId: string | null;
  editingId?: string | null;
  onEdit: (plan: SavedPlan) => void;
  onDelete: (id: string) => void;
  onRetry: () => void;
}

export function SavedPlansTable({
  plans,
  isLoading,
  error,
  deletingId,
  editingId = null,
  onEdit,
  onDelete,
  onRetry,
}: SavedPlansTableProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Saved Investment Plans
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Persisted in PostgreSQL — select any plan to inspect its full
            breakdown
          </p>
        </div>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 tabular-nums">
          {plans.length} {plans.length === 1 ? "plan" : "plans"}
        </span>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-11 bg-slate-100 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-red-50/70">
          <div className="flex items-start gap-2.5 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-700 hover:bg-red-50 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : plans.length === 0 ? (
        <div className="p-10 text-center">
          <FolderOpen className="w-8 h-8 text-slate-300 mx-auto mb-2.5" />
          <p className="text-sm font-medium text-slate-700">
            No saved plans yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Calculate your DCA projection above, enter a plan name, and click
            &ldquo;Save Plan&rdquo;.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-5 sm:px-6">Plan Name</th>
                <th className="py-3 px-4 text-right">Monthly</th>
                <th className="py-3 px-4 text-right">Years</th>
                <th className="py-3 px-4 text-right">Return %</th>
                <th className="py-3 px-4 text-right">Total Value</th>
                <th className="py-3 px-5 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {plans.map((plan) => {
                const isDeleting = deletingId === plan.id;
                return (
                  <tr
                    key={plan.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-5 sm:px-6">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-slate-900">
                          {plan.name}
                        </span>
                        {plan.targetAsset && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/70">
                            {plan.targetAsset}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-700">
                      {formatCurrency(plan.monthlyAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-700">
                      {plan.durationYears} {plan.durationYears === 1 ? "yr" : "yrs"}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-700">
                      {plan.annualReturnRate.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(plan.totalValue)}
                    </td>
                    <td className="py-3.5 px-5 sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/plans/${plan.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(plan)}
                          aria-label={`Edit ${plan.name}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            editingId === plan.id
                              ? "bg-amber-50 text-amber-800 border-amber-300"
                              : "text-slate-700 bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                          }`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(plan.id)}
                          disabled={isDeleting}
                          aria-label={`Delete ${plan.name}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg text-red-600 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          {isDeleting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
