"use server";

import { createOrderTransaction } from "@/services/checkout.service";

export async function submitGuestOrder(payload: {
  idempotencyKey: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  shippingCity: string;
  shippingArea: string;
  shippingAddress: string;
  paymentMethod: "COD";
  voucherCode?: string;
  items: Array<{ variantId: string; quantity: number }>;
}) {
  try {
    const order = await createOrderTransaction(payload);
    return {
      ok: true as const,
      orderNumber: order.orderNumber,
      trackingToken: order.trackingToken,
      totalPkr: order.totalPkr,
    };
  } catch (err) {
    return {
      ok: false as const,
      error:
        err instanceof Error ? err.message : "Order place nahi ho saka.",
    };
  }
}