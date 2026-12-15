import { supabase } from "@/lib/supabase";

export type CashMovementType =
  | "opening_balance"
  | "balance_adjustment"
  | "sale"
  | "purchase"
  | "expense"
  | "contribution"
  | "withdrawal";

export type CashMovement = {
  id: number;
  type: CashMovementType;
  amount: number;
  description: string | null;
  created_at: string;
};

// Obtener todos los movimientos de caja.
export async function getCashMovements(): Promise<CashMovement[]> {
  const { data, error } = await supabase
    .from("cash_movements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as CashMovement[];
}

// Calcular el dinero disponible.
export async function getCashBalance(): Promise<number> {
  const movements = await getCashMovements();

  return movements.reduce((balance, movement) => {
    switch (movement.type) {
      case "balance_adjustment":
      case "opening_balance":
      case "sale":
      case "contribution":
        return balance + Number(movement.amount);

      case "purchase":
      case "expense":
      case "withdrawal":
        return balance - Number(movement.amount);

      default:
        return balance;
    }
  }, 0);
}

// Registrar un movimiento de caja.
export async function createCashMovement(
  movement: {
    type: CashMovementType;
    amount: number;
    description?: string;
  }
): Promise<CashMovement> {
  const { data, error } = await supabase
    .from("cash_movements")
    .insert({
      type: movement.type,
      amount: movement.amount,
      description: movement.description ?? null,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as CashMovement;
}