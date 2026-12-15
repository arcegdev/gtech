"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProducts } from "@/services/api/inventory.api";
import {
  registerPurchase,
  getPurchasesHistory,
} from "@/services/api/purchases.api";
import type { Product } from "@/types/products";
import { ArrowLeft, Boxes, Plus, Trash2, CheckCircle2 } from "lucide-react";

type CartItem = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_cost: number;
};

export default function PurchasesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    loadProducts();
    loadPurchasesHistory();
  }, []);

  async function loadProducts() {
    try {
      const data = await getProducts([]);
      setProducts(data);
    } catch (error) {
      console.error(error);
      setMessage("No se pudo cargar el inventario.");
    }
  }

  async function loadPurchasesHistory() {
    setHistoryLoading(true);

    try {
      const data = await getPurchasesHistory();
      setPurchases(data);
    } catch (error) {
      console.error("Error cargando historial de compras:", error);
    } finally {
      setHistoryLoading(false);
    }
  }

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * item.unit_cost,
    0,
  );

  const money = (value: number) =>
    value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    });

  function handleProductChange(value: string) {
    setSelectedProduct(value);

    const product = products.find((item) => item.id === Number(value));

    setUnitCost(product ? String(product.cost) : "");
  }

  function addProduct() {
    const product = products.find(
      (item) => item.id === Number(selectedProduct),
    );

    const amount = Number(quantity);
    const cost = Number(unitCost);

    if (!product) {
      setMessage("Seleccioná un producto.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      setMessage("Ingresá una cantidad válida.");
      return;
    }

    if (!Number.isFinite(cost) || cost < 0) {
      setMessage("Ingresá un costo válido.");
      return;
    }

    const existing = cart.find((item) => item.product_id === product.id);

    if (existing) {
      setMessage(
        "Este producto ya está agregado. Eliminá la línea anterior si querés cambiar sus datos.",
      );
      return;
    }

    setCart((current) => [
      ...current,
      {
        product_id: product.id,
        product_name: product.name,
        quantity: amount,
        unit_cost: cost,
      },
    ]);

    setSelectedProduct("");
    setQuantity("1");
    setUnitCost("");
    setMessage("");
  }

  function removeProduct(productId: number) {
    setCart((current) =>
      current.filter((item) => item.product_id !== productId),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (cart.length === 0) {
      setMessage("Agregá al menos un producto.");
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const result = await registerPurchase({
        supplierName,
        items: cart.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_cost: item.unit_cost,
        })),
        notes,
      });

      setSuccess(true);
      setMessage(
        `¡Compra #${result.purchase_id} registrada! Nuevo dinero disponible: ${money(result.cash_after)}`,
      );

      setCart([]);
      setSupplierName("");
      setNotes("");

      await loadProducts();
      await loadPurchasesHistory();

      window.dispatchEvent(new Event("inventory-updated"));
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la compra.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b09] p-5 text-white md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/gestion"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-lime-400"
        >
          <ArrowLeft size={17} />
          Volver al Dashboard
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
            <Boxes size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-400">GTECH STOCK</p>
            <h1 className="text-2xl font-bold">Registrar compra</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <h2 className="mb-5 font-bold">Datos del proveedor</h2>

            <label className="mb-2 block text-sm text-gray-400">
              Proveedor (opcional)
            </label>

            <input
              value={supplierName}
              onChange={(event) => setSupplierName(event.target.value)}
              placeholder="Nombre del proveedor"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <h2 className="mb-5 font-bold">Productos comprados</h2>

            <div className="grid gap-3 md:grid-cols-3">
              <select
                value={selectedProduct}
                onChange={(event) => handleProductChange(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
              >
                <option value="">Seleccionar producto</option>

                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="Cantidad"
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
              />

              <input
                type="number"
                min="0"
                step="0.01"
                value={unitCost}
                onChange={(event) => setUnitCost(event.target.value)}
                placeholder="Costo unitario"
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
              />
            </div>

            <button
              type="button"
              onClick={addProduct}
              className="mt-4 flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-3 font-bold text-black hover:bg-lime-300"
            >
              <Plus size={18} />
              Agregar producto
            </button>

            <div className="mt-6 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div>
                    <p className="font-semibold">{item.product_name}</p>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.quantity} unidades × {money(item.unit_cost)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <strong className="text-lime-400">
                      {money(item.quantity * item.unit_cost)}
                    </strong>

                    <button
                      type="button"
                      onClick={() => removeProduct(item.product_id)}
                      className="rounded-lg p-2 text-red-400 hover:bg-red-400/10"
                      aria-label="Eliminar producto"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-gray-500">
                  Todavía no agregaste productos.
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-gray-400">Total de la compra</span>

              <strong className="text-2xl text-lime-400">{money(total)}</strong>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <label className="mb-2 block text-sm text-gray-400">
              Observaciones (opcional)
            </label>

            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              placeholder="Detalles de la compra..."
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </section>

          {message && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                success
                  ? "border-lime-400/20 bg-lime-400/5 text-lime-300"
                  : "border-amber-400/20 bg-amber-400/5 text-amber-300"
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || cart.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-4 font-bold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={20} />

            {loading ? "Registrando compra..." : "Confirmar compra"}
          </button>
          <section className="mt-10 rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Historial de compras</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Consultá todas las compras realizadas.
                </p>
              </div>

              <button
                type="button"
                onClick={loadPurchasesHistory}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
              >
                Actualizar
              </button>
            </div>

            {historyLoading ? (
              <p className="py-8 text-center text-gray-400">
                Cargando historial...
              </p>
            ) : purchases.length === 0 ? (
              <p className="py-8 text-center text-gray-400">
                Todavía no hay compras registradas.
              </p>
            ) : (
              <div className="space-y-4">
                {purchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="rounded-xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <p className="font-bold text-lime-400">
                          Compra #{purchase.id}
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          {purchase.supplier_name ||
                            "Proveedor sin identificar"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(purchase.created_at).toLocaleString(
                            "es-AR",
                          )}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold">
                          {money(Number(purchase.total))}
                        </p>
                        <p className="text-xs text-red-400">
                          Pagado: {money(Number(purchase.total))}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-white/10 pt-3">
                      <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                        Productos comprados
                      </p>

                      {(purchase.purchase_items ?? []).map((item: any) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap justify-between gap-3 py-2 text-sm"
                        >
                          <div>
                            <p className="text-gray-300">
                              {item.product_name} × {item.quantity}
                            </p>
                            <p className="text-xs text-gray-500">
                              Costo unitario: {money(Number(item.unit_cost))}
                            </p>
                          </div>

                          <span className="text-lime-400">
                            {money(Number(item.subtotal))}
                          </span>
                        </div>
                      ))}
                    </div>

                    {purchase.notes && (
                      <p className="mt-3 border-t border-white/10 pt-3 text-sm text-gray-500">
                        Observaciones: {purchase.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </form>
      </div>
    </main>
  );
}
