import { supabase } from "@/lib/supabase";

export type PurchaseItemInput = {
  product_id: number;
  quantity: number;
  unit_cost: number;
};

export type PurchaseResult = {
  purchase_id: number;
  total: number;
  cash_before: number;
  cash_after: number;
};

export async function registerPurchase(data: {
  supplierName?: string;
  items: PurchaseItemInput[];
  notes?: string;
}): Promise<PurchaseResult> {
  const { data: result, error } = await supabase.rpc(
    "register_purchase",
    {
      p_supplier_name: data.supplierName ?? null,
      p_items: data.items,
      p_notes: data.notes ?? null,
    }
  );

  if (error) {
    console.error("Error al registrar la compra:", error);
    throw error;
  }

  return result as PurchaseResult;
}

export async function getPurchasesHistory() {
  const { data, error } = await supabase
    .from("purchases")
    .select(`
      id,
      supplier_name,
      total,
      notes,
      created_at,
      purchase_items (
        id,
        product_name,
        quantity,
        unit_cost,
        subtotal
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error obteniendo historial de compras:", error);
    throw error;
  }

  return data ?? [];
}