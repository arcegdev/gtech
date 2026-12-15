
import type { Product } from "@/types/products";
import { supabase } from "@/lib/supabase";

// Obtener todos los productos.
export async function getProducts(
  fallback: Product[] = []
): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Error al obtener productos:", error);
    return fallback;
  }

  return data as Product[];
}

// Agregar un producto.
export async function createProduct(
  product: Omit<Product, "id">
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert(product)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Product;
}

// Actualizar un producto.
export async function updateProduct(
  id: number,
  data: Omit<Product, "id">
): Promise<Product | null> {
  const { data: updatedProduct, error } = await supabase
    .from("products")
    .update(data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return updatedProduct as Product;
}

// Eliminar un producto.
export async function deleteProduct(id: number): Promise<void> {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    throw error;
  }
}
