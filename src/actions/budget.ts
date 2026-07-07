"use server";

import { endOfMonth, format, startOfMonth } from "date-fns";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isMissingTableError } from "@/lib/supabase/config";
import { parseAmount, pickCategoryColor } from "@/lib/format";
import { toMonthDate } from "@/lib/dates";
import type { BudgetVsActual, Category, CategoryType } from "@/types/database";

function throwDbSetupError(error: { message: string }): never {
  if (isMissingTableError(error.message)) {
    throw new Error(
      "Faltan tablas en el proyecto PPTO de Supabase. Ejecuta supabase/migrations/001_initial_schema.sql en el SQL Editor y reinicia la app.",
    );
  }

  throw new Error(error.message);
}

export async function getCategories(type?: CategoryType): Promise<Category[]> {
  const supabase = await createClient();
  let query = supabase.from("categories").select("*").order("name");

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query;

  if (error) {
    throwDbSetupError(error);
  }

  return (data ?? []) as Category[];
}

export async function createCategory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "") as CategoryType;

  if (!name) {
    return { error: "El nombre de la categoría es obligatorio." };
  }

  if (type !== "expense" && type !== "income") {
    return { error: "Tipo de categoría inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({
    name,
    type,
    color: pickCategoryColor(name),
    user_id: null,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe una categoría con ese nombre." };
    }
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/gastos");
  return { success: true };
}

export async function createMonthlyIncome(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const amount = parseAmount(String(formData.get("amount") ?? ""));
  const month = String(formData.get("month") ?? "");

  if (!name || amount === null) {
    return { error: "Nombre y monto válidos son obligatorios." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("monthly_incomes").insert({
    name,
    amount,
    month: toMonthDate(new Date(`${month}-01T00:00:00`)),
    user_id: null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return { success: true };
}

export async function deleteMonthlyIncome(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "ID inválido." };

  const supabase = await createClient();
  const { error } = await supabase.from("monthly_incomes").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return { success: true };
}

export async function upsertBudgetAllocation(formData: FormData) {
  const categoryId = String(formData.get("category_id") ?? "");
  const amount = parseAmount(String(formData.get("amount_limit") ?? ""));
  const month = String(formData.get("month") ?? "");

  if (!categoryId || amount === null) {
    return { error: "Categoría y monto válidos son obligatorios." };
  }

  const supabase = await createClient();
  const monthDate = toMonthDate(new Date(`${month}-01T00:00:00`));

  const { data: existing, error: fetchError } = await supabase
    .from("budget_allocations")
    .select("id")
    .eq("category_id", categoryId)
    .eq("month", monthDate)
    .is("user_id", null)
    .maybeSingle();

  if (fetchError) {
    return { error: fetchError.message };
  }

  if (existing) {
    const { error } = await supabase
      .from("budget_allocations")
      .update({ amount_limit: amount })
      .eq("id", existing.id);

    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("budget_allocations").insert({
      category_id: categoryId,
      amount_limit: amount,
      month: monthDate,
      user_id: null,
    });

    if (error) return { error: error.message };
  }

  revalidatePath("/");
  return { success: true };
}

export async function getMonthlyIncomes(month: Date) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("monthly_incomes")
    .select("*")
    .eq("month", toMonthDate(month))
    .is("user_id", null)
    .order("name");

  if (error) throwDbSetupError(error);
  return data ?? [];
}

export async function getBudgetAllocations(month: Date) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budget_allocations")
    .select("*, categories(id, name, color, type)")
    .eq("month", toMonthDate(month))
    .is("user_id", null);

  if (error) throwDbSetupError(error);
  return data ?? [];
}

export async function getBudgetSummary(month: Date): Promise<BudgetVsActual[]> {
  const supabase = await createClient();
  const monthDate = toMonthDate(month);

  const { data: allocations, error: allocationsError } = await supabase
    .from("budget_allocations")
    .select("user_id, month, category_id, amount_limit, categories(name, color)")
    .eq("month", monthDate)
    .is("user_id", null);

  if (allocationsError) throwDbSetupError(allocationsError);

  const { data: transactions, error: transactionsError } = await supabase
    .from("transactions")
    .select("category_id, amount")
    .eq("type", "expense")
    .is("user_id", null)
    .gte("transaction_date", format(startOfMonth(month), "yyyy-MM-dd"))
    .lte("transaction_date", format(endOfMonth(month), "yyyy-MM-dd"));

  if (transactionsError) throwDbSetupError(transactionsError);

  const spentByCategory = new Map<string, number>();
  for (const transaction of transactions ?? []) {
    const current = spentByCategory.get(transaction.category_id) ?? 0;
    spentByCategory.set(transaction.category_id, current + Number(transaction.amount));
  }

  return (allocations ?? [])
    .map((allocation) => {
      const budgeted = Number(allocation.amount_limit);
      const spent = spentByCategory.get(allocation.category_id) ?? 0;
      const categoryData = allocation.categories;
      const category = Array.isArray(categoryData) ? categoryData[0] : categoryData;

      return {
        user_id: allocation.user_id,
        month: allocation.month,
        category_id: allocation.category_id,
        category_name: category?.name ?? "Sin categoría",
        category_color: category?.color ?? null,
        budgeted,
        spent,
        remaining: budgeted - spent,
      };
    })
    .sort((a, b) => a.category_name.localeCompare(b.category_name, "es"));
}
