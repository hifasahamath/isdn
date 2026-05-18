import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useOrderById, useOrderItems, useRdcs, useProcessOrderPayment, useCreateNotification, usePaymentByOrder } from "@/hooks/useSupabaseData";
import { generateInvoicePdf, downloadPdf } from "@/lib/invoicePdf";
import { formatLKR } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, MapPin, Truck, CreditCard, Package, FileText, CheckCircle, Loader2 } from "lucide-react";
import type { OrderStatus } from "@/types";
import DeliveryMap from "@/components/maps/DeliveryMap";

const ORDER_TIMELINE: OrderStatus[] = [
  "pending", "confirmed", "processing", "ready_for_delivery", "out_for_delivery", "delivered",
];

function StatusTimeline({ current }: { current: OrderStatus }) {
  const currentIdx = ORDER_TIMELINE.indexOf(current);
  const isCancelled = current === "cancelled";

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-2">
      {ORDER_TIMELINE.map((step, idx) => {
        const done = !isCancelled && idx <= currentIdx;
        return (
          <div key={step} className="flex items-center gap-1 shrink-0">
            <div
              className={`h-3 w-3 rounded-full border-2 ${
                done ? "bg-primary border-primary" : "border-muted-foreground/30 bg-background"
              }`}
            />
            <span className={`text-xs capitalize ${done ? "text-foreground font-medium" : "text-muted-foreground"}`}>
              {step.replace(/_/g, " ")}
            </span>
            {idx < ORDER_TIMELINE.length - 1 && (
              <div className={`h-0.5 w-6 ${done && idx < currentIdx ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        );
      })}
      {isCancelled && (
        <div className="flex items-center gap-1 shrink-0 ml-2">
          <div className="h-3 w-3 rounded-full bg-destructive border-2 border-destructive" />
          <span className="text-xs font-medium text-destructive">Cancelled</span>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: order, isLoading } = useOrderById(id);
  const { data: items = [] } = useOrderItems(id);
  const { data: rdcs = [] } = useRdcs();
  const processOrderPaymentMutation = useProcessOrderPayment();
  const createNotification = useCreateNotification();

  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [locallyPaid, setLocallyPaid] = useState(false);

  const rdc = order ? rdcs.find((r) => r.id === order.rdcId) : undefined;
  const { data: payment } = usePaymentByOrder(order?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order Details" />
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">Order not found.</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/customer/orders")}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOrderPaid = locallyPaid || order.paymentStatus === "paid" || payment?.paymentStatus === "paid";

  const handlePayNow = () => {
    if (isOrderPaid || processing) {
      toast({ title: "Already paid", description: "This order already has a successful payment." });
      return;
    }
    setPayDialogOpen(true);
  };

  const handleSimulatePayment = async () => {
    if (isOrderPaid) {
      setLocallyPaid(true);
      setPayDialogOpen(false);
      toast({ title: "Already paid", description: "This order already has a successful payment." });
      return;
    }

    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 1500));
      const result = await processOrderPaymentMutation.mutateAsync({
        orderId: order.id,
        amount: order.total,
        currency: "LKR",
      });

      if (result.alreadyPaid) {
        setLocallyPaid(true);
        toast({ title: "Already paid", description: "This order was already marked as paid." });
        setPayDialogOpen(false);
        return;
      }

      setLocallyPaid(true);

      createNotification.mutate({
        userId: order.customerId,
        title: "Payment Successful",
        message: `Payment of ${formatLKR(order.total)} for order #${order.id.slice(0, 8)} was successful.`,
        type: "payment",
      });

      toast({
        title: "Payment successful!",
        description: `${formatLKR(order.total)} paid via Stripe (test mode).`,
      });
      setPayDialogOpen(false);
    } catch (err: any) {
      toast({ title: "Payment failed", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadInvoice = async () => {
    setGeneratingPdf(true);
    try {
      const pdfBytes = await generateInvoicePdf(order, items);
      downloadPdf(pdfBytes, `invoice-${order.id.slice(0, 8)}.pdf`);
      toast({ title: "Invoice downloaded", description: `invoice-${order.id.slice(0, 8)}.pdf` });
    } catch {
      toast({ title: "Error", description: "Failed to generate invoice.", variant: "destructive" });
    }
    setGeneratingPdf(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title={`Order #${order.id.slice(0, 8)}`}>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadInvoice} disabled={generatingPdf}>
            {generatingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            Invoice PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/customer/orders")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        </div>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4" /> Order Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StatusTimeline current={order.status} />
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Status"><StatusBadge status={order.status} /></Row>
            <Row label="Payment"><StatusBadge status={order.paymentStatus} /></Row>
            <Row label="Delivery"><StatusBadge status={order.deliveryStatus} /></Row>
            <Separator />
            <Row label="Placed">{fmtDate(order.createdAt)}</Row>
            <Row label="Est. Delivery">{fmtDate(order.estimatedDeliveryDate)}</Row>
            <Row label="Distribution Centre">{rdc?.name ?? order.rdcId}</Row>
            {payment && payment.paymentStatus === "paid" && payment.paidAt && (
              <>
                <Separator />
                <Row label="Paid On">{fmtDate(payment.paidAt)}</Row>
                <Row label="Payment Method">{payment.paymentMethod}</Row>
                <Row label="Stripe Session">
                  <span className="text-xs font-mono">{payment.stripeSessionId.slice(0, 20)}…</span>
                </Row>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Delivery Address
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{order.deliveryAddress}</p>
            {order.deliveryLat != null && order.deliveryLng != null && (
              <DeliveryMap
                destinationLat={order.deliveryLat}
                destinationLng={order.deliveryLng}
                destinationLabel={order.deliveryAddress || "Destination"}
                height="250px"
              />
            )}
            {order.deliveryStatus === "out_for_delivery" && (
              <Button size="sm" variant="outline" onClick={() => navigate("/customer/tracking")}>
                <Truck className="mr-2 h-4 w-4" /> Track Delivery
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Items ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-muted-foreground">{item.quantity} × {formatLKR(item.unitPrice)}</p>
                </div>
                <span className="font-medium">{formatLKR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatLKR(order.subtotal)}</span></div>
            {order.discount > 0 && (
              <div className="flex justify-between text-primary"><span>Discount</span><span>-{formatLKR(order.discount)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{formatLKR(order.deliveryFee)}</span></div>
            <Separator className="my-2" />
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span><span>{formatLKR(order.total)}</span>
            </div>
          </div>

          {!isOrderPaid && (
            <Button className="w-full mt-4" size="lg" onClick={handlePayNow} disabled={processing}>
              <CreditCard className="mr-2 h-4 w-4" /> Pay Now — {formatLKR(order.total)}
            </Button>
          )}

          {isOrderPaid && (
            <div className="flex items-center justify-center gap-2 mt-4 text-sm text-primary">
              <CheckCircle className="h-4 w-4" />
              <span className="font-medium">Payment Complete</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Stripe Checkout (Test Mode)</DialogTitle>
            <DialogDescription>
              This simulates the Stripe Checkout flow. In production, you would be redirected to Stripe's hosted payment page.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Order</span>
                  <span className="font-medium">#{order.id.slice(0, 8)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-semibold">{formatLKR(order.total)} LKR</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Card</span>
                  <span className="font-mono text-xs">4242 4242 4242 4242</span>
                </div>
                <Separator />
                <p className="text-xs text-muted-foreground">
                  Test card number provided. No real charge will be made.
                </p>
              </CardContent>
            </Card>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayDialogOpen(false)} disabled={processing}>Cancel</Button>
            <Button onClick={handleSimulatePayment} disabled={processing}>
              {processing ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing…</>
              ) : (
                <><CreditCard className="mr-2 h-4 w-4" /> Pay {formatLKR(order.total)}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground">{label}</span>
      <span>{children}</span>
    </div>
  );
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
