import { supabase } from "@/lib/supabase";

export type ExpenseResult = {
  expense_id: number;
  amount: number;
  cash_before: number;
  cash_after: number;
};

export async function registerExpense(data: {
  category: string;
  description?: string;
  amount: number;
}): Promise<ExpenseResult> {
  const { data: result, error } = await supabase.rpc(
    "register_expense",
    {
      p_category: data.category,
      p_description: data.description ?? null,
      p_amount: data.amount,
    }
  );

  if (error) {
    console.error("Error al registrar el gasto:", error);
    throw error;
  }

  return result as ExpenseResult;
}