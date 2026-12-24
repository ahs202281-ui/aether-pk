import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Package, ShoppingBag, Coins, Boxes } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [orders, products, vouchers] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.product.findMany({
      include: { category: true, variants: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.voucher.findMany({ orderBy: { code: "asc" } }),
  ]);

  const totalRevenuePkr = orders
    .filter((o) => o.orderStatus !== "CANCELLED")
    .reduce((sum, o) => sum + o.totalPkr, 0);

  const totalStockUnits = products.reduce(
    (sum, p) => sum + p.variants.reduce((vSum, v) => vSum + v.stock, 0),
    0
  );

  return (
    <main className="min-h-screen bg-[#050507] text-[#f5f7ff]">
      <header className="sticky top-0 z-40 glass-panel border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Storefront
            </Link>
            <span className="text-white/20">|</span>
            <h1
              className="font-semibold tracking-wider text-base"
              style={{ fontFamily: "var(--font-space-grotesk)" }}
            >
              AETHER.PK <span className="text-cyan-400">ADMIN</span>
            </h1>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
            Single-Vendor Owner Mode
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-10 px-6 py-10">
        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>COD / Total Pipeline</span>
              <Coins className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold">
              PKR {totalRevenuePkr.toLocaleString("en-PK")}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total Orders</span>
              <ShoppingBag className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold">{orders.length}</p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Stock Units Left</span>
              <Boxes className="h-4 w-4 text-violet-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold">{totalStockUnits}</p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Active Vouchers</span>
              <Package className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {vouchers.filter((v) => v.isActive).length}
            </p>
          </div>
        </section>

        {/* Recent Orders Table */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Orders</h2>
            <span className="text-xs text-zinc-400">Live from PostgreSQL</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-zinc-400">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">City / Area</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4">Total (PKR)</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-400">
                      Abhi tak koi order nahi aaya. Storefront se ek test COD order place karo!
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/3">
                      <td className="py-3 pr-4 font-mono text-xs text-cyan-300">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{order.guestName || "Customer"}</p>
                        <p className="text-xs text-zinc-400">{order.guestPhone}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-zinc-300">
                        {order.shippingCity} — {order.shippingArea}
                      </td>
                      <td className="py-3 pr-4 text-xs text-zinc-300">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} units
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        {order.totalPkr.toLocaleString("en-PK")}
                      </td>
                      <td className="py-3">
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs text-amber-300">
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Live Inventory Table */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Centralized Inventory</h2>
            <span className="text-xs text-zinc-400">{products.length} products</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-zinc-400">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3">Variants & Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.slice(0, 12).map((p) => (
                  <tr key={p.id} className="hover:bg-white/3">
                    <td className="py-3 pr-4 font-medium">{p.title}</td>
                    <td className="py-3 pr-4 text-xs text-zinc-400">{p.category.name}</td>
                    <td className="py-3 pr-4">PKR {p.pricePkr.toLocaleString("en-PK")}</td>
                    <td className="py-3 text-xs text-zinc-300">
                      {p.variants.map((v) => `${v.name} (${v.stock})`).join(" • ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}