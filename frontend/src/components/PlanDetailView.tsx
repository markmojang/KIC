"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { ApiClientError, deletePlanApi, getPlanByIdApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { SavedPlan } from "@/lib/types";
import { Navbar } from "./Navbar";
import { PortfolioChart } from "./PortfolioChart";
import { SummaryCards } from "./SummaryCards";
import { YearlyTable } from "./YearlyTable";

interface PlanDetailViewProps {
  id: string;
}

export function PlanDetailView({ id }: PlanDetailViewProps) {
  const router = useRouter();
  const [plan, setPlan] = useState<SavedPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-60 transition-colors cursor-pointer self-start sm:self-auto"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                {isDeleting ? "Deleting..." : "Delete Plan"}
              </button>
            </div>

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
