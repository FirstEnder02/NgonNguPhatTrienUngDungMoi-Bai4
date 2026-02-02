import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { ProductQueryParams } from "@shared/schema";

export function useProducts(params: ProductQueryParams) {
  // Convert params to query string manually or use URLSearchParams because input is complex object
  // api.products.list.path is '/api/products'
  // api.products.list.input is ProductQuerySchema
  
  return useQuery({
    queryKey: [api.products.list.path, params],
    queryFn: async () => {
      // Build query string
      const searchParams = new URLSearchParams();
      if (params.search) searchParams.set("search", params.search);
      if (params.page) searchParams.set("page", params.page.toString());
      if (params.limit) searchParams.set("limit", params.limit.toString());
      if (params.sortBy) searchParams.set("sortBy", params.sortBy);
      if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);

      const url = `${api.products.list.path}?${searchParams.toString()}`;
      
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error("Failed to fetch products");
      }
      
      const data = await res.json();
      return api.products.list.responses[200].parse(data);
    },
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
  });
}
