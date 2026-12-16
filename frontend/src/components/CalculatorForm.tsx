"use client";

import { Bookmark, Check, Loader2, Pencil, SlidersHorizontal, X } from "lucide-react";
import { CalculatorFormValues, ValidationErrors } from "@/lib/validation";

interface CalculatorFormProps {
  values: CalculatorFormValues;
  errors: ValidationErrors;
  isCalculating: boolean;
  isSaving: boolean;
  editingPlanName?: string | null;
  onChange: (field: keyof CalculatorFormValues, value: string) => void;
  onCalculate: () => void;
  onSave: () => void;
  onCancelEdit?: () => void;
}

export function CalculatorForm({
  values,
  errors,
  isCalculating,
  isSaving,
  editingPlanName = null,
  onChange,
  onCalculate,
  onSave,
  onCancelEdit,
}: CalculatorFormProps) {
  const inputBaseClass =
    "w-full bg-white border rounded-lg py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors tabular-nums";

  const getBorderClass = (hasError: boolean) =>
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-slate-900 focus:ring-slate-200";

  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-5">
        <SlidersHorizontal className="w-4 h-4 text-slate-700" />
        <h2 className="text-base font-semibold text-slate-900">
          Investment Parameters
        </h2>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          onCalculate();
        }}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="initialLumpSum"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Initial Lump Sum (Optional)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 select-none">
              ฿
            </span>
            <input
              id="initialLumpSum"
              name="initialLumpSum"
              type="text"
              inputMode="decimal"
              value={values.initialLumpSum}
              onChange={(e) => onChange("initialLumpSum", e.target.value)}
              placeholder="0"
              className={`${inputBaseClass} ${getBorderClass(
                Boolean(errors.initialLumpSum)
              )} pl-7 pr-3`}
            />
          </div>
          {errors.initialLumpSum && (
            <p className="mt-1 text-xs text-red-600">{errors.initialLumpSum}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="monthlyAmount"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Monthly Investment
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 select-none">
              ฿
            </span>
            <input
              id="monthlyAmount"
              name="monthlyAmount"
              type="text"
              inputMode="decimal"
              value={values.monthlyAmount}
              onChange={(e) => onChange("monthlyAmount", e.target.value)}
              placeholder="5000"
              className={`${inputBaseClass} ${getBorderClass(
                Boolean(errors.monthlyAmount)
              )} pl-7 pr-3`}
            />
          </div>
          {errors.monthlyAmount && (
            <p className="mt-1 text-xs text-red-600">{errors.monthlyAmount}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="durationYears"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Duration (Years)
          </label>
          <div className="relative">
            <input
              id="durationYears"
              name="durationYears"
              type="text"
              inputMode="numeric"
              value={values.durationYears}
              onChange={(e) => onChange("durationYears", e.target.value)}
              placeholder="10"
              className={`${inputBaseClass} ${getBorderClass(
                Boolean(errors.durationYears)
              )} pl-3 pr-14`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 select-none">
              years
            </span>
          </div>
          {errors.durationYears && (
            <p className="mt-1 text-xs text-red-600">{errors.durationYears}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="annualReturnRate"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Expected Annual Return (%)
          </label>
          <div className="relative">
            <input
              id="annualReturnRate"
              name="annualReturnRate"
              type="text"
              inputMode="decimal"
              value={values.annualReturnRate}
              onChange={(e) => onChange("annualReturnRate", e.target.value)}
              placeholder="8.0"
              className={`${inputBaseClass} ${getBorderClass(
                Boolean(errors.annualReturnRate)
              )} pl-3 pr-8`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 select-none">
              %
            </span>
          </div>
          {errors.annualReturnRate && (
            <p className="mt-1 text-xs text-red-600">
              {errors.annualReturnRate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="targetAsset"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Target Asset / Ticker (Optional)
          </label>
          <input
            id="targetAsset"
            name="targetAsset"
            type="text"
            value={values.targetAsset}
            onChange={(e) => onChange("targetAsset", e.target.value)}
            placeholder="e.g., S&P 500 ETF (VOO)"
            className={`${inputBaseClass} ${getBorderClass(
              Boolean(errors.targetAsset)
            )} px-3`}
          />
          {errors.targetAsset && (
            <p className="mt-1 text-xs text-red-600">{errors.targetAsset}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isCalculating || isSaving}
          className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
        >
          {isCalculating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <Check className="w-4 h-4" />
              Calculate Returns
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            {editingPlanName ? "Edit Saved Plan" : "Save This Plan"}
          </h3>
          {editingPlanName && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
              <Pencil className="w-3 h-3" />
              Editing
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="planName"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Plan Name
          </label>
          <input
            id="planName"
            name="planName"
            type="text"
            value={values.planName}
            onChange={(e) => onChange("planName", e.target.value)}
            placeholder="e.g., Retirement Fund 2036"
            className={`${inputBaseClass} ${getBorderClass(
              Boolean(errors.planName)
            )} px-3`}
          />
          {errors.planName && (
            <p className="mt-1 text-xs text-red-600">{errors.planName}</p>
          )}
        </div>

        <div className={editingPlanName ? "grid grid-cols-2 gap-2" : ""}>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving || isCalculating}
            className={`w-full inline-flex items-center justify-center gap-2 font-medium text-sm py-2.5 px-4 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              editingPlanName
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-white hover:bg-slate-50 text-slate-900 border border-slate-300"
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {editingPlanName ? "Updating..." : "Saving Plan..."}
              </>
            ) : editingPlanName ? (
              <>
                <Check className="w-4 h-4" />
                Update Plan
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                Save Plan
              </>
            )}
          </button>

          {editingPlanName && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 border border-slate-300 font-medium text-sm py-2.5 px-3 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
