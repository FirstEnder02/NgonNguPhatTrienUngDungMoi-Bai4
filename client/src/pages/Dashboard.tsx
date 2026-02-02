import { useState, useEffect } from "react";
import { useProducts } from "@/hooks/use-products";
import { ProductTable } from "@/components/ProductTable";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Loader2, 
  LayoutGrid,
  Filter
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce"; // We'll implement this simple hook inline or separate file, but for now I'll include logic

export default function Dashboard() {
  // State
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState<"title" | "price" | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  
  // Debounce search input to avoid spamming API
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Query
  const { data, isLoading, isError, isPlaceholderData } = useProducts({
    search: debouncedSearch,
    page,
    limit,
    sortBy,
    sortOrder,
  });

  // Handlers
  const handleSort = (column: "title" | "price") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const handleNextPage = () => {
    if (!isPlaceholderData && data && page < data.totalPages) {
      setPage((old) => old + 1);
    }
  };

  const handlePrevPage = () => {
    setPage((old) => Math.max(old - 1, 1));
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8 lg:p-12 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground bg-clip-text bg-gradient-to-r from-foreground to-foreground/70">
              Products
            </h1>
            <p className="text-muted-foreground text-lg">
              Manage your catalog efficiently.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <LayoutGrid size={20} />
            </div>
            <div className="text-sm font-medium text-muted-foreground">
              Total items: <span className="text-foreground font-bold">{data?.total ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="bg-card rounded-2xl p-4 shadow-sm border border-border/50 flex flex-col lg:flex-row gap-4 justify-between items-center">
          
          <div className="relative w-full lg:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 rounded-xl border-border bg-background focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-medium text-muted-foreground whitespace-nowrap hidden sm:inline-block">
                Rows per page:
              </span>
              <Select 
                value={limit.toString()} 
                onValueChange={(val) => {
                  setLimit(Number(val));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-12 w-full sm:w-[100px] rounded-xl border-border bg-background focus:ring-primary/20">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 rows</SelectItem>
                  <SelectItem value="10">10 rows</SelectItem>
                  <SelectItem value="20">20 rows</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl hidden lg:flex">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table Section */}
        <div className="relative min-h-[400px]">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-10 rounded-xl">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm font-medium text-muted-foreground">Loading products...</p>
              </div>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-8 bg-destructive/5 rounded-xl border border-destructive/20 text-destructive">
              <p className="font-semibold text-lg mb-2">Failed to load products</p>
              <p className="text-sm opacity-80">Please check your connection and try again.</p>
              <Button 
                variant="outline" 
                className="mt-4 border-destructive/30 hover:bg-destructive/10"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <ProductTable
              products={data?.data ?? []}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          )}
        </div>

        {/* Pagination Section */}
        {data && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border/50">
            <p className="text-sm text-muted-foreground">
              Showing page <span className="font-bold text-foreground">{page}</span> of <span className="font-bold text-foreground">{data.totalPages}</span>
            </p>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevPage}
                disabled={page === 1 || isLoading}
                className="h-10 px-4 rounded-lg font-medium hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              
              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) => {
                  // Logic to show relevant page numbers around current page could go here
                  // Simplified for now to just show first 5 or logic could be improved
                  let p = i + 1;
                  if (data.totalPages > 5 && page > 3) {
                     p = page - 2 + i;
                     if (p > data.totalPages) p = p - data.totalPages + 5; // simplified correction
                  }
                  
                  // Simple logic: just show current page button if list is long, or just Prev/Next
                  // Actually, let's just render the current page active state
                  return null;
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={page >= data.totalPages || isLoading}
                className="h-10 px-4 rounded-lg font-medium hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
