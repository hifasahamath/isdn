import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { formatLKR } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProducts, useCategories, useActivePromotions, useInventory, getDiscountedPrice } from "@/hooks/useSupabaseData";
import { useCartStore } from "@/store/cartStore";
import { toast } from "@/hooks/use-toast";
import { Search, ShoppingCart, Grid3X3, List, Tag, Package, Loader2 } from "lucide-react";
import type { Product } from "@/types";

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const { data: products = [], isLoading: loadingProducts } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: promotions = [] } = useActivePromotions();
  const { data: inventory = [] } = useInventory();

  const stockMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const inv of inventory) {
      map[inv.productId] = (map[inv.productId] || 0) + inv.quantityAvailable;
    }
    return map;
  }, [inventory]);

  const filtered = useMemo(() => {
    let items = products.filter((p) => p.isActive);
    if (categoryFilter !== "all") {
      items = items.filter((p) => p.categoryId === categoryFilter);
    }
    if (search) {
      const term = search.toLowerCase();
      items = items.filter(
        (p) => p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
      );
    }
    return items;
  }, [products, search, categoryFilter]);

  const handleAddToCart = (product: Product) => {
    const totalStock = stockMap[product.id] ?? 0;
    const inCart = cartItems.find((i) => i.productId === product.id)?.quantity ?? 0;
    const remaining = totalStock - inCart;

    if (remaining <= 0) {
      toast({ title: "Out of stock", description: `${product.name} has no available stock.`, variant: "destructive" });
      return;
    }

    const pricing = getDiscountedPrice(product, promotions);
    addItem({
      productId: product.id,
      productName: product.name,
      unitPrice: pricing.discounted ?? pricing.original,
      quantity: 1,
      imageUrl: product.imageUrl,
    });
    toast({ title: "Added to cart", description: `${product.name} added to your cart.` });
  };

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Product Catalog" description={`${filtered.length} products available`} />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products, brands, SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1">
          <Button variant={view === "grid" ? "default" : "outline"} size="icon" onClick={() => setView("grid")}>
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button variant={view === "list" ? "default" : "outline"} size="icon" onClick={() => setView("list")}>
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Product Grid/List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg font-medium">No products found</p>
          <p className="text-sm mt-1">Try adjusting your search or filter criteria.</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => {
            const pricing = getDiscountedPrice(product, promotions);
            const totalStock = stockMap[product.id] ?? 0;
            const inCart = cartItems.find((i) => i.productId === product.id)?.quantity ?? 0;
            const canAdd = totalStock - inCart > 0;
            return (
              <Card key={product.id} className="overflow-hidden group hover:shadow-md transition-default">
                <Link to={`/customer/catalog/${product.id}`}>
                  <div className="aspect-square bg-muted overflow-hidden relative">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-default"
                      loading="lazy"
                    />
                    {pricing.promotion && (
                      <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground">
                        <Tag className="h-3 w-3 mr-1" />
                        {pricing.promotion.discountType === "percentage"
                          ? `${pricing.promotion.discountValue}% OFF`
                          : `${formatLKR(pricing.promotion.discountValue)} OFF`}
                      </Badge>
                    )}
                  </div>
                </Link>
                <CardContent className="p-4 space-y-2">
                  <Link to={`/customer/catalog/${product.id}`} className="hover:underline">
                    <h3 className="font-semibold text-sm leading-tight line-clamp-2">{product.name}</h3>
                  </Link>
                  <p className="text-xs text-muted-foreground">{product.brand}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Package className="h-3 w-3" />
                    <span>{totalStock > 0 ? `${totalStock} in stock` : "Out of stock"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {pricing.discounted !== null ? (
                      <>
                        <span className="font-bold text-primary">{formatLKR(pricing.discounted)}</span>
                        <span className="text-xs text-muted-foreground line-through">{formatLKR(pricing.original)}</span>
                      </>
                    ) : (
                      <span className="font-bold">{formatLKR(pricing.original)}</span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="w-full mt-2"
                    disabled={!canAdd}
                    onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                  >
                    <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                    {totalStock === 0 ? "Out of Stock" : "Add to Cart"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((product) => {
            const pricing = getDiscountedPrice(product, promotions);
            const totalStock = stockMap[product.id] ?? 0;
            const inCart = cartItems.find((i) => i.productId === product.id)?.quantity ?? 0;
            const canAdd = totalStock - inCart > 0;
            return (
              <Card key={product.id} className="hover:shadow-sm transition-default">
                <CardContent className="p-4 flex gap-4 items-center">
                  <Link to={`/customer/catalog/${product.id}`}>
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-16 w-16 rounded-md object-cover shrink-0"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/customer/catalog/${product.id}`} className="hover:underline">
                      <h3 className="font-semibold text-sm">{product.name}</h3>
                    </Link>
                    <p className="text-xs text-muted-foreground">{product.brand} · {product.sku} · {totalStock > 0 ? `${totalStock} in stock` : "Out of stock"}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {pricing.promotion && (
                      <Badge variant="destructive" className="text-xs">
                        {pricing.promotion.discountType === "percentage"
                          ? `${pricing.promotion.discountValue}% OFF`
                          : `${formatLKR(pricing.promotion.discountValue)} OFF`}
                      </Badge>
                    )}
                    <div className="text-right">
                      {pricing.discounted !== null ? (
                        <>
                          <div className="font-bold text-primary">{formatLKR(pricing.discounted)}</div>
                          <div className="text-xs text-muted-foreground line-through">{formatLKR(pricing.original)}</div>
                        </>
                      ) : (
                        <div className="font-bold">{formatLKR(pricing.original)}</div>
                      )}
                    </div>
                    <Button size="sm" disabled={!canAdd} onClick={() => handleAddToCart(product)}>
                      <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                      {totalStock === 0 ? "Out of Stock" : "Add"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
