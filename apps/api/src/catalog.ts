import type { Product } from "@svarni/shared";
import seed from "./data/products.json" with { type: "json" };

type SeedProduct = {
  title: string;
  price: number;
  category: string;
  description: string;
  image?: string;
  badge?: string;
};

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const products: Product[] = (seed.items as SeedProduct[]).map((item, index) => ({
  id: `legacy-${index + 1}`,
  name: item.title.trim(),
  slug: slugify(item.title),
  category: item.category,
  description: item.description,
  priceMinor: item.price * 100,
  currency: "INR",
  imageUrl: item.image?.startsWith("/") ? item.image : `/${item.image ?? "images/logo.png"}`,
  badge: item.badge ?? null,
  inStock: !["out of stock", "coming soon", "not available"].includes(
    item.badge?.toLowerCase().trim() ?? "",
  ),
}));
