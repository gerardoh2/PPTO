import { formatCurrency } from "@/lib/format";
import type { BudgetVsActual, MonthlyIncome } from "@/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BudgetOverviewProps {
  incomes: MonthlyIncome[];
  summary: BudgetVsActual[];
}

export function BudgetOverview({ incomes, summary }: BudgetOverviewProps) {
  const totalIncome = incomes.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalBudgeted = summary.reduce((sum, item) => sum + Number(item.budgeted), 0);
  const totalSpent = summary.reduce((sum, item) => sum + Number(item.spent), 0);
  const totalRemaining = summary.reduce((sum, item) => sum + Number(item.remaining), 0);

  const cards = [
    {
      title: "Ingresos planificados",
      value: formatCurrency(totalIncome),
    },
    {
      title: "Presupuesto asignado",
      value: formatCurrency(totalBudgeted),
    },
    {
      title: "Gasto real",
      value: formatCurrency(totalSpent),
    },
    {
      title: "Margen total",
      value: formatCurrency(totalRemaining),
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
