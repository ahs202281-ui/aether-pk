"use client";

import { useCartStore } from "@/store/cart";

export default function QuickAddButton(props: {
  variantId: string;
  productId: string;
  title: string;
  variantName: string;
  pricePkr: number;
  stock: number;
}) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <button
      type="button"
      disabled={props.stock <= 0}
      onClick={() => addItem(props)}
      className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 disabled:opacity-40 transition"
    >
      {props.stock > 0 ? "Quick Add" : "Sold Out"}
    </button>
  );
}