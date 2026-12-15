"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Plus,
  Package,
  Pencil,
  Trash2,
  X,
  Boxes,
  Wallet,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import type { Condition, Product } from "@/types/products";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct as removeProduct,
} from "@/services/api/inventory.api";
import { uploadProductImage } from "@/services/api/images.api";

const initialProducts: Product[] = [];

const money = (value: number) =>
  value.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  });

const emptyForm = {
  name: "",
  category: "Auriculares",
  brand: "",
  condition: "Genérico" as Condition,
  quantity: "1",
  cost: "",
  price: "",
};

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("nexo-tech-inventory", JSON.stringify(products));
    }
  }, [products, loaded]);

  useEffect(() => {
    async function loadInventory() {
      try {
        const savedProducts = await getProducts([]);
        setProducts(savedProducts);
      } catch (error) {
        console.error("Error al cargar inventario:", error);
        alert("No se pudo cargar el inventario desde Supabase.");
      } finally {
        setLoaded(true);
      }
    }

    loadInventory();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "Todos" ||
        (filter === "Con stock" && product.quantity > 0) ||
        (filter === "Sin stock" && product.quantity === 0) ||
        product.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalCost = products.reduce((sum, p) => sum + p.quantity * p.cost, 0);
  const potentialValue = products.reduce(
    (sum, p) => sum + p.quantity * p.price,
    0,
  );
  const potentialProfit = potentialValue - totalCost;

  function openNewProduct() {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setShowModal(true);
  }

  function openEditProduct(product: Product) {
    setSelectedImage(null);
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      brand: product.brand,
      condition: product.condition,
      quantity: String(product.quantity),
      cost: String(product.cost),
      price: String(product.price),
    });
    setShowModal(true);
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const productData = {
      name: form.name.trim(),
      category: form.category,
      brand: form.brand.trim(),
      condition: form.condition,
      quantity: Math.max(0, Number(form.quantity)),
      cost: Number(form.cost),
      price: Number(form.price),
    };

    if (
      !productData.name ||
      !productData.brand ||
      !Number.isFinite(productData.quantity) ||
      !Number.isFinite(productData.cost) ||
      !Number.isFinite(productData.price) ||
      productData.cost < 0 ||
      productData.price < 0
    ) {
      alert("Revisá los datos ingresados.");
      return;
    }

    try {
      let imageUrl =
        editingId !== null
          ? (products.find((p) => p.id === editingId)?.image ?? null)
          : null;

      if (selectedImage) {
        imageUrl = await uploadProductImage(selectedImage);
      }

      const finalProductData = {
        ...productData,
        image: imageUrl,
      };

      if (editingId !== null) {
        await updateProduct(editingId, finalProductData);
      } else {
        await createProduct(finalProductData);
      }

      setProducts(await getProducts([]));
      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      setSelectedImage(null);
    } catch (error) {
      console.error("Error al guardar producto:", error);
      alert(
        "No se pudo guardar el producto. Revisá la conexión con Supabase y los permisos.",
      );
    }
  }

  async function deleteProduct(id: number) {
    if (window.confirm("¿Querés eliminar este producto del inventario?")) {
      try {
        await removeProduct(id);
        setProducts(await getProducts([]));
      } catch (error) {
        console.error("Error al eliminar producto:", error);
        alert(
          "No se pudo eliminar el producto. Revisá la conexión y los permisos.",
        );
      }
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-sm text-white outline-none transition focus:border-[#49f160]";

  return (
    <main className="min-h-screen bg-[#080b09] text-white">
      <div className="mx-auto max-w-[1500px] p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/gestion"
              className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#49f160]"
            >
              <ArrowLeft size={16} />
              Volver al Dashboard
            </Link>
            <p className="text-sm text-gray-400">Panel de administración</p>
            <h1 className="mt-1 text-3xl font-bold">Inventario</h1>
            <p className="mt-2 text-sm text-gray-500">
              Administrá tus productos, costos y cantidades.
            </p>
          </div>

          <button
            onClick={openNewProduct}
            className="flex items-center gap-2 rounded-xl bg-[#49f160] px-5 py-3 font-semibold text-black transition hover:bg-[#35d94c]"
          >
            <Plus size={19} />
            Agregar producto
          </button>
        </header>

        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Productos diferentes",
              value: products.length,
              icon: Package,
            },
            { label: "Unidades disponibles", value: totalUnits, icon: Boxes },
            {
              label: "Capital en stock",
              value: money(totalCost),
              icon: Wallet,
            },
            {
              label: "Ganancia potencial",
              value: money(potentialProfit),
              icon: TrendingUp,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-[#111713] p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-sm text-gray-400">{stat.label}</span>
                  <span className="rounded-xl bg-[#17351e] p-2 text-[#49f160]">
                    <Icon size={19} />
                  </span>
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="mb-6 rounded-2xl border border-white/10 bg-[#111713] p-4 md:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">Valor de venta del inventario</h2>
              <p className="mt-1 text-sm text-gray-500">
                Proyección si se vende todo al precio sugerido.
              </p>
            </div>
            <p className="text-xl font-bold text-[#49f160]">
              {money(potentialValue)}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#49f160]"
              style={{
                width: `${potentialValue > 0 ? (totalCost / potentialValue) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="mt-3 flex justify-between text-xs text-gray-500">
            <span>Capital invertido: {money(totalCost)}</span>
            <span>Ganancia estimada: {money(potentialProfit)}</span>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111713]">
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold">Mis productos</h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredProducts.length} productos encontrados
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar producto..."
                  className="w-full rounded-xl border border-white/10 bg-[#080b09] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#49f160] sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-sm text-white outline-none focus:border-[#49f160]"
              >
                <option>Todos</option>
                <option>Con stock</option>
                <option>Sin stock</option>
                <option>Auriculares</option>
                <option>Cargadores</option>
                <option>Cables</option>
                <option>Smartwatch</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#0c100d] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Foto</th>
                  <th className="px-5 py-4">Producto</th>
                  <th className="px-5 py-4">Condición</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Costo unitario</th>
                  <th className="px-5 py-4">Precio sugerido</th>
                  <th className="px-5 py-4">Ganancia unitaria</th>
                  <th className="px-5 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-14 w-14 rounded-xl border border-white/10 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-500">
                          <Package size={20} />
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {product.brand} · {product.category}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          product.condition === "Réplica"
                            ? "bg-yellow-500/10 text-yellow-400"
                            : product.condition === "Original"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-gray-500/10 text-gray-300"
                        }`}
                      >
                        {product.condition}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={
                          product.quantity <= 1
                            ? "font-semibold text-yellow-400"
                            : "font-semibold text-white"
                        }
                      >
                        {product.quantity} unidades
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {money(product.cost)}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {money(product.price)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#49f160]">
                      {money(product.price - product.cost)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditProduct(product)}
                          title="Editar"
                          className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-[#49f160] hover:text-[#49f160]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteProduct(product.id)}
                          title="Eliminar"
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500 hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      No se encontraron productos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-5 flex items-center gap-2 text-xs text-gray-500">
          <AlertTriangle size={15} className="text-yellow-500" />
          Los precios son sugeridos. La ganancia real se calculará con las
          ventas efectivamente registradas.
        </p>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#111713] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId !== null ? "Editar producto" : "Agregar producto"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Completá los datos del producto.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Nombre del producto
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ej. Auriculares JBL..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Fotografía del producto
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setSelectedImage(e.target.files?.[0] ?? null)
                  }
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-gray-500">
                  Formatos de imagen compatibles. Máximo 5 MB.
                </p>
                {selectedImage && (
                  <p className="mt-2 text-sm text-[#49f160]">
                    Imagen seleccionada: {selectedImage.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Categoría
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option>Auriculares</option>
                    <option>Cargadores</option>
                    <option>Cables</option>
                    <option>Smartwatch</option>
                    <option>Parlantes</option>
                    <option>Otros</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Marca
                  </label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    placeholder="Ej. JBL"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Condición
                </label>
                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value as Condition })
                  }
                  className={inputClass}
                >
                  <option>Original</option>
                  <option>Genérico</option>
                  <option>Réplica</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Cantidad
                  </label>
                  <input
                    required
                    min="0"
                    type="number"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Costo ($)
                  </label>
                  <input
                    required
                    min="0"
                    step="0.01"
                    type="number"
                    value={form.cost}
                    onChange={(e) => setForm({ ...form, cost: e.target.value })}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Precio ($)
                  </label>
                  <input
                    required
                    min="0"
                    step="0.01"
                    type="number"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#49f160] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#35d94c]"
                >
                  {editingId !== null ? "Guardar cambios" : "Guardar producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
