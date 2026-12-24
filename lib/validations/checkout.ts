import { z } from "zod";

export const checkoutSchema = z.object({
  idempotencyKey: z.string().min(12),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z
    .string()
    .regex(/^(\+92|0)?3[0-9]{9}$/, "Valid Pakistani mobile number required"),
  shippingCity: z.string().min(2),
  shippingArea: z.string().min(2),
  shippingAddress: z.string().min(6),
  paymentMethod: z.enum(["COD", "STRIPE", "JAZZCASH", "EASYPAISA"]),
  voucherCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});