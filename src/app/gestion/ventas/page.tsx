"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProducts } from "@/services/api/inventory.api";
import {
  registerSale,
  getSalesHistory,
  registerSalePayment,
} from "@/services/api/sales.api";
import type { Product } from "@/types/products";
import {
  ArrowLeft,
  ShoppingCart,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

type CartItem = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  available: number;
};

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [customerName, setCustomerName] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Efectivo");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [sales, setSales] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [paymentAmounts, setPaymentAmounts] = useState<Record<number, string>>(
    {},
  );
  const [paymentMethods, setPaymentMethods] = useState<Record<number, string>>(
    {},
  );
  const [paymentLoading, setPaymentLoading] = useState<number | null>(null);

  useEffect(() => {
    loadProducts();
    loadSalesHistory();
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
  async function loadSalesHistory() {
    setHistoryLoading(true);

    try {
      const data = await getSalesHistory();
      setSales(data);
    } catch (error) {
      console.error("Error cargando ventas:", error);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleRegisterPayment(saleId: number) {
    const amount = Number(paymentAmounts[saleId] || 0);
    const method = paymentMethods[saleId] || "Efectivo";

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Ingresá un importe válido.");
      return;
    }

    setPaymentLoading(saleId);

    try {
      const result = await registerSalePayment({
        saleId,
        amount,
        paymentMethod: method,
      });

      setPaymentAmounts((current) => ({
        ...current,
        [saleId]: "",
      }));

      await loadSalesHistory();

      alert(`¡Cobro registrado! Saldo pendiente: ${money(result.pending)}`);
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo registrar el cobro.",
      );
    } finally {
      setPaymentLoading(null);
    }
  }

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0,
  );

  const money = (value: number) =>
    value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    });

  function addProduct() {
    const product = products.find(
      (item) => item.id === Number(selectedProduct),
    );

    const amount = Number(quantity);

    if (!product || !Number.isInteger(amount) || amount <= 0) {
      setMessage("Seleccioná un producto y una cantidad válida.");
      return;
    }

    const existing = cart.find((item) => item.product_id === product.id);

    const currentQuantity = existing?.quantity ?? 0;

    if (currentQuantity + amount > product.quantity) {
      setMessage("No hay suficiente stock disponible.");
      return;
    }

    if (existing) {
      setCart((current) =>
        current.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + amount }
            : item,
        ),
      );
    } else {
      setCart((current) => [
        ...current,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: amount,
          unit_price: Number(product.price),
          available: product.quantity,
        },
      ]);
    }

    setSelectedProduct("");
    setQuantity("1");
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
      setMessage("Agregá al menos un producto a la venta.");
      return;
    }

    const paid = Number(paymentAmount || 0);

    if (!Number.isFinite(paid) || paid < 0 || paid > total) {
      setMessage("El importe cobrado no es válido.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await registerSale({
        customerName,
        items: cart.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
        paymentAmount: paid,
        paymentMethod: paid > 0 ? paymentMethod : undefined,
        notes,
      });

      setMessage(
        `¡Venta #${result.sale_id} registrada! Pendiente de cobro: ${money(result.pending)}`,
      );

      setCart([]);
      setCustomerName("");
      setPaymentAmount("");
      setNotes("");

      await loadProducts();
      await loadSalesHistory();

      window.dispatchEvent(new Event("inventory-updated"));
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la venta.",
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

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
              <ShoppingCart size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-400">GTECH STOCK</p>
              <h1 className="text-2xl font-bold">Registrar venta</h1>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Agregá productos, indicá cuánto recibiste y registrá la operación.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <h2 className="mb-5 font-bold">Datos del cliente</h2>

            <label className="mb-2 block text-sm text-gray-400">
              Nombre del cliente (opcional)
            </label>
            <input
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Nombre del cliente"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <h2 className="mb-5 font-bold">Productos</h2>

            <div className="grid gap-3 md:grid-cols-[1fr_120px_auto]">
              <select
                value={selectedProduct}
                onChange={(event) => setSelectedProduct(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
              >
                <option value="">Seleccionar producto</option>
                {products
                  .filter((product) => product.quantity > 0)
                  .map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} · Stock: {product.quantity} ·{" "}
                      {money(Number(product.price))}
                    </option>
                  ))}
              </select>

              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
                placeholder="Cantidad"
              />

              <button
                type="button"
                onClick={addProduct}
                className="flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-3 font-bold text-black hover:bg-lime-300"
              >
                <Plus size={18} />
                Agregar
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div>
                    <p className="font-semibold">{item.product_name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.quantity} × {money(item.unit_price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <strong className="text-lime-400">
                      {money(item.quantity * item.unit_price)}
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
              <span className="text-gray-400">Total de la venta</span>
              <strong className="text-2xl text-lime-400">{money(total)}</strong>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <h2 className="mb-5 font-bold">Cobro</h2>

            <label className="mb-2 block text-sm text-gray-400">
              Dinero recibido
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              max={total}
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              placeholder="Ingresar importe cobrado"
              className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />

            <label className="mb-2 block text-sm text-gray-400">
              Medio de pago
            </label>
            <select
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
              className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            >
              <option>Efectivo</option>
              <option>Transferencia</option>
              <option>Mercado Pago</option>
              <option>Otro</option>
            </select>

            <div className="rounded-xl bg-black/20 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Total</span>
                <span>{money(total)}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm">
                <span className="text-gray-400">Pendiente de cobro</span>
                <span className="text-amber-400">
                  {money(Math.max(0, total - Number(paymentAmount || 0)))}
                </span>
              </div>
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
              placeholder="Detalles adicionales de la venta..."
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </section>

          {message && (
            <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 p-4 text-sm text-lime-300">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || cart.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-4 font-bold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={20} />
            {loading ? "Registrando venta..." : "Confirmar venta"}
          </button>
          <section className="mt-10 rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Historial de ventas</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Consultá todas las operaciones registradas.
                </p>
              </div>

              <button
                type="button"
                onClick={loadSalesHistory}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
              >
                Actualizar
              </button>
            </div>

            {historyLoading ? (
              <p className="py-8 text-center text-gray-400">
                Cargando historial...
              </p>
            ) : sales.length === 0 ? (
              <p className="py-8 text-center text-gray-400">
                Todavía no hay ventas registradas.
              </p>
            ) : (
              <div className="space-y-4">
                {sales.map((sale) => {
                  const collected = (sale.sale_payments ?? []).reduce(
                    (sum: number, payment: any) => sum + Number(payment.amount),
                    0,
                  );

                  const pending = Number(sale.total) - collected;
                  const saleStatus =
                    pending <= 0
                      ? "Pagada"
                      : collected <= 0
                        ? "Pendiente"
                        : "Parcialmente pagada";

                  const statusColor =
                    pending <= 0
                      ? "bg-green-500/10 text-green-400"
                      : collected <= 0
                        ? "bg-red-500/10 text-red-400"
                        : "bg-amber-500/10 text-amber-400";
                  return (
                    <div
                      key={sale.id}
                      className="rounded-xl border border-white/10 bg-black/20 p-4"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <p className="font-bold text-lime-400">
                              Venta #{sale.id}
                            </p>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor}`}
                            >
                              {saleStatus}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-gray-400">
                            {sale.customer_name || "Cliente sin identificar"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(sale.created_at).toLocaleString("es-AR")}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-lg font-bold">
                            {money(Number(sale.total))}
                          </p>
                          <p className="text-xs text-green-400">
                            Cobrado: {money(collected)}
                          </p>
                          <p className="text-xs text-amber-400">
                            Pendiente: {money(pending)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-white/10 pt-3">
                        <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                          Productos vendidos
                        </p>

                        {(sale.sale_items ?? []).map((item: any) => (
                          <div
                            key={item.id}
                            className="flex justify-between gap-3 py-1 text-sm"
                          >
                            <span className="text-gray-300">
                              {item.product_name} × {item.quantity}
                            </span>
                            <span>{money(Number(item.subtotal))}</span>
                          </div>
                        ))}
                      </div>

                      {sale.sale_payments?.length > 0 && (
                        <div className="mt-4 border-t border-white/10 pt-3">
                          <div className="mb-3 flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase text-gray-500">
                              Historial de pagos
                            </p>

                            <span className="text-sm font-semibold text-green-400">
                              Total: {money(collected)}
                            </span>
                          </div>

                          {sale.sale_payments.map((payment: any) => (
                            <div
                              key={payment.id}
                              className="flex flex-wrap justify-between gap-3 border-b border-white/5 py-2 text-sm last:border-0"
                            >
                              <div>
                                <p className="text-gray-300">
                                  {payment.payment_method || "Sin especificar"}
                                </p>

                                <p className="text-xs text-gray-500">
                                  {new Date(payment.created_at).toLocaleString(
                                    "es-AR",
                                  )}
                                </p>
                              </div>

                              <span className="font-semibold text-green-400">
                                +{money(Number(payment.amount))}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {pending > 0 && (
                        <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                          <p className="mb-3 font-semibold text-amber-400">
                            Registrar cobro pendiente
                          </p>

                          <div className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
                            <input
                              type="number"
                              min="0.01"
                              max={pending}
                              step="0.01"
                              value={paymentAmounts[sale.id] || ""}
                              onChange={(event) =>
                                setPaymentAmounts((current) => ({
                                  ...current,
                                  [sale.id]: event.target.value,
                                }))
                              }
                              placeholder="Importe recibido"
                              className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
                            />

                            <select
                              value={paymentMethods[sale.id] || "Efectivo"}
                              onChange={(event) =>
                                setPaymentMethods((current) => ({
                                  ...current,
                                  [sale.id]: event.target.value,
                                }))
                              }
                              className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
                            >
                              <option>Efectivo</option>
                              <option>Transferencia</option>
                              <option>Mercado Pago</option>
                              <option>Otro</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleRegisterPayment(sale.id)}
                              disabled={paymentLoading === sale.id}
                              className="rounded-xl bg-lime-400 px-5 py-3 font-bold text-black hover:bg-lime-300 disabled:opacity-50"
                            >
                              {paymentLoading === sale.id
                                ? "Registrando..."
                                : "Registrar cobro"}
                            </button>
                          </div>

                          <p className="mt-2 text-xs text-gray-500">
                            Saldo pendiente: {money(pending)}
                          </p>
                        </div>
                      )}
                      {sale.notes && (
                        <p className="mt-3 text-sm text-gray-500">
                          Observaciones: {sale.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </form>
      </div>
    </main>
  );
}
