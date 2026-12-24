import { prisma } from "@/lib/prisma";
import { getShippingQuote } from "@/lib/shipping";
import { checkoutSchema } from "@/lib/validations/checkout";
import crypto from "crypto";

export async function createOrderTransaction(input: unknown, userId?: string) {
  const data = checkoutSchema.parse(input);

  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
  });
  if (existing) return existing;

  return prisma.$transaction(async (tx) => {
    let subtotalPkr = 0;
    const orderLines: Array<{
      productId: string;
      variantSku: string;
      titleSnapshot: string;
      unitPricePkr: number;
      quantity: number;
    }> = [];

    for (const item of data.items) {
      const updated = await tx.productVariant.updateMany({
        where: { id: item.variantId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (updated.count === 0) {
        throw new Error(`Insufficient stock for variant ${item.variantId}`);
      }

      const variant = await tx.productVariant.findUniqueOrThrow({
        where: { id: item.variantId },
        include: { product: true },
      });

      const unitPricePkr = variant.pricePkr ?? variant.product.pricePkr;
      subtotalPkr += unitPricePkr * item.quantity;

      await tx.inventoryMovement.create({
        data: {
          variantId: variant.id,
          delta: -item.quantity,
          reason: `ORDER_${data.idempotencyKey}`,
        },
      });

      orderLines.push({
        productId: variant.productId,
        variantSku: variant.sku,
        titleSnapshot: `${variant.product.title} - ${variant.name}`,
        unitPricePkr,
        quantity: item.quantity,
      });
    }

    let discountPkr = 0;
    if (data.voucherCode) {
      const voucher = await tx.voucher.findUnique({
        where: { code: data.voucherCode },
      });
      if (
        voucher &&
        voucher.isActive &&
        subtotalPkr >= voucher.minOrderPkr &&
        (!voucher.expiresAt || voucher.expiresAt > new Date())
      ) {
        discountPkr = voucher.discountPkr
          ? Math.min(voucher.discountPkr, subtotalPkr)
          : Math.round((subtotalPkr * (voucher.discountPct ?? 0)) / 100);
      }
    }

    const shipping = getShippingQuote(data.shippingCity, subtotalPkr);
    const totalPkr = Math.max(0, subtotalPkr - discountPkr + shipping.feePkr);

    return tx.order.create({
      data: {
        orderNumber: `PK-${Date.now().toString().slice(-6)}-${crypto.randomInt(10, 99)}`,
        idempotencyKey: data.idempotencyKey,
        trackingToken: crypto.randomBytes(16).toString("hex"),
        userId,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        shippingCity: data.shippingCity,
        shippingArea: data.shippingArea,
        shippingAddress: data.shippingAddress,
        subtotalPkr,
        shippingPkr: shipping.feePkr,
        discountPkr,
        totalPkr,
        paymentMethod: data.paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        items: { create: orderLines },
      },
      include: { items: true },
    });
  });
}