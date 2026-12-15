"use client";
import { useEffect, useState } from "react";
import { getProducts } from "@/services/api/inventory.api";
import type { Product } from "@/types/products";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Plus,
  Smartphone,
  Cable,
  Headphones,
  Watch,
  Boxes,
  ChevronRight,
  LogOut,
  Receipt,
  ArrowLeftRight
} from "lucide-react";
import {
  BusinessSummary,
  getBusinessSummary,
} from "@/services/api/business.api";

const stats = [];

const products = [];

const menu = [
  { name: "Dashboard", href: "/gestion", icon: LayoutDashboard },
  { name: "Inventario", href: "/gestion/inventario", icon: Package },
  { name: "Ventas", href: "/gestion/ventas", icon: ShoppingCart },
  { name: "Compras", href: "/gestion/compras", icon: Boxes },
  { name: "Caja", href: "/gestion/caja", icon: Wallet },
  { name: "Gastos", href: "/gestion/gastos", icon: Receipt },
  { name: "Movimientos", href: "/gestion/movimientos", icon: ArrowLeftRight },
];

export default function GestionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [summary, setSummary] = useState<BusinessSummary | null>(null);

  useEffect(() => {
    async function loadInventory() {
      const data = await getProducts();
      setProducts(data);
      setLoaded(true);
    }
    async function loadSummary() {
      try {
        const data = await getBusinessSummary();
        setSummary(data);
      } catch (error) {
        console.error("Error al cargar el resumen financiero:", error);
      }
    }

    function handleInventoryUpdated() {
      loadInventory();
    }

    loadInventory();
    loadSummary();
    window.addEventListener("inventory-updated", handleInventoryUpdated);

    return () => {
      window.removeEventListener("inventory-updated", handleInventoryUpdated);
    };
  }, []);

  const money = (value: number) =>
    value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2,
    });

  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalCost = products.reduce((sum, p) => sum + p.quantity * p.cost, 0);
  const potentialValue = products.reduce(
    (sum, p) => sum + p.quantity * p.price,
    0,
  );
  const potentialProfit = potentialValue - totalCost;
  const lowStock = products.filter((p) => p.quantity === 1).length;

 const stats = [
  {
    title: "Dinero disponible",
    value: summary ? money(summary.cash_balance) : "Cargando...",
    detail: "Dinero actual en Caja",
    icon: Wallet,
  },
  {
    title: "Total vendido",
    value: summary ? money(summary.total_sales) : "Cargando...",
    detail: "Importe total de las ventas",
    icon: ShoppingCart,
  },
  {
    title: "Total cobrado",
    value: summary ? money(summary.total_collected) : "Cargando...",
    detail: "Dinero recibido de clientes",
    icon: TrendingUp,
  },
  {
    title: "Pendiente de cobro",
    value: summary ? money(summary.pending_collections) : "Cargando...",
    detail: "Dinero que deben los clientes",
    icon: ArrowDownRight,
  },
  {
    title: "Total en compras",
    value: summary ? money(summary.total_purchases) : "Cargando...",
    detail: "Inversión acumulada en compras",
    icon: Boxes,
  },
  {
    title: "Total en gastos",
    value: summary ? money(summary.total_expenses) : "Cargando...",
    detail: "Gastos registrados",
    icon: Receipt,
  },
  {
    title: "Unidades disponibles",
    value: summary ? summary.available_units.toString() : "Cargando...",
    detail: "Productos en inventario",
    icon: Package,
  },
];

  const recentProducts = products
    .filter((product) => product.quantity > 0)
    .slice(0, 5);
  const logout = () => {
    // Aquí puedes agregar la lógica para cerrar sesión, como limpiar tokens o redirigir al usuario.
    // Por ejemplo, si estás usando Next.js, podrías redirigir al usuario a la página de inicio de sesión:
    window.location.href = "/"; // Redirige a la página de inicio de sesión
  };

  return (
    <main className="min-h-screen bg-[#080b09] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0d120e] p-6 md:flex md:flex-col">
          <Link href="/gestion" className="mb-12 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-lime-400 font-black text-black">
              T
            </div>
            <div>
              <p className="text-lg font-black tracking-wider">TECH STOCK</p>
              <p className="text-xs text-gray-500">Panel de gestión</p>
            </div>
          </Link>

          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-600">
            Menú principal
          </p>

          {menu.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  index === 0
                    ? "bg-lime-400/10 font-semibold text-lime-400"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
                {index === 0 && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-lime-400" />
                )}
              </Link>
            );
          })}

          <div className="mt-auto rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
            <p className="text-sm font-semibold">TECH STOCK</p>
            <p className="mt-1 text-xs text-gray-500">
              Gestión de tu emprendimiento
            </p>
            <div className="mt-4 h-1 rounded-full bg-white/10">
              <div className="h-1 w-2/3 rounded-full bg-lime-400" />
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 md:px-10">
            <div>
              <p className="text-xs text-gray-500">Panel de administración</p>
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-gray-400 sm:block">
                Administrador
              </span>
              {/* <div className="grid h-10 w-10 place-items-center rounded-full border border-lime-400/30 bg-lime-400/10 text-lime-400">
                <Smartphone size={18} />
              </div> */}
              <div className="grid h-10 w-10 place-items-center rounded-full border border-lime-400/30 bg-lime-400/10 text-lime-400">
                <button
                  className="icon-button"
                  onClick={logout}
                  aria-label="Cerrar sesión"
                >
                  <LogOut size={18} className="text-lime-400" />
                </button>
              </div>
            </div>
          </header>

          <div className="p-5 md:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-400">Resumen de tu negocio</p>
                <h2 className="mt-1 text-2xl font-bold">¡Bienvenido!</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Estos son los números de tu inventario actual.
                </p>
              </div>
              <Link
                href="/gestion/inventario"
                className="flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-3 text-sm font-bold text-black transition hover:bg-[#6cff7b]"
              >
                <Plus size={18} />
                Agregar producto
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <article
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#111713] p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {stat.title}
                      </span>
                      <div className="rounded-xl bg-lime-400/10 p-2 text-lime-400">
                        <Icon size={20} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold tracking-tight">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">{stat.detail}</p>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 grid gap-5 xl:grid-cols-3">
              <article className="rounded-2xl border border-white/10 bg-[#111713] p-6 xl:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">Inventario reciente</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Productos disponibles
                    </p>
                  </div>
                  <Link
                    href="/gestion/inventario"
                    className="flex items-center gap-1 text-xs font-semibold text-lime-400"
                  >
                    Ver inventario <ChevronRight size={15} />
                  </Link>
                </div>

                <div className="space-y-1">
                  {recentProducts.map((product) => {
                    const Icon =
                      product.category === "Cables"
                        ? Cable
                        : product.category === "Smartwatch"
                          ? Watch
                          : product.category === "Auriculares"
                            ? Headphones
                            : Smartphone;
                    return (
                      <div
                        key={product.name}
                        className="flex items-center justify-between gap-3 border-b border-white/5 py-4 last:border-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-xl bg-white/5 p-3 text-lime-400">
                            <Icon size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {product.category} · {product.condition}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold">
                            {money(product.price)}
                          </p>
                          <p
                            className={`mt-1 text-xs ${product.quantity <= 1 ? "text-amber-400" : "text-gray-500"}`}
                          >
                            {product.quantity} disponibles
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              <article className="rounded-2xl border border-white/10 bg-[#111713] p-6">
                <div className="mb-5 flex items-center gap-2">
                  <AlertTriangle className="text-amber-400" size={20} />
                  <h3 className="font-bold">Control de stock</h3>
                </div>
                <p className="text-4xl font-black">{lowStock}</p>
                <p className="mt-1 text-sm text-gray-400">
                  Productos con una unidad disponible
                </p>
                <div className="my-6 h-px bg-white/10" />
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Unidades vendidas</span>
                    <strong>12</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ingresos confirmados</span>
                    <span className="text-amber-400">Pendientes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ganancia real</span>
                    <span className="text-amber-400">Pendiente</span>
                  </div>
                </div>
                <p className="mt-5 rounded-xl bg-amber-400/5 p-3 text-xs leading-5 text-amber-200/80">
                  Las ventas anteriores están registradas como unidades
                  vendidas, pero falta confirmar el precio cobrado para calcular
                  los ingresos y ganancias reales.
                </p>
              </article>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-5">
              <div>
                <p className="font-semibold">Ganancia potencial restante</p>
                <p className="mt-1 text-xs text-gray-400">
                  Estimación si se vende todo el stock disponible
                </p>
              </div>
              <p className="text-2xl font-black text-lime-400">
                {money(potentialProfit)}
              </p>{" "}
            </div>

            <p className="mt-6 text-center text-xs text-gray-600">
              TECH STOCK · Gestión de inventario
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
