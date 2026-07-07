"use client";

import { useTransition } from "react";
import { upsertBudgetAllocation } from "@/actions/budget";
import { CreateCategoryForm } from "@/components/categories/create-category-form";
import { formatCurrency } from "@/lib/format";
import type { BudgetAllocation, Category } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";

interface AllocationSectionProps {
  categories: Category[];
  allocations: BudgetAllocation[];
  monthKey: string;
}

export function AllocationSection({
  categories,
  allocations,
  monthKey,
}: AllocationSectionProps) {
  const [isPending, startTransition] = useTransition();

  const allocationMap = new Map(
    allocations.map((item) => [item.category_id, Number(item.amount_limit)]),
  );

  function handleSave(categoryId: string, formData: FormData) {
    startTransition(async () => {
      formData.set("category_id", categoryId);
      formData.set("month", monthKey);
      await upsertBudgetAllocation(formData);
    });
  }

  const totalBudget = categories.reduce(
    (sum, category) => sum + (allocationMap.get(category.id) ?? 0),
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asignación por categoría</CardTitle>
        <CardDescription>
          Establece el límite de gasto mensual para cada categoría.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aún no hay categorías de gasto. Crea la primera abajo.
          </p>
        ) : (
          categories.map((category) => {
            const currentLimit = allocationMap.get(category.id) ?? 0;

            return (
              <form
                key={category.id}
                action={(formData) => handleSave(category.id, formData)}
                className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_180px_auto] sm:items-end"
              >
                <div className="space-y-1">
                  <Label htmlFor={`limit-${category.id}`}>{category.name}</Label>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className="inline-block size-2 rounded-full"
                      style={{ backgroundColor: category.color ?? "#64748b" }}
                    />
                    Límite mensual
                  </div>
                </div>
                <CurrencyInput
                  id={`limit-${category.id}`}
                  name="amount_limit"
                  defaultValue={currentLimit}
                  required
                  disabled={isPending}
                />
                <Button type="submit" variant="secondary" disabled={isPending}>
                  Guardar
                </Button>
              </form>
            );
          })
        )}

        <CreateCategoryForm type="expense" label="Agregar categoría de gasto" />

        <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
          <span className="text-muted-foreground">Total presupuestado en gastos</span>
          <span className="font-semibold">{formatCurrency(totalBudget)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
