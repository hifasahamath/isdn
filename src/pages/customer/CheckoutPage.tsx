import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/context/AuthContext";
import { useRdcs, useCreateOrder, useCreateNotification } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import CheckoutItemsList from "@/components/checkout/CheckoutItemsList";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import AddressAutocomplete from "@/components/maps/AddressAutocomplete";

const DELIVERY_FEE = 5.0;

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, total, clear } = useCartStore();
  const { data: rdcs = [] } = useRdcs();
  const createOrder = useCreateOrder();
  const createNotification = useCreateNotification();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLat, setDeliveryLat] = useState<number | null>(null);
  const [deliveryLng, setDeliveryLng] = useState<number | null>(null);
  const [rdcId, setRdcId] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = total();
  const grandTotal = subtotal + DELIVERY_FEE;

  useEffect(() => {
    if (!rdcId && rdcs.length > 0) {
      setRdcId(rdcs[0].id);
    }
  }, [rdcId, rdcs]);

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Checkout" />
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">Your cart is empty. Add items before checking out.</p>
            <Button variant="outline" onClick={() => navigate("/customer/catalog")}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Browse Catalog
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleAddressChange = (address: string, lat: number | null, lng: number | null) => {
    setDeliveryAddress(address);
    setDeliveryLat(lat);
    setDeliveryLng(lng);
  };

  const handlePlaceOrder = async () => {
    const normalizedDeliveryAddress = deliveryAddress.trim();

    if (!normalizedDeliveryAddress) {
      toast({ title: "Missing address", description: "Please enter a delivery address.", variant: "destructive" });
      return;
    }
    if (!user) return;

    setSubmitting(true);

    try {
      const estDelivery = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

      const order = await createOrder.mutateAsync({
        order: {
          customerId: user.uid,
          customerName: user.fullName,
          customerEmail: user.email,
          rdcId,
          status: "pending",
          subtotal: Number(subtotal.toFixed(2)),
          discount: 0,
          deliveryFee: DELIVERY_FEE,
          total: Number(grandTotal.toFixed(2)),
          paymentStatus: "unpaid",
          deliveryStatus: "pending",
          deliveryAddress: normalizedDeliveryAddress,
          deliveryLat: deliveryLat ?? undefined,
          deliveryLng: deliveryLng ?? undefined,
          estimatedDeliveryDate: estDelivery,
        },
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: Number((item.unitPrice * item.quantity).toFixed(2)),
        })),
      });

      clear();

      createNotification.mutate({
        userId: user.uid,
        title: "Order Placed",
        message: `Your order #${order.id} has been placed successfully.`,
        type: "order",
      });

      toast({ title: "Order placed!", description: `Order #${order.id} has been created successfully.` });
      navigate(`/customer/orders/${order.id}`);
    } catch (err) {
      toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Checkout" description="Review your order and provide delivery details." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Delivery Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Delivery Address *</Label>
                <AddressAutocomplete
                  id="address"
                  value={deliveryAddress}
                  onChange={handleAddressChange}
                  placeholder="Enter your full delivery address"
                />
                {deliveryLat != null && deliveryLng != null && (
                  <p className="text-xs text-muted-foreground">
                    📍 Coordinates captured: {deliveryLat.toFixed(4)}, {deliveryLng.toFixed(4)}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rdc">Nearest Distribution Centre</Label>
                <Select value={rdcId} onValueChange={setRdcId}>
                  <SelectTrigger id="rdc">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rdcs.map((rdc) => (
                      <SelectItem key={rdc.id} value={rdc.id}>
                        {rdc.name} — {rdc.province}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Order Notes (optional)</Label>
                <Input
                  id="notes"
                  placeholder="Any special instructions"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <CheckoutItemsList items={items} />
        </div>

        <CheckoutSummary
          subtotal={subtotal}
          deliveryFee={DELIVERY_FEE}
          grandTotal={grandTotal}
          submitting={submitting}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </div>
  );
}
