import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useDeliveries, useOrders, useRdcs } from "@/hooks/useSupabaseData";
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
import type { Delivery, DeliveryStatus } from "@/types";
import DeliveryMap from "@/components/maps/DeliveryMap";

const STATUS_OPTIONS: DeliveryStatus[] = ["pending", "assigned", "out_for_delivery", "delivered", "failed"];

export default function AdminDeliveriesPage() {
  const { data: deliveries = [], isLoading } = useDeliveries();
  const { data: allOrders = [] } = useOrders();
  const { data: rdcs = [] } = useRdcs();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [rdcFilter, setRdcFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Delivery | null>(null);

  const filtered = deliveries
    .filter((d) => statusFilter === "all" || d.deliveryStatus === statusFilter)
    .filter((d) => rdcFilter === "all" || d.rdcId === rdcFilter)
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
      <PageHeader title="Deliveries" description={`All delivery operations — ${deliveries.length} total.`} />

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={rdcFilter} onValueChange={setRdcFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All RDCs" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RDCs</SelectItem>
            {rdcs.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>RDC</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>ETA</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium text-sm">#{d.id.slice(0, 8)}</TableCell>
                  <TableCell className="text-sm">{d.orderId ? `#${d.orderId.slice(0, 8)}` : "—"}</TableCell>
                  <TableCell className="text-sm">{d.driverName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{d.vehicleNumber}</TableCell>
                  <TableCell className="text-sm">{rdcs.find((r) => r.id === d.rdcId)?.name ?? d.rdcId}</TableCell>
                  <TableCell><StatusBadge status={d.deliveryStatus} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {d.eta ? new Date(d.eta).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{d.notes || "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => setSelected(d)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No deliveries match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail dialog with map */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Delivery #{selected?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              {selected?.driverName} · {selected?.vehicleNumber}
            </DialogDescription>
          </DialogHeader>
          {selected && (() => {
            const order = allOrders.find((o) => o.id === selected.orderId);
            const destLat = order?.deliveryLat;
            const destLng = order?.deliveryLng;
            return (
              <div className="space-y-3 text-sm">
                <div className="flex gap-2 flex-wrap">
                  <StatusBadge status={selected.deliveryStatus} />
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">RDC: {rdcs.find((r) => r.id === selected.rdcId)?.name ?? selected.rdcId}</p>
                  {selected.orderId && <p className="text-muted-foreground">Order: #{selected.orderId.slice(0, 8)}</p>}
                  {selected.eta && (
                    <p className="text-muted-foreground">
                      ETA: {new Date(selected.eta).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  )}
                  {order?.deliveryAddress && (
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {order.deliveryAddress}
                    </p>
                  )}
                  {selected.notes && <p className="text-muted-foreground">Notes: {selected.notes}</p>}
                </div>
                {destLat != null && destLng != null && (
                  <DeliveryMap
                    destinationLat={destLat}
                    destinationLng={destLng}
                    destinationLabel={order?.deliveryAddress || "Destination"}
                    driverLat={selected.currentLat}
                    driverLng={selected.currentLng}
                    driverLabel={selected.driverName}
                    showRoute={!!selected.currentLat}
                    height="250px"
                  />
                )}
                {selected.currentLat && selected.currentLng && !destLat && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>Driver: {selected.currentLat.toFixed(4)}, {selected.currentLng.toFixed(4)}</span>
                  </div>
                )}
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
