"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { deleteTransaction } from "@/actions/transactions";
import { formatShortDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/format";
import type { Category, Transaction, TransactionType } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MonthPicker } from "@/components/layout/month-picker";

interface TransactionTableProps {
  transactions: Transaction[];
  categories: Category[];
  selectedCategoryId: string;
  selectedType: TransactionType | "all";
}

export function TransactionTable({
  transactions,
  categories,
  selectedCategoryId,
  selectedType,
}: TransactionTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function updateFilter(key: "category" | "type", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", id);
      await deleteTransaction(formData);
    });
  }

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Historial de transacciones</CardTitle>
          <CardDescription>Filtra por mes, categoría o tipo de movimiento.</CardDescription>
        </div>
        <MonthPicker />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Categoría</Label>
            <Select
              value={selectedCategoryId}
              onValueChange={(value) => updateFilter("category", value ?? "all")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select
              value={selectedType}
              onValueChange={(value) => updateFilter("type", value ?? "all")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Todos los tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="expense">Gastos</SelectItem>
                <SelectItem value="income">Ingresos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground">
                  No hay transacciones para los filtros seleccionados.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{formatShortDate(transaction.transaction_date)}</TableCell>
                  <TableCell>{transaction.description || "—"}</TableCell>
                  <TableCell>{transaction.categories?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={transaction.type === "expense" ? "destructive" : "secondary"}>
                      {transaction.type === "expense" ? "Gasto" : "Ingreso"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(Number(transaction.amount))}
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(transaction.id)}
                      disabled={isPending}
                      aria-label="Eliminar transacción"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-muted px-4 py-3 text-sm">
            <p className="text-muted-foreground">Total gastos</p>
            <p className="font-semibold">{formatCurrency(totalExpenses)}</p>
          </div>
          <div className="rounded-lg bg-muted px-4 py-3 text-sm">
            <p className="text-muted-foreground">Total ingresos</p>
            <p className="font-semibold">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="rounded-lg bg-muted px-4 py-3 text-sm">
            <p className="text-muted-foreground">Balance del periodo</p>
            <p className="font-semibold">{formatCurrency(totalIncome - totalExpenses)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
