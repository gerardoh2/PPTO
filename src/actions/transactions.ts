"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isMissingTableError } from "@/lib/supabase/config";
import { parseAmount } from "@/lib/format";
import { endOfMonth, format, startOfMonth } from "date-fns";
import type { Transaction, TransactionType } from "@/types/database";

function throwDbSetupError(error: { message: string }): never {
  if (isMissingTableError(error.message)) {
    throw new Error(
      "Faltan tablas en el proyecto PPTO de Supabase. Ejecuta supabase/migrations/001_initial_schema.sql en el SQL Editor y reinicia la app.",
    );
  }

  throw new Error(error.message);
}

export async function createTransaction(formData: FormData) {
  const amount = parseAmount(String(formData.get("amount") ?? ""));
  const categoryId = String(formData.get("category_id") ?? "");
  const type = String(formData.get("type") ?? "") as TransactionType;
  const transactionDate = String(formData.get("transaction_date") ?? "");
  const description = String(formData.get("description") ?? "").trim();

  if (!amount || amount <= 0) {
    return { error: "El monto debe ser mayor a cero." };
  }

  if (!categoryId || (type !== "expense" && type !== "income")) {
    return { error: "Selecciona categoría y tipo válidos." };
  }

  if (!transactionDate) {
    return { error: "La fecha es obligatoria." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("transactions").insert({
    amount,
    category_id: categoryId,
    type,
    transaction_date: transactionDate,
    description: description || null,
    user_id: null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/gastos");
  return { success: true };
}

export async function deleteTransaction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "ID inválido." };

  const supabase = await createClient();
  const { error } = await supabase.from("transactions").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/gastos");
  return { success: true };
}

export async function getTransactions(filters: {
  month?: Date;
  categoryId?: string;
  type?: TransactionType | "all";
}) {
  const supabase = await createClient();
  let query = supabase
    .from("transactions")
    .select("*, categories(id, name, color, type)")
    .is("user_id", null)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.month) {
    query = query
      .gte("transaction_date", format(startOfMonth(filters.month), "yyyy-MM-dd"))
      .lte("transaction_date", format(endOfMonth(filters.month), "yyyy-MM-dd"));
  }

  if (filters.categoryId && filters.categoryId !== "all") {
    query = query.eq("category_id", filters.categoryId);
  }

  if (filters.type && filters.type !== "all") {
    query = query.eq("type", filters.type);
  }

  const { data, error } = await query;

  if (error) {
    throwDbSetupError(error);
  }

  return (data ?? []) as Transaction[];
}
