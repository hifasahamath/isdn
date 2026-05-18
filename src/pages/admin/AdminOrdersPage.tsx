import { useState } from "react";
import { formatLKR } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useOrders, useOrderItems, useRdcs, useUpdateOrderStatus } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Eye, Loader2, MapPin } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import DeliveryMap from "@/components/maps/DeliveryMap";

const ALL_STATUSES: OrderStatus[] = [
  "pending", "confirmed", "processing", "ready_for_delivery", "out_for_delivery", "delivered", "cancelled",
];

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useOrders();
  const { data: rdcs = [] } = useRdcs();
  const updateOrderStatusMutation = useUpdateOrderStatus();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Order | null>(null);
  const { data: items = [] } = useOrderItems(selected?.id);

  const filtered = orders
    .filter((o) => statusFilter === "all" || o.status === statusFilter)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Orders Overview" description="All orders across the island." />

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {ALL_STATUSES.map((s) => (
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
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>RDC</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium text-sm">#{o.id.slice(0, 8)}</TableCell>
                  <TableCell className="text-sm">{o.customerName}</TableCell>
                  <TableCell className="text-sm">{rdcs.find((r) => r.id === o.rdcId)?.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </TableCell>
                  <TableCell className="text-right font-semibold">{formatLKR(o.total)}</TableCell>
                  <TableCell><StatusBadge status={o.status} /></TableCell>
                  <TableCell><StatusBadge status={o.paymentStatus} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => setSelected(o)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selected?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              {selected?.customerName} · {selected?.customerEmail}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="flex gap-2 flex-wrap">
                <StatusBadge status={selected.status} />
                <StatusBadge status={selected.paymentStatus} label={`Pay: ${selected.paymentStatus}`} />
                <StatusBadge status={selected.deliveryStatus} label={`Del: ${selected.deliveryStatus}`} />
              </div>
              <div>
                <p className="font-medium mb-1">Items</p>
                {items.map((i) => (
                  <div key={i.id} className="flex justify-between">
                    <span>{i.productName} × {i.quantity}</span>
                    <span>{formatLKR(i.lineTotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-semibold pt-2 border-t mt-2">
                  <span>Total</span><span>{formatLKR(selected.total)}</span>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">RDC: {rdcs.find((r) => r.id === selected.rdcId)?.name}</p>
                <p className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {selected.deliveryAddress}
                </p>
                {selected.deliveryLat != null && selected.deliveryLng != null && (
                  <div className="mt-2">
                    <DeliveryMap
                      destinationLat={selected.deliveryLat}
                      destinationLng={selected.deliveryLng}
                      destinationLabel={selected.deliveryAddress || "Destination"}
                      height="200px"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="font-medium">Update Status</p>
                <Select value={selected.status} onValueChange={(v) => {
                  updateOrderStatusMutation.mutate({ orderId: selected.id, status: v as OrderStatus });
                  setSelected({ ...selected, status: v as OrderStatus });
                }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ALL_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
