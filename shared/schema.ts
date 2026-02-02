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
  slug: z.string().optional(), // Added slug for query support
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
  slug: z.string().optional(), // Added slug query param
  page: z.coerce.number().int().positive().default(1).catch(1), // Handle invalid page
  limit: z.coerce.number().int().positive().default(10).catch(10), // Handle invalid limit
  sortBy: z.enum(["price", "title"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
}).refine((data) => {
  if (data.minPrice !== undefined && data.maxPrice !== undefined) {
    return data.maxPrice >= data.minPrice;
  }
  return true;
}, {
  message: "maxPrice must be greater than or equal to minPrice",
  path: ["maxPrice"]
});

export type ProductQueryParams = z.infer<typeof ProductQuerySchema>;

export const insertProductSchema = createInsertSchema(pgTable("products_stub", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  price: integer("price").notNull(),
  description: text("description").notNull(),
})).omit({ id: true }).extend({
  title: z.string().min(1, "Title is required"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  description: z.string().min(1, "Description is required"),
});

export type InsertProduct = z.infer<typeof insertProductSchema>;

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
