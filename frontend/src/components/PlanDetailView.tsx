"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  ApiClientError,
  deletePlanApi,
  getPlanByIdApi,
  updatePlanApi,
} from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { SavedPlan } from "@/lib/types";
import {
  CalculatorFormValues,
  ValidationErrors,
  validateSavePlanForm,
} from "@/lib/validation";
import { Navbar } from "./Navbar";
import { PortfolioChart } from "./PortfolioChart";
import { SummaryCards } from "./SummaryCards";
import { YearlyTable } from "./YearlyTable";

interface PlanDetailViewProps {
  id: string;
}

const BACKEND_FIELD_MAP: Record<string, keyof CalculatorFormValues> = {
  initialLumpSum: "initialLumpSum",
  monthlyAmount: "monthlyAmount",
  durationYears: "durationYears",
  annualReturnRate: "annualReturnRate",
  targetAsset: "targetAsset",
  name: "planName",
};

function mapBackendErrors(err: ApiClientError): ValidationErrors {
  const mapped: ValidationErrors = {};
  for (const detail of err.details) {
    const key = BACKEND_FIELD_MAP[detail.field];
    if (key) {
      mapped[key] = detail.message;
    }
  }
  return mapped;
}

export function PlanDetailView({ id }: PlanDetailViewProps) {
  const router = useRouter();
  const [plan, setPlan] = useState<SavedPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editValues, setEditValues] = useState<CalculatorFormValues>({
    initialLumpSum: "",
    monthlyAmount: "",
    durationYears: "",
    annualReturnRate: "",
    targetAsset: "",
    planName: "",
  });
  const [editErrors, setEditErrors] = useState<ValidationErrors>({});

  const handleRetry = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsNotFound(false);
    try {
      const data = await getPlanByIdApi(id);
      setPlan(data);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setIsNotFound(true);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load saved plan details."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;

    async function loadInitialPlan() {
      try {
        const data = await getPlanByIdApi(id);
        if (active) {
          setPlan(data);
          setError(null);
          setIsNotFound(false);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 404) {
          setIsNotFound(true);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load saved plan details."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialPlan();

    return () => {
      active = false;
    };
  }, [id]);

  function handleStartEdit() {
    if (!plan) return;
    setEditValues({
      initialLumpSum: String(plan.initialLumpSum),
      monthlyAmount: String(plan.monthlyAmount),
      durationYears: String(plan.durationYears),
      annualReturnRate: String(plan.annualReturnRate),
      targetAsset: plan.targetAsset ?? "",
      planName: plan.name,
    });
    setEditErrors({});
    setError(null);
    setSuccessMessage(null);
    setIsEditing(true);
  }

  function handleEditFieldChange(
    field: keyof CalculatorFormValues,
    value: string
  ) {
    setEditValues((prev) => ({ ...prev, [field]: value }));
    setEditErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan || isSaving) return;

    setError(null);
    setSuccessMessage(null);

    const { errors, parsed } = validateSavePlanForm(editValues);
    if (!parsed) {
      setEditErrors(errors);
      return;
    }

    setEditErrors({});
    setIsSaving(true);
    try {
      const updated = await updatePlanApi(plan.id, parsed);
      setPlan(updated);
      setIsEditing(false);
      setSuccessMessage("Plan updated successfully.");
    } catch (err) {
      if (err instanceof ApiClientError) {
        const mapped = mapBackendErrors(err);
        if (Object.keys(mapped).length > 0) {
          setEditErrors(mapped);
        }
        setError(err.message);
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to update the plan."
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!plan || isDeleting) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deletePlanApi(plan.id);
      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete the plan."
      );
      setIsDeleting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar badgeText="Plan Detail" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Calculator
        </Link>

        {isLoading ? (
          <div className="space-y-5 animate-pulse">
            <div className="h-12 w-72 bg-slate-200 rounded-lg" />
            <div className="h-24 bg-white border border-slate-200 rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="h-28 bg-white border border-slate-200 rounded-xl" />
              <div className="h-28 bg-white border border-slate-200 rounded-xl" />
              <div className="h-28 bg-white border border-slate-200 rounded-xl" />
            </div>
          </div>
        ) : isNotFound ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <h1 className="text-xl font-bold text-slate-900">Plan Not Found</h1>
            <p className="text-sm text-slate-500">
              This investment plan does not exist or has already been deleted.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Return to Calculator
            </Link>
          </div>
        ) : error && !plan ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-center justify-between gap-4 text-red-700 text-sm">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void handleRetry()}
              className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium hover:bg-red-50 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : plan ? (
          <>
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {plan.name}
                  </h1>
                  {plan.targetAsset && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/80">
                      Target Asset: {plan.targetAsset}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Created {formatDate(plan.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    disabled={isDeleting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Plan
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting || isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  {isDeleting ? "Deleting..." : "Delete Plan"}
                </button>
              </div>
            </div>

            {isEditing && (
              <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Edit Plan Parameters
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditErrors({});
                      setError(null);
                    }}
                    disabled={isSaving}
                    className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    aria-label="Cancel editing"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form noValidate onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Plan Name
                      </label>
                      <input
                        type="text"
                        value={editValues.planName}
                        onChange={(e) =>
                          handleEditFieldChange("planName", e.target.value)
                        }
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          editErrors.planName
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.planName && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.planName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Target Asset / Ticker (Optional)
                      </label>
                      <input
                        type="text"
                        value={editValues.targetAsset}
                        onChange={(e) =>
                          handleEditFieldChange("targetAsset", e.target.value)
                        }
                        placeholder="e.g., S&P 500 ETF (VOO)"
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          editErrors.targetAsset
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.targetAsset && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.targetAsset}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Initial Lump Sum (฿)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editValues.initialLumpSum}
                        onChange={(e) =>
                          handleEditFieldChange("initialLumpSum", e.target.value)
                        }
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                          editErrors.initialLumpSum
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.initialLumpSum && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.initialLumpSum}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Monthly Investment (฿)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editValues.monthlyAmount}
                        onChange={(e) =>
                          handleEditFieldChange("monthlyAmount", e.target.value)
                        }
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                          editErrors.monthlyAmount
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.monthlyAmount && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.monthlyAmount}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Duration (Years)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={editValues.durationYears}
                        onChange={(e) =>
                          handleEditFieldChange("durationYears", e.target.value)
                        }
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                          editErrors.durationYears
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.durationYears && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.durationYears}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Expected Annual Return (%)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editValues.annualReturnRate}
                        onChange={(e) =>
                          handleEditFieldChange(
                            "annualReturnRate",
                            e.target.value
                          )
                        }
                        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                          editErrors.annualReturnRate
                            ? "border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-slate-900 focus:ring-slate-200"
                        }`}
                      />
                      {editErrors.annualReturnRate && (
                        <p className="mt-1 text-xs text-red-600">
                          {editErrors.annualReturnRate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setEditErrors({});
                        setError(null);
                      }}
                      disabled={isSaving}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      {isSaving ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 tabular-nums">
              <div className="pt-1 sm:pt-0">
                <p className="text-xs text-slate-500">Initial Lump Sum</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatCurrency(plan.initialLumpSum)}
                </p>
              </div>
              <div className="pt-1 sm:pt-0 sm:pl-5">
                <p className="text-xs text-slate-500">Monthly Investment</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatCurrency(plan.monthlyAmount)}
                </p>
              </div>
              <div className="pt-3 sm:pt-0 sm:pl-5">
                <p className="text-xs text-slate-500">Duration</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {plan.durationYears}{" "}
                  {plan.durationYears === 1 ? "Year" : "Years"}
                </p>
              </div>
              <div className="pt-3 sm:pt-0 sm:pl-5">
                <p className="text-xs text-slate-500">Expected Annual Return</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {plan.annualReturnRate.toFixed(1)}%
                </p>
              </div>
            </section>

            <SummaryCards
              totalPrincipal={plan.totalPrincipal}
              compoundProfit={plan.compoundProfit}
              totalValue={plan.totalValue}
              returnPercentage={plan.returnPercentage}
              durationYears={plan.durationYears}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 sm:p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  Portfolio Growth Chart
                </h2>
                <PortfolioChart data={plan.yearlyBreakdown} />
              </section>

              <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 sm:p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  Yearly Breakdown Table
                </h2>
                <YearlyTable data={plan.yearlyBreakdown} />
              </section>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
