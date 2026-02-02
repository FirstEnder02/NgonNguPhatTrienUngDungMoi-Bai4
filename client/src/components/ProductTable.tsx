import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Product } from "@shared/schema";
import { ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";

interface ProductTableProps {
  products: Product[];
  sortBy?: "title" | "price";
  sortOrder: "asc" | "desc";
  onSort: (column: "title" | "price") => void;
}

export function ProductTable({ products, sortBy, sortOrder, onSort }: ProductTableProps) {
  const getSortIcon = (column: "title" | "price") => {
    if (sortBy !== column) return <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />;
    return sortOrder === "asc" ? (
      <ChevronUp className="ml-2 h-4 w-4 text-primary" />
    ) : (
      <ChevronDown className="ml-2 h-4 w-4 text-primary" />
    );
  };

  return (
    <div className="rounded-xl border border-border/50 shadow-lg shadow-black/5 overflow-hidden bg-white">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[120px] py-4 text-sm font-semibold">Image</TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50 transition-colors py-4 font-semibold text-foreground"
              onClick={() => onSort("title")}
            >
              <div className="flex items-center">
                Title
                {getSortIcon("title")}
              </div>
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-muted/50 transition-colors py-4 font-semibold text-foreground w-[150px]"
              onClick={() => onSort("price")}
            >
              <div className="flex items-center">
                Price
                {getSortIcon("price")}
              </div>
            </TableHead>
            <TableHead className="py-4 font-semibold text-foreground">Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                No products found.
              </TableCell>
            </TableRow>
          ) : (
            products.map((product, index) => (
              <TableRow 
                key={product.id}
                className={index % 2 === 0 ? "bg-white hover:bg-blue-50/50" : "bg-slate-50/80 hover:bg-blue-50/50"}
              >
                <TableCell className="py-4 align-top">
                  <div className="relative w-24 aspect-[4/3] rounded-lg overflow-hidden border border-border shadow-sm">
                    {product.images[0] ? (
                      <img 
                        src={product.images[0].replace(/["\[\]]/g, '')} // Clean up potential bad URL formatting from API
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.src = "https://placehold.co/100x100?text=No+Image";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-xs text-muted-foreground">
                        No image
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium text-foreground py-4 align-top text-base">
                  {product.title}
                </TableCell>
                <TableCell className="font-bold text-primary py-4 align-top text-base">
                  ${product.price.toFixed(2)}
                </TableCell>
                <TableCell className="text-muted-foreground py-4 align-top leading-relaxed max-w-md">
                  <p className="line-clamp-3 text-sm">
                    {product.description}
                  </p>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
