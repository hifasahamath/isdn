import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatLKR } from "@/lib/utils";
import type { CartItem } from "@/types";

interface Props {
  items: CartItem[];
}

export default function CheckoutItemsList({ items }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Order Items ({items.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-10 w-10 rounded object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-medium truncate">{item.productName}</p>
                  <p className="text-muted-foreground">
                    {item.quantity} × {formatLKR(item.unitPrice)}
                  </p>
                </div>
              </div>
              <span className="font-medium shrink-0">
                {formatLKR(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
