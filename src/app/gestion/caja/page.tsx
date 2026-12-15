"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  ArrowLeft,
  ArrowDownCircle,
  ArrowUpCircle,
  RefreshCw,
} from "lucide-react";

import {
  getCashMovements,
  getCashBalance,
  type CashMovement,
} from "@/services/api/cash.api";

export default function CashPage() {
  const [balance, setBalance] = useState(0);
  const [movements, setMovements] = useState<CashMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const money = (value: number) =>
    value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    });

  async function loadCash() {
    setLoading(true);
    setError("");

    try {
      const [currentBalance, history] = await Promise.all([
        getCashBalance(),
        getCashMovements(),
      ]);

      setBalance(currentBalance);
      setMovements(history);
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar la información de Caja.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCash();
  }, []);

  function movementLabel(type: string) {
    const labels: Record<string, string> = {
      opening_balance: "Saldo inicial",
      balance_adjustment: "Ajuste de dinero",
      sale: "Venta",
      purchase: "Compra",
      expense: "Gasto",
      contribution: "Aporte personal",
      withdrawal: "Retiro personal",
    };

    return labels[type] ?? "Movimiento";
  }

  function isIncome(type: string) {
    return [
      "opening_balance",
      "balance_adjustment",
      "sale",
      "contribution",
    ].includes(type);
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

        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
              <Wallet size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-400">GTECH STOCK</p>
              <h1 className="text-2xl font-bold">Caja</h1>
            </div>
          </div>

          <button
            onClick={loadCash}
            disabled={loading}
            className="rounded-xl border border-white/10 p-3 text-gray-400 hover:text-lime-400"
            aria-label="Actualizar caja"
          >
            <RefreshCw size={19} />
          </button>
        </div>

        <section className="mb-6 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-6">
          <p className="text-sm text-gray-400">
            Dinero disponible actualmente
          </p>

          <p className="mt-3 text-4xl font-black text-lime-400">
            {loading ? "Cargando..." : money(balance)}
          </p>

          <p className="mt-3 text-xs text-gray-500">
            Dinero real disponible en el negocio.
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111713] p-5 md:p-6">
          <div className="mb-6">
            <h2 className="font-bold">Historial de caja</h2>
            <p className="mt-1 text-xs text-gray-500">
              Ingresos y egresos registrados en el negocio.
            </p>
          </div>

          {error && (
            <p className="rounded-xl bg-red-400/10 p-4 text-sm text-red-300">
              {error}
            </p>
          )}

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Cargando movimientos...
            </p>
          ) : movements.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Todavía no hay movimientos registrados.
            </p>
          ) : (
            <div className="space-y-3">
              {movements.map((movement) => {
                const income = isIncome(movement.type);

                return (
                  <article
                    key={movement.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-black/20 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-xl p-3 ${
                          income
                            ? "bg-lime-400/10 text-lime-400"
                            : "bg-red-400/10 text-red-400"
                        }`}
                      >
                        {income ? (
                          <ArrowDownCircle size={20} />
                        ) : (
                          <ArrowUpCircle size={20} />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {movementLabel(movement.type)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {movement.description || "Sin descripción"}
                        </p>

                        <p className="mt-1 text-xs text-gray-600">
                          {new Date(movement.created_at).toLocaleString("es-AR")}
                        </p>
                      </div>
                    </div>

                    <strong
                      className={
                        income ? "text-lime-400" : "text-red-400"
                      }
                    >
                      {income ? "+" : "-"}{money(Number(movement.amount))}
                    </strong>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}