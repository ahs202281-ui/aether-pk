import { PrismaClient, Role } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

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

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@aether-pk.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@12345";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Store Admin",
      role: Role.ADMIN,
      passwordHash: hashPassword(adminPassword),
    },
  });

  const categories = [
    { name: "Electronics", slug: "electronics" },
    { name: "Audio & Wearables", slug: "audio-wearables" },
    { name: "Home & Lighting", slug: "home-lighting" },
    { name: "Accessories", slug: "accessories" },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
    categoryMap.set(cat.slug, row.id);
  }

  for (let i = 1; i <= 25; i++) {
    const catSlug = categories[i % categories.length].slug;
    const categoryId = categoryMap.get(catSlug)!;
    const imageUrl =
      CATEGORY_IMAGES[catSlug] ??
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80";
    const slug = `aether-item-${i}`;
    const sku = `AETH-SKU-${String(i).padStart(3, "0")}`;
    const pricePkr = 2499 + i * 750;

    await prisma.product.upsert({
      where: { slug },
      update: { imageUrl },
      create: {
        title: `Aether Studio Product ${i}`,
        slug,
        description: `Single-vendor catalog item #${i} built for PKR storefront, COD, and inventory tracking.`,
        imageUrl,
        sku,
        pricePkr,
        comparePkr: Math.round(pricePkr * 1.2),
        categoryId,
        variants: {
          create: [
            { name: "Obsidian / Standard", sku: `${sku}-OBS`, stock: 15 + (i % 10) },
            { name: "Frost / Pro", sku: `${sku}-FRS`, pricePkr: pricePkr + 500, stock: 8 + (i % 6) },
          ],
        },
      },
    });
  }

  await prisma.voucher.upsert({
    where: { code: "AETHER10" },
    update: {},
    create: {
      code: "AETHER10",
      discountPct: 10,
      minOrderPkr: 5000,
      isActive: true,
    },
  });

  console.log("Seeded admin, 4 categories, 25 products with variants, and voucher AETHER10.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });