"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { createMonthlyIncome, deleteMonthlyIncome } from "@/actions/budget";
import { formatCurrency } from "@/lib/format";
import type { MonthlyIncome } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface IncomeSectionProps {
  incomes: MonthlyIncome[];
  monthKey: string;
}

export function IncomeSection({ incomes, monthKey }: IncomeSectionProps) {
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      formData.set("month", monthKey);
      await createMonthlyIncome(formData);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", id);
      await deleteMonthlyIncome(formData);
    });
  }

  const total = incomes.reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ingresos del mes</CardTitle>
        <CardDescription>
          Define cuánto esperas recibir este mes (salario, extras, etc.).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form action={handleCreate} className="grid gap-4 sm:grid-cols-[1fr_180px_auto]">
          <div className="space-y-2">
            <Label htmlFor="income-name">Concepto</Label>
            <Input
              id="income-name"
              name="name"
              placeholder="Ej. Salario"
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="income-amount">Monto</Label>
            <CurrencyInput
              id="income-amount"
              name="amount"
              required
              disabled={isPending}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={isPending}>
              Agregar
            </Button>
          </div>
        </form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Concepto</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {incomes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-muted-foreground">
                  No hay ingresos registrados para este mes.
                </TableCell>
              </TableRow>
            ) : (
              incomes.map((income) => (
                <TableRow key={income.id}>
                  <TableCell>{income.name}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(Number(income.amount))}
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(income.id)}
                      disabled={isPending}
                      aria-label={`Eliminar ${income.name}`}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
          <span className="text-muted-foreground">Total ingresos planificados</span>
          <span className="font-semibold">{formatCurrency(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
