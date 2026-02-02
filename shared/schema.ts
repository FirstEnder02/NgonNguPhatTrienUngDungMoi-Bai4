import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We're fetching from an external API, but we'll define the shape here for type safety
export const ProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  description: z.string(),
  images: z.array(z.string()),
  category: z.object({
    id: z.number(),
    name: z.string(),
    image: z.string(),
  }).optional(),
});

export type Product = z.infer<typeof ProductSchema>;

// Query parameters for the list endpoint
export const ProductQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(10),
  sortBy: z.enum(["price", "title"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export type ProductQueryParams = z.infer<typeof ProductQuerySchema>;

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
