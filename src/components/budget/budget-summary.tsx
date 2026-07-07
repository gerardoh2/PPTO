import { formatCurrency } from "@/lib/format";
import type { BudgetVsActual } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface BudgetSummaryProps {
  items: BudgetVsActual[];
}

export function BudgetSummary({ items }: BudgetSummaryProps) {
  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Resumen presupuesto vs gasto</CardTitle>
          <CardDescription>
            Asigna límites por categoría para ver el progreso de tus gastos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Aún no hay asignaciones para este mes.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen presupuesto vs gasto</CardTitle>
        <CardDescription>
          Compara lo presupuestado con lo que realmente has gastado.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const budgeted = Number(item.budgeted);
          const spent = Number(item.spent);
          const remaining = Number(item.remaining);
          const progress = budgeted > 0 ? Math.min((spent / budgeted) * 100, 100) : 0;
          const overBudget = remaining < 0;

          return (
            <div key={item.category_id} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{ backgroundColor: item.category_color ?? "#64748b" }}
                    />
                    <p className="font-medium">{item.category_name}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatCurrency(spent)} de {formatCurrency(budgeted)}
                  </p>
                </div>
                <Badge variant={overBudget ? "destructive" : "secondary"}>
                  {overBudget ? "Excedido" : "En margen"}
                </Badge>
              </div>

              <Progress value={progress} className="h-2" />

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Margen restante</span>
                <span className={overBudget ? "font-semibold text-destructive" : "font-semibold"}>
                  {formatCurrency(remaining)}
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
