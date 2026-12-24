"use client";

import { useState } from "react";
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2 } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { submitGuestOrder } from "@/app/actions/checkout";

const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad"];

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, clearCart } =
    useCartStore();
  const [step, setStep] = useState<"cart" | "checkout" | "done">("cart");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [orderInfo, setOrderInfo] = useState<{
    orderNumber: string;
    totalPkr: number;
  } | null>(null);

  const [form, setForm] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    shippingCity: "Karachi",
    shippingArea: "",
    shippingAddress: "",
  });

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.quantity, 0);
  const shippingFee =
    subtotal >= 15000 ? 0 : form.shippingCity === "Karachi" ? 200 : 250;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await submitGuestOrder({
      idempotencyKey: `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...form,
      paymentMethod: "COD",
      voucherCode: voucherCode.trim() || undefined,
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
    });

    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    setOrderInfo({ orderNumber: res.orderNumber, totalPkr: res.totalPkr });
    clearCart();
    setStep("done");
  }

  return (
    <div className="fixed inset-0 z-100 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b0d12] p-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 font-medium">
            <ShoppingBag className="h-5 w-5 text-cyan-400" />
            <span>
              {step === "cart" && `Your Cart (${items.length})`}
              {step === "checkout" && "Cash on Delivery Checkout"}
              {step === "done" && "Order Confirmed"}
            </span>
          </div>
          <button
            onClick={() => {
              setStep("cart");
              closeCart();
            }}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === "cart" && (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto py-5">
              {items.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-400">
                  Cart khali hai. Products add karo!
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/3 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-zinc-400">{item.variantName}</p>
                      <p className="mt-1 text-sm font-semibold text-cyan-300">
                        PKR {item.pricePkr.toLocaleString("en-PK")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.variantId, item.quantity - 1)}
                        className="rounded-md bg-white/10 p-1 hover:bg-white/20"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.variantId, item.quantity + 1)}
                        className="rounded-md bg-white/10 p-1 hover:bg-white/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        className="ml-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="flex justify-between text-sm text-zinc-300">
                  <span>Subtotal</span>
                  <span>PKR {subtotal.toLocaleString("en-PK")}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-300">
                  <span>Estimated Shipping</span>
                  <span>{shippingFee === 0 ? "FREE" : `PKR ${shippingFee}`}</span>
                </div>
                <button
                  onClick={() => setStep("checkout")}
                  className="w-full rounded-xl bg-blue-600 py-3 text-sm font-medium hover:bg-blue-500 transition"
                >
                  Proceed to COD Checkout
                </button>
              </div>
            )}
          </>
        )}

        {step === "checkout" && (
          <form onSubmit={handleCheckout} className="flex flex-1 flex-col gap-3 overflow-y-auto py-5">
            <input
              required
              placeholder="Full Name"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.guestName}
              onChange={(e) => setForm({ ...form, guestName: e.target.value })}
            />
            <input
              required
              type="email"
              placeholder="Email Address"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.guestEmail}
              onChange={(e) => setForm({ ...form, guestEmail: e.target.value })}
            />
            <input
              required
              placeholder="Phone (03XXXXXXXXX)"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.guestPhone}
              onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
            />
            <select
              className="rounded-lg border border-white/15 bg-[#12151e] px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.shippingCity}
              onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              required
              placeholder="Area (e.g. North Karachi, Gulshan)"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.shippingArea}
              onChange={(e) => setForm({ ...form, shippingArea: e.target.value })}
            />
            <textarea
              required
              rows={2}
              placeholder="Complete Street / House Address"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={form.shippingAddress}
              onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
            />
            <input
              placeholder="Voucher Code (try AETHER10)"
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="mt-auto space-y-2 pt-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
              >
                {loading ? "Placing Order..." : "Confirm COD Order"}
              </button>
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="w-full rounded-xl border border-white/15 py-2.5 text-xs text-zinc-300 hover:bg-white/5"
              >
                Back to Cart
              </button>
            </div>
          </form>
        )}

        {step === "done" && orderInfo && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <CheckCircle2 className="h-14 w-14 text-emerald-400" />
            <h3 className="text-xl font-semibold">Order Placed!</h3>
            <p className="text-sm text-zinc-300">
              Order #<strong className="text-white">{orderInfo.orderNumber}</strong>
            </p>
            <p className="text-sm text-cyan-300">
              Total Payable (COD): PKR {orderInfo.totalPkr.toLocaleString("en-PK")}
            </p>
            <button
              onClick={() => {
                setStep("cart");
                closeCart();
              }}
              className="mt-4 rounded-xl bg-white/10 px-6 py-2.5 text-sm hover:bg-white/20"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}