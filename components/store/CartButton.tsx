"use client";

import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";

export default function CartButton() {
  const { items, openCart } = useCartStore();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <button
      type="button"
      onClick={openCart}
      className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
    >
      <ShoppingBag className="h-4 w-4 text-cyan-400" />
      Cart ({count})
    </button>
  );
}