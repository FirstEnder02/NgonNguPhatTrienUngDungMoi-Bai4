import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Proxy endpoint to fetch from external API and handle filtering/sorting/pagination
  app.get(api.products.list.path, async (req, res) => {
    try {
      const query = api.products.list.input.parse(req.query);
      
      // Fetch all products from external API
      // Note: In a real production app with large datasets, we would prefer 
      // the external API to handle pagination/filtering. 
      // api.escuelajs.co supports limits/offsets, but for full "Java-like" control 
      // over sorting and searching as requested, fetching all and processing 
      // in memory is safer for this demo size (usually < 200 items).
      const response = await axios.get('https://api.escuelajs.co/api/v1/products');
      let products = response.data;

      // 1. Filtering (Search by title)
      if (query.search) {
        const searchLower = query.search.toLowerCase();
        products = products.filter((p: any) => 
          p.title.toLowerCase().includes(searchLower)
        );
      }

      // 2. Sorting
      if (query.sortBy) {
        products.sort((a: any, b: any) => {
          let valA = a[query.sortBy!];
          let valB = b[query.sortBy!];

          // Handle string comparison for titles
          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();

          if (valA < valB) return query.sortOrder === 'asc' ? -1 : 1;
          if (valA > valB) return query.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      // 3. Pagination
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

  return httpServer;
}
