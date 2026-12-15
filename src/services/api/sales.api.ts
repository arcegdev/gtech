import { supabase } from "@/lib/supabase";

export type SaleItemInput = {
  product_id: number;
  quantity: number;
  unit_price: number;
};

export type SaleResult = {
  sale_id: number;
  total: number;
  paid: number;
  pending: number;
};

export async function registerSale(data: {
  customerName?: string;
  items: SaleItemInput[];
  paymentAmount: number;
  paymentMethod?: string;
  notes?: string;
}): Promise<SaleResult> {
  const { data: result, error } = await supabase.rpc("register_sale", {
    p_customer_name: data.customerName ?? null,
    p_items: data.items,
    p_payment_amount: data.paymentAmount,
    p_payment_method: data.paymentMethod ?? null,
    p_notes: data.notes ?? null,
  });

  if (error) {
    console.error("Error al registrar la venta:", error);
    throw error;
  }

  

  return result as SaleResult;
}

export async function getSalesHistory() {
  const { data, error } = await supabase
    .from("sales")
    .select(`
      id,
      customer_name,
      total,
      notes,
      created_at,
      sale_items (
        id,
        product_name,
        quantity,
        unit_price,
        subtotal
      ),
      sale_payments (
        id,
        amount,
        payment_method,
        created_at
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error obteniendo historial de ventas:", error);
    throw error;
  }

  return data ?? [];
}
export type SalePaymentResult = {
  sale_id: number;
  total: number;
  previously_paid: number;
  payment: number;
  pending: number;
};

export async function registerSalePayment(data: {
  saleId: number;
  amount: number;
  paymentMethod?: string;
}): Promise<SalePaymentResult> {
  const { data: result, error } = await supabase.rpc(
    "register_sale_payment",
    {
      p_sale_id: data.saleId,
      p_amount: data.amount,
      p_payment_method: data.paymentMethod ?? null,
    }
  );

  if (error) {
    console.error("Error registrando cobro:", error);
    throw error;
  }

  return result as SalePaymentResult;
}