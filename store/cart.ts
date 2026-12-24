"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  variantId: string;
  productId: string;
  title: string;
  variantName: string;
  pricePkr: number;
  stock: number;
  quantity: number;
}

interface CartState {
  items: CartLine[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartLine, "quantity">) => void;
  removeItem: (variantId: string) => void;
  updateQty: (variantId: string, qty: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      addItem: (incoming) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variantId === incoming.variantId
          );
          if (existing) {
            return {
              isOpen: true,
              items: state.items.map((i) =>
                i.variantId === incoming.variantId
                  ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) }
                  : i
              ),
            };
          }
          return {
            isOpen: true,
            items: [...state.items, { ...incoming, quantity: 1 }],
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQty: (variantId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) =>
                  i.variantId === variantId
                    ? { ...i, quantity: Math.min(i.stock, qty) }
                    : i
                ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    { name: "aether-pk-cart" }
  )
);