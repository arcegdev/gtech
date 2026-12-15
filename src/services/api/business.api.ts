import { supabase } from "@/lib/supabase";

export type BusinessSummary = {
  cash_balance: number;
  total_sales: number;
  total_collected: number;
  pending_collections: number;
  total_purchases: number;
  total_expenses: number;
  available_units: number;
};

export async function getBusinessSummary(): Promise<BusinessSummary> {
  const { data, error } = await supabase.rpc("get_business_summary");

  if (error) {
    console.error("Error al obtener el resumen del negocio:", error);
    throw error;
  }

  return data as BusinessSummary;
}