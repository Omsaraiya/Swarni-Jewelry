import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  category: z.string(),
  description: z.string(),
  priceMinor: z.number().int().nonnegative(),
  currency: z.literal("INR"),
  imageUrl: z.string().url().or(z.string().startsWith("/")),
  badge: z.string().nullable(),
  inStock: z.boolean(),
});

export const leadSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.email().optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional(),
  productIds: z.array(z.string()).max(50).default([]),
});

export type Product = z.infer<typeof productSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
