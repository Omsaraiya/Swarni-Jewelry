import { PrismaClient } from "@prisma/client";
import seed from "../apps/api/src/data/products.json" with { type: "json" };

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: "svarni" },
    update: {},
    create: { slug: "svarni", name: "Svarni", currency: "INR" },
  });

  for (const item of seed.items) {
    const category = await prisma.category.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: item.category } },
      update: {},
      create: { tenantId: tenant.id, slug: item.category, name: item.category },
    });
    const slug = item.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
    await prisma.product.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug } },
      update: {},
      create: {
        tenantId: tenant.id,
        categoryId: category.id,
        slug,
        name: item.title,
        description: item.description,
        priceMinor: item.price * 100,
        status: "active",
        media: item.image
          ? { create: { storagePath: item.image, altText: item.title, kind: "image" } }
          : undefined,
      },
    });
  }
}

main()
  .finally(() => prisma.$disconnect());
