"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { CalculatorForm } from "@/components/CalculatorForm";
import { Navbar } from "@/components/Navbar";
import { ResultsSection } from "@/components/ResultsSection";
import { SavedPlansTable } from "@/components/SavedPlansTable";
import {
  ApiClientError,
  calculateDcaApi,
  createPlanApi,
  deletePlanApi,
  getPlansApi,
  updatePlanApi,
} from "@/lib/api";
import { DcaCalculationResult, SavedPlan } from "@/lib/types";
import {
  CalculatorFormValues,
  ValidationErrors,
  validateCalculationForm,
  validateSavePlanForm,
} from "@/lib/validation";

const DEFAULT_VALUES: CalculatorFormValues = {
  initialLumpSum: "10000",
  monthlyAmount: "5000",
  durationYears: "10",
  annualReturnRate: "8.0",
  targetAsset: "S&P 500 ETF (VOO)",
  planName: "",
};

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

export default function HomePage() {
  const [formValues, setFormValues] =
    useState<CalculatorFormValues>(DEFAULT_VALUES);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [result, setResult] = useState<DcaCalculationResult | null>(null);
  const [calculatedYears, setCalculatedYears] = useState<number>(10);

  const [isCalculating, setIsCalculating] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [plans, setPlans] = useState<SavedPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [plansError, setPlansError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<SavedPlan | null>(null);

  const handleRetryPlans = useCallback(async () => {
    setIsLoadingPlans(true);
    setPlansError(null);
    try {
      const data = await getPlansApi();
      setPlans(data);
    } catch (err) {
      setPlansError(
        err instanceof Error ? err.message : "Failed to load saved plans."
      );
    } finally {
      setIsLoadingPlans(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const [calcOutcome, plansOutcome] = await Promise.allSettled([
        calculateDcaApi({
          initialLumpSum: 10000,
          monthlyAmount: 5000,
          durationYears: 10,
          annualReturnRate: 8,
        }),
        getPlansApi(),
      ]);

      if (!active) return;

      if (calcOutcome.status === "fulfilled") {
        setResult(calcOutcome.value);
        setCalculatedYears(10);
        setCalcError(null);
      } else {
        setCalcError(
          calcOutcome.reason instanceof Error
            ? calcOutcome.reason.message
            : "Failed to calculate initial DCA returns."
        );
      }
      setIsCalculating(false);

      if (plansOutcome.status === "fulfilled") {
        setPlans(plansOutcome.value);
        setPlansError(null);
      } else {
        setPlansError(
          plansOutcome.reason instanceof Error
            ? plansOutcome.reason.message
            : "Failed to load saved plans."
        );
      }
      setIsLoadingPlans(false);
    }

    void init();

    return () => {
      active = false;
    };
  }, []);

  function handleFieldChange(field: keyof CalculatorFormValues, value: string) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setCalcError(null);
    setSuccessBanner(null);
  }

  async function handleCalculate() {
    setSuccessBanner(null);
    setCalcError(null);

    const { errors, parsed } = validateCalculationForm(formValues);
    if (!parsed) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsCalculating(true);
    try {
      const calculated = await calculateDcaApi(parsed);
      setResult(calculated);
      setCalculatedYears(parsed.durationYears);
    } catch (err) {
      if (err instanceof ApiClientError) {
        const mapped = mapBackendErrors(err);
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
        }
        setCalcError(err.message);
      } else {
        setCalcError(
          err instanceof Error ? err.message : "Calculation failed."
        );
      }
    } finally {
      setIsCalculating(false);
    }
  }

  function handleStartEdit(plan: SavedPlan) {
    setEditingPlan(plan);
    setFieldErrors({});
    setCalcError(null);
    setSuccessBanner(null);
    setFormValues({
      initialLumpSum: String(plan.initialLumpSum),
      monthlyAmount: String(plan.monthlyAmount),
      durationYears: String(plan.durationYears),
      annualReturnRate: String(plan.annualReturnRate),
      targetAsset: plan.targetAsset ?? "",
      planName: plan.name,
    });
    setResult({
      totalPrincipal: plan.totalPrincipal,
      compoundProfit: plan.compoundProfit,
      totalValue: plan.totalValue,
      returnPercentage: plan.returnPercentage,
      yearlyBreakdown: plan.yearlyBreakdown,
    });
    setCalculatedYears(plan.durationYears);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingPlan(null);
    setFieldErrors({});
    setCalcError(null);
    setFormValues((prev) => ({ ...prev, planName: "" }));
  }

  async function handleSavePlan() {
    setSuccessBanner(null);
    setCalcError(null);

    const { errors, parsed } = validateSavePlanForm(formValues);
    if (!parsed) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);
    try {
      if (editingPlan) {
        const updated = await updatePlanApi(editingPlan.id, parsed);
        setPlans((prev) =>
          prev.map((plan) => (plan.id === updated.id ? updated : plan))
        );
        setResult({
          totalPrincipal: updated.totalPrincipal,
          compoundProfit: updated.compoundProfit,
          totalValue: updated.totalValue,
          returnPercentage: updated.returnPercentage,
          yearlyBreakdown: updated.yearlyBreakdown,
        });
        setCalculatedYears(updated.durationYears);
        setEditingPlan(null);
        setFormValues((prev) => ({ ...prev, planName: "" }));
        setSuccessBanner(`Updated "${updated.name}" successfully.`);
      } else {
        const created = await createPlanApi(parsed);
        setPlans((prev) => [created, ...prev]);
        setResult({
          totalPrincipal: created.totalPrincipal,
          compoundProfit: created.compoundProfit,
          totalValue: created.totalValue,
          returnPercentage: created.returnPercentage,
          yearlyBreakdown: created.yearlyBreakdown,
        });
        setCalculatedYears(created.durationYears);
        setFormValues((prev) => ({ ...prev, planName: "" }));
        setSuccessBanner(`Saved "${created.name}" to your plans.`);
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        const mapped = mapBackendErrors(err);
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
        }
        setCalcError(err.message);
      } else {
        setCalcError(
          err instanceof Error
            ? err.message
            : editingPlan
              ? "Failed to update investment plan."
              : "Failed to save investment plan."
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePlan(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    setPlansError(null);
    setSuccessBanner(null);
    try {
      await deletePlanApi(id);
      setPlans((prev) => prev.filter((plan) => plan.id !== id));
      if (editingPlan?.id === id) {
        setEditingPlan(null);
        setFormValues((prev) => ({ ...prev, planName: "" }));
      }
    } catch (err) {
      setPlansError(
        err instanceof Error ? err.message : "Failed to delete plan."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {calcError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{calcError}</span>
          </div>
        )}

        {successBanner && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successBanner}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <CalculatorForm
              values={formValues}
              errors={fieldErrors}
              isCalculating={isCalculating}
              isSaving={isSaving}
              editingPlanName={editingPlan?.name ?? null}
              onChange={handleFieldChange}
              onCalculate={() => void handleCalculate()}
              onSave={() => void handleSavePlan()}
              onCancelEdit={handleCancelEdit}
            />
          </div>

          <div className="lg:col-span-8">
            <ResultsSection
              result={result}
              durationYears={calculatedYears}
              isLoading={isCalculating}
            />
          </div>
        </div>

        <SavedPlansTable
          plans={plans}
          isLoading={isLoadingPlans}
          error={plansError}
          deletingId={deletingId}
          editingId={editingPlan?.id ?? null}
          onEdit={handleStartEdit}
          onDelete={(id) => void handleDeletePlan(id)}
          onRetry={() => void handleRetryPlans()}
        />
      </main>
    </div>
  );
}
