export const PAKISTAN_SHIPPING_ZONES: Record<string, { feePkr: number; days: string }> = {
  Karachi: { feePkr: 200, days: "1-2 working days" },
  Lahore: { feePkr: 250, days: "2-3 working days" },
  Islamabad: { feePkr: 250, days: "2-3 working days" },
  Rawalpindi: { feePkr: 250, days: "2-3 working days" },
  Faisalabad: { feePkr: 300, days: "3-4 working days" },
};

export function getShippingQuote(city: string, subtotalPkr: number) {
  if (subtotalPkr >= 15000) {
    return { feePkr: 0, estimate: "1-3 working days (Free Shipping)" };
  }
  const zone = PAKISTAN_SHIPPING_ZONES[city] ?? { feePkr: 350, days: "3-5 working days" };
  return { feePkr: zone.feePkr, estimate: zone.days };
}