import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatLKR } from "@/lib/utils";

interface Props {
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  submitting: boolean;
  onPlaceOrder: () => void;
}

export default function CheckoutSummary({ subtotal, deliveryFee, grandTotal, submitting, onPlaceOrder }: Props) {
  return (
    <div>
      <Card className="sticky top-20">
        <CardHeader>
          <CardTitle className="text-base">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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

          <Button className="w-full" size="lg" onClick={onPlaceOrder} disabled={submitting}>
            {submitting ? "Placing Order…" : "Place Order"}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Payment will be collected after order confirmation.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
