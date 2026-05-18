import { useState, useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { useInventory, useProducts, useCategories, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Search, AlertTriangle, Loader2 } from "lucide-react";

export default function AdminInventoryPage() {
  const { data: inventory = [], isLoading } = useInventory();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: rdcs = [] } = useRdcs();

  const [search, setSearch] = useState("");
  const [rdcFilter, setRdcFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const rows = useMemo(() => {
    return inventory
      .map((inv) => {
        const product = products.find((p) => p.id === inv.productId);
        if (!product) return null;
        const category = categories.find((c) => c.id === product.categoryId);
        const rdc = rdcs.find((r) => r.id === inv.rdcId);
        return { inv, product, category, rdc };
      })
      .filter((r): r is NonNullable<typeof r> => {
        if (!r) return false;
        if (rdcFilter !== "all" && r.inv.rdcId !== rdcFilter) return false;
        if (categoryFilter !== "all" && r.product.categoryId !== categoryFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return r.product.name.toLowerCase().includes(q) || r.product.sku.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => a.inv.quantityAvailable - b.inv.quantityAvailable);
  }, [inventory, products, categories, rdcs, search, rdcFilter, categoryFilter]);

  const lowStockCount = inventory.filter((i) => i.quantityAvailable <= i.reorderLevel).length;
  const totalItems = inventory.reduce((s, i) => s + i.quantityAvailable, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Inventory"
        description={`${totalItems.toLocaleString()} total units across ${rdcs.length} RDCs. ${lowStockCount} low-stock entries.`}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search product…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={rdcFilter} onValueChange={setRdcFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All RDCs" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RDCs</SelectItem>
            {rdcs.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All Categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>RDC</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Reorder</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ inv, product, category, rdc }) => {
                const isLow = inv.quantityAvailable <= inv.reorderLevel;
                return (
                  <TableRow key={inv.id} className={isLow ? "bg-destructive/5" : ""}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <img src={product.imageUrl} alt={product.name} className="h-7 w-7 rounded object-cover" />
                        <span className="text-sm font-medium">{product.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{product.sku}</TableCell>
                    <TableCell className="text-sm">{rdc?.name}</TableCell>
                    <TableCell className="text-sm">{category?.name}</TableCell>
                    <TableCell className="text-right font-semibold">{inv.quantityAvailable}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{inv.reorderLevel}</TableCell>
                    <TableCell>
                      {isLow ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" /> Low
                        </Badge>
                      ) : (
                        <Badge variant="secondary">OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No items match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
