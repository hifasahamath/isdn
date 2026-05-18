import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { formatLKR } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useOrdersByRdc, useOrderItems, useRdcs, useUpdateOrderStatus, useCreateNotification } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Eye, ChevronRight, Loader2 } from "lucide-react";
import type { Order, OrderStatus } from "@/types";

const RDC_STATUS_FLOW: OrderStatus[] = [
  "pending", "confirmed", "processing", "ready_for_delivery",
];

function nextStatus(current: OrderStatus): OrderStatus | null {
  const idx = RDC_STATUS_FLOW.indexOf(current);
  if (idx < 0 || idx >= RDC_STATUS_FLOW.length - 1) return null;
  return RDC_STATUS_FLOW[idx + 1];
}

export default function RdcOrdersPage() {
  const { user } = useAuth();
  const rdcId = user?.assignedRdcId || "";
  const { data: rdcs = [] } = useRdcs();
  const rdc = rdcs.find((r) => r.id === rdcId);
  const { data: allOrders = [], isLoading } = useOrdersByRdc(rdcId);
  const updateOrderStatusMutation = useUpdateOrderStatus();
  const createNotification = useCreateNotification();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { data: items = [] } = useOrderItems(selectedOrder?.id);

  const rdcOrders = allOrders
    .filter((o) => statusFilter === "all" || o.status === statusFilter)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleAdvance = (order: Order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    updateOrderStatusMutation.mutate({ orderId: order.id, status: next });

    if (next === "ready_for_delivery") {
      createNotification.mutate({
        userId: order.customerId,
        title: "Order Ready",
        message: `Your order #${order.id.slice(0, 8)} is ready for delivery.`,
        type: "order",
      });
    }
    if (next === "confirmed") {
      createNotification.mutate({
        userId: order.customerId,
        title: "Order Confirmed",
        message: `Your order #${order.id.slice(0, 8)} has been confirmed.`,
        type: "order",
      });
    }

    toast({ title: "Status updated", description: `Order #${order.id.slice(0, 8)} → ${next.replace(/_/g, " ")}` });
    setSelectedOrder(null);
  };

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
        title="Order Processing"
        description={`Manage orders for ${rdc?.name ?? rdcId}.`}
      />

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {(["pending", "confirmed", "processing", "ready_for_delivery", "out_for_delivery", "delivered", "cancelled"] as OrderStatus[]).map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rdcOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium text-sm">#{order.id.slice(0, 8)}</TableCell>
                  <TableCell className="text-sm">{order.customerName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </TableCell>
                  <TableCell className="text-right font-semibold">{formatLKR(order.total)}</TableCell>
                  <TableCell><StatusBadge status={order.status} /></TableCell>
                  <TableCell><StatusBadge status={order.paymentStatus} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {rdcOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No orders found for this filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              {selectedOrder?.customerName} · {selectedOrder && new Date(selectedOrder.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                <StatusBadge status={selectedOrder.status} />
                <StatusBadge status={selectedOrder.paymentStatus} label={`Pay: ${selectedOrder.paymentStatus}`} />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Items</p>
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.productName} × {item.quantity}</span>
                    <span>{formatLKR(item.lineTotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-semibold text-sm pt-2 border-t">
                  <span>Total</span>
                  <span>{formatLKR(selectedOrder.total)}</span>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-muted-foreground">Delivery Address</p>
                <p>{selectedOrder.deliveryAddress}</p>
              </div>
            </div>
          )}

          <DialogFooter>
            {selectedOrder && nextStatus(selectedOrder.status) && (
              <Button onClick={() => handleAdvance(selectedOrder)}>
                Advance to "{nextStatus(selectedOrder.status)!.replace(/_/g, " ")}"
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
