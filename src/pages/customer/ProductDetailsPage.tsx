import { useParams, Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { formatLKR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useProducts, useCategories, useActivePromotions, useInventory, useRdcs, getDiscountedPrice } from "@/hooks/useSupabaseData";
import { useCartStore } from "@/store/cartStore";
import { toast } from "@/hooks/use-toast";
import { ShoppingCart, ArrowLeft, Tag, Warehouse, Check, AlertTriangle, Loader2 } from "lucide-react";
import { useState, useMemo } from "react";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const [qty, setQty] = useState(1);

  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: promotions = [] } = useActivePromotions();
  const { data: allInventory = [] } = useInventory();
  const { data: rdcs = [] } = useRdcs();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const category = useMemo(() => product ? categories.find((c) => c.id === product.categoryId) : undefined, [categories, product]);
  const inventory = useMemo(
    () => product ? allInventory.filter((i) => i.productId === product.id) : [],
    [allInventory, product]
  );
  const totalStock = inventory.reduce((sum, inv) => sum + inv.quantityAvailable, 0);
  const inCart = product ? (cartItems.find((i) => i.productId === product.id)?.quantity ?? 0) : 0;
  const availableToAdd = Math.max(0, totalStock - inCart);
  const maxQty = Math.max(1, availableToAdd);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6">
        <PageHeader title="Product Not Found" />
        <p className="text-muted-foreground">This product does not exist.</p>
        <Button variant="outline" asChild>
          <Link to="/customer/catalog"><ArrowLeft className="h-4 w-4 mr-2" />Back to Catalog</Link>
        </Button>
      </div>
    );
  }

  const pricing = getDiscountedPrice(product, promotions);

  const handleAddToCart = () => {
    if (availableToAdd <= 0) {
      toast({ title: "Out of stock", description: "No more stock available.", variant: "destructive" });
      return;
    }
    const addQty = Math.min(qty, availableToAdd);
    addItem({
      productId: product.id,
      productName: product.name,
      unitPrice: pricing.discounted ?? pricing.original,
      quantity: addQty,
      imageUrl: product.imageUrl,
    });
    toast({ title: "Added to cart", description: `${addQty}× ${product.name} added.` });
    setQty(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/customer/catalog" className="hover:text-foreground transition-default">Catalog</Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/customer/catalog?category=${category.id}`} className="hover:text-foreground transition-default">{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-foreground">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image */}
        <div className="relative">
          <div className="aspect-square rounded-lg overflow-hidden bg-muted">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {pricing.promotion && (
            <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground text-sm px-3 py-1">
              <Tag className="h-4 w-4 mr-1" />
              {pricing.promotion.title}
            </Badge>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{product.brand} · {product.sku}</p>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            {category && <Badge variant="secondary" className="mt-2">{category.name}</Badge>}
          </div>

          <div className="flex items-baseline gap-3">
            {pricing.discounted !== null ? (
              <>
                <span className="text-3xl font-bold text-primary">{formatLKR(pricing.discounted)}</span>
                <span className="text-lg text-muted-foreground line-through">{formatLKR(pricing.original)}</span>
                {pricing.promotion && (
                  <Badge variant="destructive">
                    {pricing.promotion.discountType === "percentage"
                      ? `${pricing.promotion.discountValue}% OFF`
                      : `${formatLKR(pricing.promotion.discountValue)} OFF`}
                  </Badge>
                )}
              </>
            ) : (
              <span className="text-3xl font-bold">{formatLKR(pricing.original)}</span>
            )}
          </div>

          <Separator />

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 text-sm">
            {totalStock > 50 ? (
              <span className="flex items-center gap-1 text-success"><Check className="h-4 w-4" />In Stock ({totalStock} units)</span>
            ) : totalStock > 0 ? (
              <span className="flex items-center gap-1 text-warning"><AlertTriangle className="h-4 w-4" />Low Stock ({totalStock} units)</span>
            ) : (
              <span className="flex items-center gap-1 text-destructive"><AlertTriangle className="h-4 w-4" />Out of Stock</span>
            )}
            {inCart > 0 && (
              <span className="text-xs text-muted-foreground">({inCart} in cart)</span>
            )}
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="sm" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1}>−</Button>
              <span className="px-4 text-sm font-medium">{qty}</span>
              <Button variant="ghost" size="sm" onClick={() => setQty(Math.min(maxQty, qty + 1))} disabled={qty >= maxQty}>+</Button>
            </div>
            <Button size="lg" onClick={handleAddToCart} disabled={availableToAdd === 0}>
              <ShoppingCart className="h-4 w-4 mr-2" />
              {availableToAdd === 0 ? "Out of Stock" : `Add to Cart — ${formatLKR((pricing.discounted ?? pricing.original) * Math.min(qty, availableToAdd))}`}
            </Button>
          </div>
        </div>
      </div>

      {/* Stock by RDC */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Warehouse className="h-4 w-4" />
            Stock Availability by RDC
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {inventory.map((inv) => {
              const rdc = rdcs.find((r) => r.id === inv.rdcId);
              return (
                <div key={inv.id} className="p-3 rounded-md border text-center">
                  <p className="text-xs text-muted-foreground mb-1">{rdc?.name ?? inv.rdcId}</p>
                  <p className={`text-lg font-bold ${inv.quantityAvailable <= inv.reorderLevel ? "text-warning" : "text-foreground"}`}>
                    {inv.quantityAvailable}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
