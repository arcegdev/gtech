
import type { Product } from "@/types/products";

const INVENTORY_STORAGE_KEY = "nexo-tech-inventory";

// Lee los productos guardados en el navegador.
export function getLocalProducts(): Product[] | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(INVENTORY_STORAGE_KEY);

    if (!saved) {
      return null;
    }

    const products: unknown = JSON.parse(saved);

    if (!Array.isArray(products)) {
      return null;
    }

    return products as Product[];
  } catch (error) {
    console.error("Error al leer el inventario:", error);
    return null;
  }
}

// Guarda los productos en el navegador.
export function saveLocalProducts(products: Product[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify(products)
    );
    
    window.dispatchEvent(new Event("inventory-updated"));
  } catch (error) {
    console.error("Error al guardar el inventario:", error);
  }
}
