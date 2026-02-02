import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

/**
 * Converts a Vietnamese string to a slug.
 * Example: "Điện thoại Samsung" -> "dien-thoai-samsung"
 */
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "")
    .replace(/(\s+)/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.products.list.path, async (req, res) => {
    try {
      // Validate query params with refinement (minPrice/maxPrice)
      const parseResult = api.products.list.input.safeParse(req.query);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: parseResult.error.errors[0].message,
          field: parseResult.error.errors[0].path.join('.')
        });
      }
      const query = parseResult.data;
      
      const response = await axios.get('https://api.escuelajs.co/api/v1/products');
      let products = response.data.map((p: any) => ({
        ...p,
        slug: toSlug(p.title)
      }));

      // 1. Filtering by search (title)
      if (query.search) {
        const searchLower = query.search.toLowerCase();
        products = products.filter((p: any) => 
          p.title.toLowerCase().includes(searchLower)
        );
      }

      // 2. Filtering by slug (exact match)
      if (query.slug) {
        products = products.filter((p: any) => p.slug === query.slug);
      }

      // 3. Price filtering
      if (query.minPrice !== undefined) {
        products = products.filter((p: any) => p.price >= query.minPrice!);
      }
      if (query.maxPrice !== undefined) {
        products = products.filter((p: any) => p.price <= query.maxPrice!);
      }

      // 4. Sorting
      if (query.sortBy) {
        products.sort((a: any, b: any) => {
          let valA = a[query.sortBy!];
          let valB = b[query.sortBy!];

          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();

          if (valA < valB) return query.sortOrder === 'asc' ? -1 : 1;
          if (valA > valB) return query.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      // 5. Pagination
      const total = products.length;
      const totalPages = Math.ceil(total / query.limit);
      const start = (query.page - 1) * query.limit;
      const end = start + query.limit;
      const paginatedProducts = products.slice(start, end);

      res.json({
        data: paginatedProducts,
        total,
        page: query.page,
        limit: query.limit,
        totalPages
      });

    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post(api.products.create.path, async (req, res) => {
    try {
      const input = api.products.create.input.parse(req.body);
      
      // Simulate creating a product and returning it with a slug
      const newProduct = {
        id: Math.floor(Math.random() * 10000),
        ...input,
        slug: toSlug(input.title),
        images: ["https://placehold.co/600x400"],
        category: { id: 1, name: "New Category", image: "https://placehold.co/100" }
      };
      
      res.status(201).json(newProduct);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: error.errors[0].message,
          field: error.errors[0].path.join('.')
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
