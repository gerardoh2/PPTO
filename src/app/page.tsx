import { Suspense } from "react";
import {
  getBudgetAllocations,
  getBudgetSummary,
  getCategories,
  getMonthlyIncomes,
} from "@/actions/budget";
import { AllocationSection } from "@/components/budget/allocation-section";
import { BudgetOverview } from "@/components/budget/budget-overview";
import { BudgetSummary } from "@/components/budget/budget-summary";
import { IncomeSection } from "@/components/budget/income-section";
import { MonthPicker } from "@/components/layout/month-picker";
import { parseMonthParam, toMonthKey } from "@/lib/dates";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const month = parseMonthParam(params.month);
  const monthKey = toMonthKey(month);

  const [incomes, expenseCategories, allocations, summary] = await Promise.all([
    getMonthlyIncomes(month),
    getCategories("expense"),
    getBudgetAllocations(month),
    getBudgetSummary(month),
  ]);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Presupuesto</h1>
          <p className="text-muted-foreground">
            Planifica ingresos, asigna límites y controla tu margen mensual.
          </p>
        </div>
        <Suspense fallback={<div className="h-8 w-36 animate-pulse rounded-md bg-muted" />}>
          <MonthPicker />
        </Suspense>
      </div>

      <BudgetOverview incomes={incomes} summary={summary} />

      <div className="grid gap-8 xl:grid-cols-2">
        <IncomeSection incomes={incomes} monthKey={monthKey} />
        <AllocationSection
          categories={expenseCategories}
          allocations={allocations}
          monthKey={monthKey}
        />
      </div>

      <BudgetSummary items={summary} />
    </main>
  );
}
