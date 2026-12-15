"use client";

import { useState } from "react";
import Link from "next/link";
import { registerExpense } from "@/services/api/expenses.api";
import {
  ArrowLeft,
  Receipt,
  CheckCircle2,
} from "lucide-react";

const categories = [
  "Envíos",
  "Embalajes",
  "Comisiones",
  "Publicidad",
  "Transporte",
  "Servicios",
  "Otros",
];

export default function ExpensesPage() {
  const [category, setCategory] = useState("Envíos");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const money = (value: number) =>
    value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage("Ingresá un importe válido.");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const result = await registerExpense({
        category,
        description,
        amount: numericAmount,
      });

      setSuccess(true);
      setMessage(
        `¡Gasto registrado! Dinero disponible: ${money(result.cash_after)}`
      );

      setDescription("");
      setAmount("");
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo registrar el gasto."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b09] p-5 text-white md:p-10">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/gestion"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-lime-400"
        >
          <ArrowLeft size={17} />
          Volver al Dashboard
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
            <Receipt size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-400">GTECH STOCK</p>
            <h1 className="text-2xl font-bold">Registrar gasto</h1>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-7"
        >
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Categoría
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Descripción
            </label>

            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Ej. Envío de mercadería"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Importe del gasto
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Ingresar importe"
              required
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          </div>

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
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-4 font-bold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={20} />
            {loading ? "Registrando gasto..." : "Confirmar gasto"}
          </button>
        </form>
      </div>
    </main>
  );
}