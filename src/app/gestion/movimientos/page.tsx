"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowDownCircle,
  ArrowUpCircle,
  RefreshCw,
} from "lucide-react";

import {
  getCashMovements,
  type CashMovement,
} from "@/services/api/cash.api";

const labels: Record<string, string> = {
  opening_balance: "Saldo inicial",
  balance_adjustment: "Ajuste de saldo",
  sale: "Venta",
  purchase: "Compra",
  expense: "Gasto",
  contribution: "Aporte",
  withdrawal: "Retiro",
};

const incomeTypes = [
  "opening_balance",
  "balance_adjustment",
  "sale",
  "contribution",
];

export default function MovimientosPage() {
  const [movements, setMovements] = useState<CashMovement[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadMovements() {
    setLoading(true);

    try {
      const data = await getCashMovements();
      setMovements(data);
    } catch (error) {
      console.error("Error cargando movimientos:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMovements();
  }, []);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    }).format(value);

  const totalIncome = movements
    .filter((m) => incomeTypes.includes(m.type))
    .reduce((total, m) => total + Number(m.amount), 0);

  const totalExpenses = movements
    .filter((m) => !incomeTypes.includes(m.type))
    .reduce((total, m) => total + Number(m.amount), 0);

  return (
    <main className="min-h-screen bg-[#080b09] p-6 text-white">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/gestion"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Volver al Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Movimientos</h1>
            <p className="mt-2 text-gray-400">
              Historial de entradas y salidas de dinero.
            </p>
          </div>

          <button
            onClick={loadMovements}
            className="flex items-center gap-2 rounded-xl border border-[#26352a] bg-[#111713] px-4 py-3 text-sm hover:bg-[#1a241c]"
          >
            <RefreshCw size={16} />
            Actualizar
          </button>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#26352a] bg-[#111713] p-6">
            <div className="flex items-center gap-3 text-green-400">
              <ArrowUpCircle size={22} />
              <span className="text-sm">Total de ingresos</span>
            </div>
            <p className="mt-4 text-2xl font-bold">
              {formatMoney(totalIncome)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#26352a] bg-[#111713] p-6">
            <div className="flex items-center gap-3 text-red-400">
              <ArrowDownCircle size={22} />
              <span className="text-sm">Total de egresos</span>
            </div>
            <p className="mt-4 text-2xl font-bold">
              {formatMoney(totalExpenses)}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#26352a] bg-[#111713]">
          <div className="border-b border-[#26352a] p-5">
            <h2 className="text-lg font-semibold">Historial completo</h2>
            <p className="mt-1 text-sm text-gray-400">
              {movements.length} movimientos registrados
            </p>
          </div>

          {loading ? (
            <p className="p-8 text-center text-gray-400">
              Cargando movimientos...
            </p>
          ) : movements.length === 0 ? (
            <p className="p-8 text-center text-gray-400">
              Todavía no hay movimientos registrados.
            </p>
          ) : (
            <div className="divide-y divide-[#26352a]">
              {movements.map((movement) => {
                const isIncome = incomeTypes.includes(movement.type);

                return (
                  <div
                    key={movement.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-xl p-3 ${
                          isIncome
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpCircle size={22} />
                        ) : (
                          <ArrowDownCircle size={22} />
                        )}
                      </div>

                      <div>
                        <p className="font-medium">
                          {labels[movement.type] ?? movement.type}
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          {movement.description || "Sin descripción"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {new Date(movement.created_at).toLocaleString("es-AR")}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`text-lg font-semibold ${
                        isIncome ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatMoney(Number(movement.amount))}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}