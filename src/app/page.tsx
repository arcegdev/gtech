"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  AudioLines,
  Check,
  Headphones,
  Menu,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  UserRound,
  Watch,
  X,
  Zap,
  Cable,
  LoaderCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getBusinessSummary } from "@/services/api/business.api";
import type { BusinessSummary } from "@/services/api/business.api";

type Category =
  | "Auriculares"
  | "Parlantes"
  | "Cargadores"
  | "Cables"
  | "Smartwatch";

type Product = {
  id: number;
  name: string;
  category: Category;
  price: number;
  stock: number;
  image: string | null;
};

type CartLine = {
  productId: number;
  qty: number;
};

type CartProduct = CartLine & {
  product: Product;
};

const categories: Array<"Todos" | Category> = [
  "Todos",
  "Auriculares",
  "Parlantes",
  "Cargadores",
  "Cables",
  "Smartwatch",
];

const money = (value: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

function getCategoryIcon(category: Category): LucideIcon {
  switch (category) {
    case "Auriculares":
      return Headphones;
    case "Parlantes":
      return AudioLines;
    case "Cargadores":
      return Zap;
    case "Smartwatch":
      return Watch;
    default:
      return Cable;
  }
}

function ProductArtwork({ product }: { product: Product }) {
  const Icon = getCategoryIcon(product.category);

  return (
    <div className="relative flex h-full min-h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_42%,rgba(74,222,128,0.19),transparent_52%),linear-gradient(145deg,#18231d,#0d1210_70%)]">
      <div className="absolute h-36 w-36 rounded-full border border-lime-400/15" />
      <div className="absolute h-48 w-48 rounded-full border border-lime-400/10" />
      <div className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/10 bg-white/[0.04] text-lime-400 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
        <Icon className="h-14 w-14 stroke-[1.25]" />
      </div>
      <span className="absolute right-5 top-5 text-xl text-lime-400/70">✦</span>
      <span className="absolute bottom-4 left-5 text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">
        GTECH
      </span>
    </div>
  );
}

function BrandMark() {
  return (
    <a href="#inicio" className="inline-flex items-center gap-2.5" aria-label="GTECH, inicio">
      {/* <img
        src="/gtech-icon.png.jpeg"
        alt=""
        className="h-10 w-10 rounded-xl object-contain"
      /> */}
      <span className="text-xl font-black tracking-[-0.07em] text-white">
        <span className="text-lime-400">G</span>TECH
      </span>
    </a>
  );
}

export default function Home() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | Category>("Todos");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [notice, setNotice] = useState("");

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  }

  // Recuperar el carrito guardado en este navegador.
  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem("nexo-cart");
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          const validLines = parsed.filter(
            (line): line is CartLine =>
              typeof line?.productId === "number" &&
              typeof line?.qty === "number" &&
              line.qty > 0,
          );
          setCart(validLines);
        }
      }
    } catch (error) {
      console.error("No se pudo recuperar el carrito:", error);
    } finally {
      setCartLoaded(true);
    }
  }, []);

  // Cargar el catálogo desde Supabase y mantenerlo actualizado en tiempo real.
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      const { data, error } = await supabase
        .from("catalog_products")
        .select("id, name, category, price, quantity, image")
        .order("id", { ascending: true });

      if (!active) return;

      if (error) {
        console.error("Error al cargar el catálogo:", error);
        setCatalogError("No pudimos cargar el catálogo. Probá nuevamente en unos minutos.");
        setLoadingProducts(false);
        return;
      }

      const loadedProducts: Product[] = (data ?? []).map((item) => ({
        id: Number(item.id),
        name: String(item.name ?? "Producto"),
        category: item.category as Category,
        price: Number(item.price ?? 0),
        stock: Math.max(0, Number(item.quantity ?? 0)),
        image: item.image ? String(item.image) : null,
      }));

      setProducts(loadedProducts);
      setCatalogError("");
      setLoadingProducts(false);
    }

    void loadProducts();

    const channel = supabase
      .channel("catalog-products-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products",
        },
        () => {
          void loadProducts();
        },
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  // Guardar el carrito después de haber terminado de recuperarlo.
  useEffect(() => {
    if (!cartLoaded) return;
    window.localStorage.setItem("nexo-cart", JSON.stringify(cart));
  }, [cart, cartLoaded]);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todos" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, search]);

  const heroProducts = products
    .filter((product) => product.image && product.stock > 0)
    .slice(0, 2);

  const cartProducts: CartProduct[] = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product ? [{ ...line, product }] : [];
  });

  const cartCount = cartProducts.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cartProducts.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );

  function addToCart(product: Product) {
    if (product.stock <= 0) {
      showNotice("Este producto está agotado.");
      return;
    }

    const existing = cart.find((line) => line.productId === product.id);
    if (existing && existing.qty >= product.stock) {
      showNotice("Ya agregaste todo el stock disponible.");
      return;
    }

    setCart((current) => {
      const currentLine = current.find((line) => line.productId === product.id);
      if (currentLine) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, qty: Math.min(line.qty + 1, product.stock) }
            : line,
        );
      }
      return [...current, { productId: product.id, qty: 1 }];
    });

    showNotice("Producto agregado al carrito.");
  }

  function changeQty(productId: number, delta: number) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    setCart((current) =>
      current
        .map((line) =>
          line.productId === productId
            ? { ...line, qty: Math.min(Math.max(1, line.qty + delta), product.stock) }
            : line,
        )
        .filter((line) => line.qty > 0),
    );
  }

  function removeFromCart(productId: number) {
    setCart((current) => current.filter((line) => line.productId !== productId));
  }

  function checkout() {
    if (cartProducts.length === 0) {
      showNotice("Tu carrito está vacío.");
      return;
    }

    const configuredNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
    const number = configuredNumber.replace(/\D/g, "");

    if (!number) {
      window.alert(
        "Primero configurá NEXT_PUBLIC_WHATSAPP_NUMBER en tu archivo .env.local.",
      );
      return;
    }

    const lines = cartProducts
      .map(
        (line) =>
          `• ${line.product.name} x${line.qty} — ${money(line.product.price * line.qty)}`,
      )
      .join("\n");

    const message = `Hola, quiero consultar por este pedido:\n${lines}\n\nTotal: ${money(cartTotal)}`;
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setLoginError("Correo o contraseña incorrectos.");
        return;
      }

      setLoginOpen(false);
      setEmail("");
      setPassword("");
      router.push("/gestion");
      router.refresh();
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setLoginError("No pudimos iniciar sesión. Intentá nuevamente.");
    } finally {
      setLoginLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#080b09] text-white selection:bg-lime-400 selection:text-black">
      {/* <div className="flex items-center justify-center gap-2 border-b border-white/[0.06] bg-[#0d1510] px-4 py-2.5 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400/75 sm:text-xs">
        <Sparkles className="h-3.5 w-3.5 text-lime-400" />
        Tecnología para tu día a día <span className="text-lime-400">·</span> Novedades y accesorios
      </div> */}

      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080b09]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-xl border border-white/10 p-2 text-white/80 transition hover:border-lime-400/50 hover:text-lime-400 md:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandMark />
          </div>

          <nav className="hidden items-center gap-8 text-sm text-white/55 md:flex">
            <a href="#inicio" className="transition hover:text-lime-400">Inicio</a>
            <a href="#catalogo" className="transition hover:text-lime-400">Catálogo</a>
            <a href="#nosotros" className="transition hover:text-lime-400">Nosotros</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {searchOpen && (
              <input
                autoFocus
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar productos..."
                aria-label="Buscar productos"
                className="w-36 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-lime-400/60 sm:w-52"
              />
            )}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((open) => !open);
                if (searchOpen) setSearch("");
              }}
              className="rounded-xl p-2.5 text-white/70 transition hover:bg-white/[0.06] hover:text-lime-400"
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative rounded-xl p-2.5 text-white/70 transition hover:bg-white/[0.06] hover:text-lime-400"
              aria-label={`Abrir carrito, ${cartCount} productos`}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime-400 px-1 text-[10px] font-black text-[#061009]">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="rounded-xl border border-white/10 p-2.5 text-white/70 transition hover:border-lime-400/50 hover:text-lime-400"
              aria-label="Iniciar sesión"
            >
              <UserRound className="h-5 w-5" />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-white/[0.08] bg-[#0b100d] px-5 py-4 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-white/70">
              <a href="#inicio" onClick={() => setMobileMenuOpen(false)}>Inicio</a>
              <a href="#catalogo" onClick={() => setMobileMenuOpen(false)}>Catálogo</a>
              <a href="#nosotros" onClick={() => setMobileMenuOpen(false)}>Nosotros</a>
            </div>
          </nav>
        )}
      </header>

      <section id="inicio" className="relative isolate border-b border-white/[0.06]">
        <div className="pointer-events-none absolute -left-48 top-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-400/[0.11] blur-[110px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-green-300/[0.07] blur-[120px]" />

        <div className="mx-auto grid min-h-[590px] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:py-20 lg:px-8">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/[0.07] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-lime-400 sm:text-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" />
              Tecnología y accesorios
            </div>
            <h1 className="max-w-2xl text-5xl font-black leading-[0.98] tracking-[-0.065em] text-white sm:text-6xl lg:text-7xl">
              Cosas de
              <br />
              <span className="bg-gradient-to-r from-lime-400 via-green-400 to-lime-300 bg-clip-text text-transparent">
                Tecnología
              </span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-white/55 sm:text-lg">
              Tecnología y accesorios para potenciar tu día a día. Encontrá eso que estabas buscando.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#catalogo"
                className="group inline-flex items-center gap-3 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-extrabold text-[#071009] shadow-[0_12px_40px_rgba(52,211,153,0.16)] transition hover:-translate-y-0.5 hover:bg-lime-400"
              >
                Explorar productos
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </a>
              {/* <span className="text-xs text-white/35">Elegí. Combiná. Disfrutá.</span> */}
            </div>
            <div className="mt-14 flex items-center gap-7 border-t border-white/[0.08] pt-6 text-xs text-white/40">
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-lime-400" /> Catálogo actualizado</span>
              <span className="flex items-center gap-2"><Package className="h-4 w-4 text-lime-400" /> Stock disponible</span>
            </div>
          </div>

          <div className="relative mx-auto flex min-h-[340px] w-full max-w-xl items-center justify-center md:min-h-[460px]">
            <div className="absolute h-[270px] w-[270px] rounded-full border border-lime-400/15 sm:h-[370px] sm:w-[370px]" />
            <div className="absolute h-[330px] w-[330px] rounded-full border border-white/[0.06] sm:h-[450px] sm:w-[450px]" />
            <div className="absolute h-[230px] w-[230px] rounded-full bg-lime-400/[0.10] blur-3xl sm:h-[310px] sm:w-[310px]" />

            {heroProducts[0] ? (
              <div className="absolute left-[5%] top-[18%] z-10 h-40 w-40 rotate-[-10deg] overflow-hidden rounded-3xl border border-white/10 bg-[#111a14] p-3 shadow-2xl sm:left-[8%] sm:h-52 sm:w-52">
                <img src={heroProducts[0].image ?? ""} alt={heroProducts[0].name} className="h-full w-full object-contain" />
              </div>
            ) : (
              <div className="absolute left-[5%] top-[18%] z-10 flex h-40 w-40 rotate-[-10deg] items-center justify-center rounded-3xl border border-white/10 bg-[#111a14] text-lime-400 shadow-2xl sm:left-[8%] sm:h-52 sm:w-52">
                <Headphones className="h-20 w-20 stroke-[1.1]" />
              </div>
            )}

            {heroProducts[1] ? (
              <div className="absolute bottom-[13%] right-[2%] z-20 h-44 w-44 rotate-[9deg] overflow-hidden rounded-3xl border border-white/10 bg-[#111a14] p-3 shadow-[0_35px_90px_rgba(0,0,0,0.55)] sm:right-[8%] sm:h-56 sm:w-56">
                <img src={heroProducts[1].image ?? ""} alt={heroProducts[1].name} className="h-full w-full object-contain" />
              </div>
            ) : (
              <div className="absolute bottom-[13%] right-[2%] z-20 flex h-44 w-44 rotate-[9deg] items-center justify-center rounded-3xl border border-white/10 bg-[#111a14] text-lime-400 shadow-[0_35px_90px_rgba(0,0,0,0.55)] sm:right-[8%] sm:h-56 sm:w-56">
                <AudioLines className="h-20 w-20 stroke-[1.1]" />
              </div>
            )}

            {/* <div className="absolute right-[8%] top-[10%] rounded-full border border-lime-400/20 bg-[#0f1712]/90 px-4 py-2 text-[9px] font-bold tracking-[0.24em] text-lime-400 shadow-xl sm:right-[12%]">
              GTECH · YOUR NEXT UPGRADE
            </div> */}
            <div className="absolute bottom-[10%] left-[9%] h-3 w-3 rounded-full bg-lime-400 shadow-[0_0_24px_8px_rgba(110,231,183,0.25)]" />
          </div>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.28em] text-lime-400">Selección GTECH</p>
            <h2 className="text-3xl font-black tracking-[-0.05em] text-white sm:text-4xl">
              Encontrá tu <span className="text-lime-400">accesorio preferido.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">
              Explorá nuestro catálogo y elegí el accesorio ideal para vos.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/50 sm:self-auto">
            <Package className="h-4 w-4 text-lime-400" />
            {loadingProducts ? "Actualizando catálogo" : `${visibleProducts.length} productos`}
          </div>
        </div>

        <div className="mt-9 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md border px-4 py-2.5 text-xs font-bold transition ${
                  active
                    ? "border-lime-400 bg-lime-400 text-[#071009]"
                    : "border-white/10 bg-white/[0.025] text-white/55 hover:border-lime-400/40 hover:text-lime-400"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {catalogError && (
          <div className="mt-8 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] px-5 py-4 text-sm text-rose-200">
            {catalogError}
            <button type="button" onClick={() => window.location.reload()} className="ml-3 font-bold underline underline-offset-4">
              Reintentar
            </button>
          </div>
        )}

        {loadingProducts ? (
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-3">
                <div className="h-52 rounded-2xl bg-white/[0.06]" />
                <div className="mt-5 h-3 w-1/3 rounded bg-white/[0.07]" />
                <div className="mt-3 h-5 w-2/3 rounded bg-white/[0.07]" />
                <div className="mt-6 h-9 rounded bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="mt-9 grid gap-5 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-md border border-white/[0.1] bg-gray-900/10 transition duration-300 hover:-translate-y-1 hover:border-lime-400/40"
              >
                <div className="relative h-80 overflow-hidden bg-[#121a15]">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-80 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <ProductArtwork product={product} />
                  )}
          
          
                </div>

                <div className="p-8">
                  <div className="mb-2 flex items-center justify-between gap-2">
                            {/* <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-[#080b09]/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white/65 backdrop-blur"> */}
                            
                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-lime-300">
                    {product.category}
                  </span>
                    <span className={`text-[9px] font-bold ${product.stock > 0 ? "text-lime-300" : "text-rose-300"}`}>
                      {product.stock > 0 ? `${product.stock} disponibles` : "Sin stock"}
                    </span>
                    {/* <span className="text-[10px] text-white/30">GTECH</span> */}
                  </div>
                  <h3 className="min-h-12 text-base font-bold leading-6 text-white">{product.name}</h3>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                    <strong className="text-lg font-black tracking-tight text-white">{money(product.price)}</strong>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product)}
                      className="inline-flex items-center gap-2 rounded-xl border border-lime-400/25 px-3 py-2 text-[10px] font-extrabold text-lime-400 transition hover:bg-lime-400 hover:text-[#071009] disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/30"
                    >
                      {product.stock > 0 ? "Agregar" : "Agotado"}
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-9 flex flex-col items-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400/10 text-lime-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-lg font-bold text-white">No encontramos productos</h3>
            <p className="mt-2 text-sm text-white/45">Probá con otra búsqueda o seleccioná una categoría diferente.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("Todos");
              }}
              className="mt-6 rounded-xl bg-lime-400 px-5 py-3 text-xs font-extrabold text-[#071009] transition hover:bg-lime-400"
            >
              Ver todo el catálogo
            </button>
          </div>
        )}
      </section>

      <section id="nosotros" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-lime-400/15 bg-[linear-gradient(110deg,#102117,#0d1510_58%,#101b14)] px-6 py-10 sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-lime-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-44 left-1/3 -z-10 h-80 w-80 rounded-full bg-lime-300/[0.07] blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-lime-400/20 bg-lime-400/10 text-lime-400">
                <Zap className="h-5 w-5" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-lime-400">Elegí, combiná, disfrutá</p>
              <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] text-white sm:text-4xl">
                G
                {/* <br /> */}
                <span className="text-lime-400">TECH</span>
              </h2>
            </div>
            <a
              href="#catalogo"
              className="group inline-flex shrink-0 items-center gap-3 rounded-xl border border-lime-400/40 bg-lime-400 px-6 py-3.5 text-sm font-extrabold text-[#071009] transition hover:-translate-y-0.5 hover:bg-lime-400"
            >
              Ver catálogo <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
          </div>
          <span className="pointer-events-none absolute -bottom-16 right-8 select-none text-[16rem] font-black leading-none text-white/[0.025]">G</span>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] bg-[#060907]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-8 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <BrandMark />
          <span className="text-xs text-white/40">Accesorios que conectan con vos.</span>
          <span className="text-[10px] text-white/30">© {new Date().getFullYear()} GTECH. Todos los derechos reservados.</span>
        </div>
      </footer>

      {notice && (
        <div className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-lime-400/20 bg-[#101a13] px-5 py-3 text-sm font-semibold text-white shadow-2xl">
          <Check className="h-4 w-4 text-lime-400" />
          {notice}
        </div>
      )}

      {cartOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/70 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0a100c] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-lime-400">Tu selección</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-white">Mi carrito <span className="text-white/40">({cartCount})</span></h2>
              </div>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Cerrar carrito" className="rounded-xl p-2 text-white/60 transition hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {cartProducts.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-400/10 text-lime-400">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">Tu carrito está vacío</h3>
                <p className="mt-2 text-sm text-white/45">Sumá productos y aparecerán acá.</p>
                <button type="button" onClick={() => setCartOpen(false)} className="mt-6 rounded-xl bg-lime-400 px-5 py-3 text-xs font-extrabold text-[#071009] hover:bg-lime-400">
                  Explorar productos
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto">
                  {cartProducts.map((line) => {
                    const Icon = getCategoryIcon(line.product.category);
                    return (
                      <div key={line.productId} className="flex gap-4 p-4 border-b border-green/10 last:border-b-0 first:pt-5 ml-1 mr-2">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl text-lime-400">
                          {line.product.image ? (
                            <img src={line.product.image} alt={line.product.name} className="h-full w-full object-contain p-2" />
                          ) : (
                            <Icon className="h-9 w-9 stroke-[1.3]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-md font-bold text-white">{line.product.name}</h3>
                          <p className="mt-1 text-xs text-lime-400">{money(line.product.price)}</p>
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => changeQty(line.productId, -1)}
                              disabled={line.qty <= 1}
                              aria-label="Restar una unidad"
                              className="rounded-lg border border-white/10 p-1.5 text-white/65 hover:text-white disabled:opacity-30"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-bold text-white">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => changeQty(line.productId, 1)}
                              disabled={line.qty >= line.product.stock}
                              aria-label="Sumar una unidad"
                              className="rounded-lg border border-white/10 p-1.5 text-white/65 hover:text-white disabled:opacity-30"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(line.productId)}
                              aria-label={`Quitar ${line.product.name}`}
                              className="ml-1 rounded-lg p-1.5 text-rose-300/70 transition hover:bg-rose-400/10 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <strong className="shrink-0 self-start text-xs text-white mt-1">{money(line.product.price * line.qty)}</strong>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-white/10 bg-[#0d1510] px-6 py-5">
                  <div className="flex items-center justify-between text-sm text-white/55">
                    <span>Subtotal</span>
                    <strong className="text-xl font-black text-white">{money(cartTotal)}</strong>
                  </div>
                  <p className="mt-3 text-[11px] leading-5 text-white/35">El envío y la forma de pago se coordinan por WhatsApp.</p>
                  <button type="button" onClick={checkout} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-4 text-xs font-black text-[#071009] transition hover:bg-lime-400">
                    Consultar pedido por WhatsApp <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {loginOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLoginOpen(false);
          }}
        >
          <section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0d1510] p-7 shadow-2xl sm:p-9">
            <button type="button" onClick={() => setLoginOpen(false)} aria-label="Cerrar" className="absolute right-5 top-5 rounded-xl p-2 text-white/45 transition hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-lime-400/20 bg-lime-400/10 text-lime-400">
              <UserRound className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.23em] text-lime-400">Acceso privado</p>
            <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] text-white">Qué bueno verte <span className="text-lime-400">de nuevo.</span></h2>
            <p className="mt-3 text-sm text-white/45">Ingresá para administrar tu tienda.</p>

            <form onSubmit={login} className="mt-7 space-y-4">
              <label className="block text-xs font-semibold text-white/65">
                Correo electrónico
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="tu@email.com"
                  autoComplete="email"
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-lime-400/60"
                />
              </label>
              <label className="block text-xs font-semibold text-white/65">
                Contraseña
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-lime-400/60"
                />
              </label>
              {loginError && <p className="rounded-xl border border-rose-300/20 bg-rose-300/[0.07] px-4 py-3 text-xs text-rose-200">{loginError}</p>}
              <button type="submit" disabled={loginLoading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-4 text-xs font-black text-[#071009] transition hover:bg-lime-400 disabled:cursor-wait disabled:opacity-60">
                {loginLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                {loginLoading ? "Ingresando..." : "Iniciar sesión"}
                {!loginLoading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
