import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { formatLKR } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useInventory } from "@/hooks/useSupabaseData";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useMemo } from "react";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clear = useCartStore((s) => s.clear);
  const total = useCartStore((s) => s.total);
  const { data: inventory = [] } = useInventory();

  const stockMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const inv of inventory) {
      map[inv.productId] = (map[inv.productId] || 0) + inv.quantityAvailable;
    }
    return map;
  }, [inventory]);

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Shopping Cart" description="Your cart is empty" />
        <EmptyState
          title="Your cart is empty"
          description="Browse the catalog and add products to get started."
          action={<Button asChild><Link to="/customer/catalog"><ShoppingBag className="h-4 w-4 mr-2" />Browse Products</Link></Button>}
        />
      </div>
    );
  }

  const subtotal = total();
  const deliveryFee = 5.00;
  const grandTotal = subtotal + deliveryFee;

  return (
    <div className="space-y-6">
      <PageHeader title="Shopping Cart" description={`${items.length} item(s) in your cart`} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => {
            const maxStock = stockMap[item.productId] ?? 0;
            return (
              <Card key={item.productId}>
                <CardContent className="p-4 flex gap-4 items-center">
                  <img src={item.imageUrl} alt={item.productName} className="h-16 w-16 rounded-md object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <Link to={`/customer/catalog/${item.productId}`} className="font-medium text-sm hover:underline">
                      {item.productName}
                    </Link>
                    <p className="text-sm text-muted-foreground">{formatLKR(item.unitPrice)} each</p>
                    {maxStock > 0 && maxStock <= 10 && (
                      <p className="text-xs text-warning">Only {maxStock} left in stock</p>
                    )}
                  </div>
                  <div className="flex items-center border rounded-md">
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="px-3 text-sm font-medium">{item.quantity}</span>
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= maxStock}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="text-right w-20 shrink-0">
                    <p className="font-semibold text-sm">{formatLKR(item.unitPrice * item.quantity)}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeItem(item.productId)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={clear}>Clear Cart</Button>
          </div>
        </div>

        {/* Summary */}
        <Card className="h-fit">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-semibold">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatLKR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatLKR(deliveryFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base">
                <span>Total</span>
                <span>{formatLKR(grandTotal)}</span>
              </div>
            </div>
            <Button className="w-full" asChild>
              <Link to="/customer/checkout">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
