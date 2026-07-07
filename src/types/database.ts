export type CategoryType = "expense" | "income";
export type TransactionType = "expense" | "income";

export interface Category {
  id: string;
  user_id: string | null;
  name: string;
  type: CategoryType;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface MonthlyIncome {
  id: string;
  user_id: string | null;
  name: string;
  amount: number;
  month: string;
  created_at: string;
  updated_at: string;
}

export interface BudgetAllocation {
  id: string;
  user_id: string | null;
  category_id: string;
  month: string;
  amount_limit: number;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "color" | "type"> | null;
}

export interface Transaction {
  id: string;
  user_id: string | null;
  category_id: string;
  type: TransactionType;
  amount: number;
  transaction_date: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "color" | "type"> | null;
}

export interface BudgetVsActual {
  user_id: string | null;
  month: string;
  category_id: string;
  category_name: string;
  category_color: string | null;
  budgeted: number;
  spent: number;
  remaining: number;
}
