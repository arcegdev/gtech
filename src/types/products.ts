
export type Condition = "Original" | "Genérico" | "Réplica";

export type Product = {
  id: number;
  name: string;
  category: string;
  brand: string;
  condition: Condition;
  quantity: number;
  cost: number;
  price: number;
  image?: string | null;
};
