"use client";

import { useMemo, useState, useTransition } from "react";
import { createTransaction } from "@/actions/transactions";
import { CreateCategoryForm } from "@/components/categories/create-category-form";
import type { Category, TransactionType } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TransactionFormProps {
  categories: Category[];
}

export function TransactionForm({ categories }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [categoryId, setCategoryId] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredCategories = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type],
  );

  function handleSubmit(formData: FormData) {
    setMessage(null);
    formData.set("type", type);
    formData.set("category_id", categoryId);

    startTransition(async () => {
      const result = await createTransaction(formData);
      if (result.error) {
        setMessage(result.error);
        return;
      }

      setMessage("Transacción guardada correctamente.");
      setCategoryId("");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro rápido</CardTitle>
        <CardDescription>
          Agrega un gasto o ingreso con monto, categoría, fecha y descripción.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form action={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select
              value={type}
              onValueChange={(value) => {
                setType((value ?? "expense") as TransactionType);
                setCategoryId("");
              }}
              disabled={isPending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Gasto</SelectItem>
                <SelectItem value="income">Ingreso</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Monto</Label>
            <CurrencyInput id="amount" name="amount" required disabled={isPending} />
          </div>

          <div className="space-y-2">
            <Label>Categoría</Label>
            <Select
              value={categoryId}
              onValueChange={(value) => setCategoryId(value ?? "")}
              disabled={isPending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona categoría" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="transaction_date">Fecha</Label>
            <Input
              id="transaction_date"
              name="transaction_date"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Descripción</Label>
            <Input
              id="description"
              name="description"
              placeholder="Ej. Supermercado, Uber, pago freelance..."
              disabled={isPending}
            />
          </div>

          <div className="sm:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={isPending || !categoryId}>
              Guardar transacción
            </Button>
            {message ? (
              <p
                className={`text-sm ${message.includes("correctamente") ? "text-green-600" : "text-destructive"}`}
              >
                {message}
              </p>
            ) : null}
          </div>
        </form>

        <CreateCategoryForm
          type={type}
          label={type === "expense" ? "Agregar categoría de gasto" : "Agregar categoría de ingreso"}
        />
      </CardContent>
    </Card>
  );
}
