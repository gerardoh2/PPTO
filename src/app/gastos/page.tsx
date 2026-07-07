import { Suspense } from "react";
import { getCategories } from "@/actions/budget";
import { getTransactions } from "@/actions/transactions";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { parseMonthParam } from "@/lib/dates";
import type { TransactionType } from "@/types/database";

export const dynamic = "force-dynamic";

interface GastosPageProps {
  searchParams: Promise<{
    month?: string;
    category?: string;
    type?: string;
  }>;
}

export default async function GastosPage({ searchParams }: GastosPageProps) {
  const params = await searchParams;
  const month = parseMonthParam(params.month);
  const selectedCategoryId = params.category ?? "all";
  const selectedType =
    params.type === "expense" || params.type === "income" ? params.type : "all";

  const [categories, transactions] = await Promise.all([
    getCategories(),
    getTransactions({
      month,
      categoryId: selectedCategoryId,
      type: selectedType as TransactionType | "all",
    }),
  ]);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Gastos</h1>
        <p className="text-muted-foreground">
          Registra movimientos y consulta tu historial filtrado por mes y categoría.
        </p>
      </div>

      <TransactionForm categories={categories} />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
        <TransactionTable
          transactions={transactions}
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          selectedType={selectedType}
        />
      </Suspense>
    </main>
  );
}
