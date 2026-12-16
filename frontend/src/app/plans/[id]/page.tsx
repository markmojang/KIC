import { Suspense } from "react";
import { PlanDetailView } from "@/components/PlanDetailView";

interface PlanDetailPageProps {
  params: Promise<{ id: string }>;
}

async function PlanDetailContent({ params }: PlanDetailPageProps) {
  const { id } = await params;
  return <PlanDetailView id={id} />;
}

export default function PlanDetailPage({ params }: PlanDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <p className="text-sm text-slate-500">Loading plan details...</p>
        </div>
      }
    >
      <PlanDetailContent params={params} />
    </Suspense>
  );
}
