import Link from "next/link";
import { Sparkles, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import HeroSceneWrapper from "@/components/3d/HeroSceneWrapper";
import CartButton from "@/components/store/CartButton";
import CartDrawer from "@/components/store/CartDrawer";
import QuickAddButton from "@/components/store/QuickAddButton";

const CATEGORY_IMAGES: Record<string, string> = {
  electronics:
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
  "audio-wearables":
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  "home-lighting":
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
  accessories:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
};

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { category: true, variants: true },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#050507] text-[#f5f7ff]">
      {/* Sticky Frosted Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="font-semibold tracking-[0.2em] text-lg"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            AETHER<span className="text-cyan-400">.PK</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-300">
            <a href="#categories" className="hover:text-white transition">
              Categories
            </a>
            <a href="#catalog" className="hover:text-white transition">
              Featured
            </a>
            <Link href="/admin" className="hover:text-cyan-400 transition">
              Admin
            </Link>
          </nav>
          <CartButton />
        </div>
      </header>

      {/* Live 3D Hero Section */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden">
        <HeroSceneWrapper />
        <div className="relative z-10 mx-auto max-w-7xl px-6 py-24">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-xs uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Single-Vendor Official Store • Pakistan
            </span>
            <h1
              className="text-5xl font-bold leading-tight tracking-tight md:text-7xl"
              style={{ fontFamily: "var(--font-space-grotesk)" }}
            >
              Spatial Shopping,{" "}
              <span className="bg-linear-to-r from-blue-400 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
                Delivered Nationwide.
              </span>
            </h1>
            <p className="text-base text-zinc-300 md:text-lg">
              One centralized catalog, verified stock, PKR pricing, and Cash on
              Delivery across Karachi, Lahore, Islamabad, and beyond.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-medium text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition"
              >
                Shop Now
              </a>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-medium text-white hover:bg-white/10 transition"
              >
                Explore Collection
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-y border-white/10 bg-white/2">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 sm:grid-cols-3 text-sm text-zinc-300">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-cyan-400" />
            <span>Free Shipping on orders over PKR 15,000</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-violet-400" />
            <span>100% Direct Owner Stock • No Third-Party Vendors</span>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <span>
              Use code <strong className="text-white">AETHER10</strong> for 10% off
            </span>
          </div>
        </div>
      </section>

      {/* Category Rail */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-16">
        <h2
          className="mb-8 text-2xl font-semibold md:text-3xl"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Shop by Category
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="glass-panel rounded-2xl p-6 hover:border-cyan-400/40 transition"
            >
              <p className="text-lg font-medium">{cat.name}</p>
              <p className="mt-1 text-xs text-zinc-400 uppercase tracking-wider">
                /{cat.slug}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Products Grid */}
      <section id="catalog" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2
              className="text-2xl font-semibold md:text-3xl"
              style={{ fontFamily: "var(--font-space-grotesk)" }}
            >
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Live inventory fetched directly from PostgreSQL
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const totalStock = product.variants.reduce(
              (sum, v) => sum + v.stock,
              0
            );
            const discountPct = product.comparePkr
              ? Math.round(
                  ((product.comparePkr - product.pricePkr) /
                    product.comparePkr) *
                    100
                )
              : 0;
            const firstVariant = product.variants[0];
            const imgSrc =
              CATEGORY_IMAGES[product.category.slug] ??
              "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80";

            return (
              <article
                key={product.id}
                className="group glass-panel flex flex-col rounded-2xl p-5 hover:border-blue-400/40 transition"
              >
                <div className="relative mb-4 h-44 overflow-hidden rounded-xl border border-white/10 bg-[#0d1017]">
                  <img
                    src={imgSrc}
                    alt={product.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {discountPct > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-violet-600/90 px-2.5 py-0.5 text-xs font-medium text-white">
                      -{discountPct}%
                    </span>
                  )}
                </div>

                <h3 className="text-base font-medium leading-snug group-hover:text-cyan-300 transition">
                  {product.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                  {product.description}
                </p>

                <div className="mt-auto pt-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-semibold text-white">
                      PKR {product.pricePkr.toLocaleString("en-PK")}
                    </span>
                    {product.comparePkr && (
                      <span className="text-xs text-zinc-500 line-through">
                        PKR {product.comparePkr.toLocaleString("en-PK")}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                    <span>
                      {totalStock > 0 ? `${totalStock} in stock` : "Out of stock"}
                    </span>
                    {firstVariant && (
                      <QuickAddButton
                        variantId={firstVariant.id}
                        productId={product.id}
                        title={product.title}
                        variantName={firstVariant.name}
                        pricePkr={firstVariant.pricePkr ?? product.pricePkr}
                        stock={firstVariant.stock}
                      />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CartDrawer />
    </main>
  );
}