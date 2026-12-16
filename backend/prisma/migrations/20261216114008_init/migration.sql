-- CreateTable
CREATE TABLE "plans" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "targetAsset" TEXT,
    "initialLumpSum" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthlyAmount" DOUBLE PRECISION NOT NULL,
    "durationYears" INTEGER NOT NULL,
    "annualReturnRate" DOUBLE PRECISION NOT NULL,
    "totalPrincipal" DOUBLE PRECISION NOT NULL,
    "compoundProfit" DOUBLE PRECISION NOT NULL,
    "totalValue" DOUBLE PRECISION NOT NULL,
    "yearlyBreakdown" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);
