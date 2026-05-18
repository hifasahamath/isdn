import { useState, useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { formatLKR } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import {
  useDeliveries,
  useOrders,
  useAllProfiles,
  useRdcs,
  useCreateDelivery,
  useUpdateDeliveryStatus,
} from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Eye, Truck, MapPin, Loader2, PackageCheck } from "lucide-react";
import type { Delivery, DeliveryStatus, Order } from "@/types";
import DeliveryMap from "@/components/maps/DeliveryMap";

const STATUS_OPTIONS: DeliveryStatus[] = [
  "pending",
  "assigned",
  "out_for_delivery",
  "delivered",
  "failed",
];

export default function DeliveriesListPage() {
  const { data: deliveries = [], isLoading: loadingDeliveries } = useDeliveries();
  const { data: allOrders = [], isLoading: loadingOrders } = useOrders();
  const { data: users = [] } = useAllProfiles();
  const { data: rdcs = [] } = useRdcs();
  const createDeliveryMutation = useCreateDelivery();
  const updateDeliveryStatusMutation = useUpdateDeliveryStatus();
  const drivers = useMemo(
    () => users.filter((u) => u.role === "driver" && u.isActive),
    [users]
  );
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Delivery | null>(null);
  const [updateStatus, setUpdateStatus] = useState<DeliveryStatus>("assigned");
  const [updateNotes, setUpdateNotes] = useState("");

  // Create delivery dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [prefillOrder, setPrefillOrder] = useState<Order | null>(null);
  const [newDelivery, setNewDelivery] = useState({
    orderId: "",
    rdcId: "",
    driverId: "",
    vehicleNumber: "",
    notes: "",
  });

  // Orders that are ready_for_delivery but don't have a delivery record yet
  const orderIdsWithDelivery = useMemo(
    () => new Set(deliveries.map((d) => d.orderId).filter(Boolean)),
    [deliveries]
  );

  const pendingAssignmentOrders = useMemo(
    () =>
      allOrders
        .filter(
          (o) =>
            o.status === "ready_for_delivery" &&
            !orderIdsWithDelivery.has(o.id)
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [allOrders, orderIdsWithDelivery]
  );

  const filteredDeliveries = deliveries
    .filter((d) => statusFilter === "all" || d.deliveryStatus === statusFilter)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const openCreateFromOrder = (order: Order) => {
    setPrefillOrder(order);
    setNewDelivery({
      orderId: order.id,
      rdcId: order.rdcId,
      driverId: "",
      vehicleNumber: "",
      notes: "",
    });
    setCreateOpen(true);
  };

  const openCreateManual = () => {
    setPrefillOrder(null);
    setNewDelivery({
      orderId: "",
      rdcId: rdcs[0]?.id || "",
      driverId: "",
      vehicleNumber: "",
      notes: "",
    });
    setCreateOpen(true);
  };

  const handleStatusUpdate = () => {
    if (!selected) return;
    updateDeliveryStatusMutation.mutate({
      id: selected.id,
      status: updateStatus,
      notes: updateNotes || undefined,
    });
    toast({
      title: "Delivery updated",
      description: `#${selected.id.slice(0, 8)} → ${updateStatus.replace(/_/g, " ")}`,
    });
    setSelected(null);
    setUpdateNotes("");
  };

  const handleCreate = async () => {
    if (!newDelivery.driverId || !newDelivery.vehicleNumber.trim()) {
      toast({
        title: "Validation",
        description: "Driver and vehicle are required.",
        variant: "destructive",
      });
      return;
    }
    const selectedDriver = drivers.find((d) => d.uid === newDelivery.driverId);
    try {
      await createDeliveryMutation.mutateAsync({
        orderId: newDelivery.orderId,
        rdcId: newDelivery.rdcId,
        driverId: newDelivery.driverId,
        driverName: selectedDriver?.fullName || "Unknown Driver",
        vehicleNumber: newDelivery.vehicleNumber,
        deliveryStatus: "assigned",
        notes: newDelivery.notes,
      });
      toast({
        title: "Delivery created",
        description: `Assigned to ${selectedDriver?.fullName}`,
      });
      setCreateOpen(false);
      setPrefillOrder(null);
    } catch {
      toast({
        title: "Error",
        description: "Failed to create delivery.",
        variant: "destructive",
      });
    }
  };

  if (loadingDeliveries || loadingOrders) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Management"
        description="Assign drivers to ready orders and manage all deliveries."
      >
        <Button variant="outline" onClick={openCreateManual}>
          Manual Delivery
        </Button>
      </PageHeader>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            <PackageCheck className="h-4 w-4" />
            Pending Assignment
            {pendingAssignmentOrders.length > 0 && (
              <span className="ml-1 rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
                {pendingAssignmentOrders.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="deliveries" className="gap-2">
            <Truck className="h-4 w-4" />
            All Deliveries
          </TabsTrigger>
        </TabsList>

        {/* ── Pending Assignment Tab ── */}
        <TabsContent value="pending" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Orders Ready for Delivery (No Driver Assigned)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>RDC</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingAssignmentOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium text-sm">
                        #{o.id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {o.customerName}
                      </TableCell>
                      <TableCell className="text-sm">
                        {rdcs.find((r) => r.id === o.rdcId)?.name ?? o.rdcId}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                        {o.deliveryAddress || "—"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatLKR(o.total)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => openCreateFromOrder(o)}
                        >
                          <Truck className="mr-2 h-4 w-4" /> Assign Driver
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pendingAssignmentOrders.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No orders awaiting delivery assignment.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── All Deliveries Tab ── */}
        <TabsContent value="deliveries" className="mt-4 space-y-4">
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">
                    {s.replace(/_/g, " ")}
                  </SelectItem>
                ))}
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
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeliveries.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium text-sm">
                        #{d.id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {d.orderId ? `#${d.orderId.slice(0, 8)}` : "—"}
                      </TableCell>
                      <TableCell className="text-sm">{d.driverName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {d.vehicleNumber}
                      </TableCell>
                      <TableCell className="text-sm">
                        {rdcs.find((r) => r.id === d.rdcId)?.name ?? d.rdcId}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={d.deliveryStatus} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {d.eta
                          ? new Date(d.eta).toLocaleString("en-GB", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelected(d);
                            setUpdateStatus(d.deliveryStatus);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredDeliveries.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No deliveries match this filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detail / Update dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delivery #{selected?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              {selected?.driverName} · {selected?.vehicleNumber}
            </DialogDescription>
          </DialogHeader>
          {selected && (() => {
            const selectedOrder = allOrders.find((o) => o.id === selected.orderId);
            const destLat = selectedOrder?.deliveryLat;
            const destLng = selectedOrder?.deliveryLng;
            return (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                <StatusBadge status={selected.deliveryStatus} />
                {selected.orderId && (
                  <span className="text-sm text-muted-foreground">
                    Order: #{selected.orderId.slice(0, 8)}
                  </span>
                )}
              </div>
              {destLat != null && destLng != null && (
                <DeliveryMap
                  destinationLat={destLat}
                  destinationLng={destLng}
                  destinationLabel={selectedOrder?.deliveryAddress || "Destination"}
                  driverLat={selected.currentLat}
                  driverLng={selected.currentLng}
                  driverLabel={selected.driverName}
                  showRoute={!!selected.currentLat}
                  height="220px"
                />
              )}
              {selected.currentLat && selected.currentLng && !destLat && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {selected.currentLat.toFixed(4)},{" "}
                    {selected.currentLng.toFixed(4)}
                  </span>
                </div>
              )}
              {selected.notes && (
                <p className="text-sm text-muted-foreground">
                  {selected.notes}
                </p>
              )}
              <div className="space-y-2">
                <Label>Update Status</Label>
                <Select
                  value={updateStatus}
                  onValueChange={(v) => setUpdateStatus(v as DeliveryStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={updateNotes}
                  onChange={(e) => setUpdateNotes(e.target.value)}
                  placeholder="Add delivery notes…"
                  rows={2}
                />
              </div>
            </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button onClick={handleStatusUpdate}>
              <Truck className="mr-2 h-4 w-4" /> Update Delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create delivery dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {prefillOrder
                ? `Assign Driver — Order #${prefillOrder.id.slice(0, 8)}`
                : "New Delivery"}
            </DialogTitle>
            <DialogDescription>
              {prefillOrder
                ? `${prefillOrder.customerName} · ${rdcs.find((r) => r.id === prefillOrder.rdcId)?.name || prefillOrder.rdcId} · ${formatLKR(prefillOrder.total)}`
                : "Create a delivery and assign a driver."}
            </DialogDescription>
          </DialogHeader>

          {prefillOrder && (
            <div className="rounded-md border p-3 bg-muted/50 text-sm space-y-1">
              <p>
                <span className="font-medium">Address:</span>{" "}
                {prefillOrder.deliveryAddress || "Not provided"}
              </p>
              <p>
                <span className="font-medium">Customer:</span>{" "}
                {prefillOrder.customerName} ({prefillOrder.customerEmail})
              </p>
            </div>
          )}

          <div className="space-y-4">
            {!prefillOrder && (
              <>
                <div className="space-y-2">
                  <Label>Order ID (optional)</Label>
                  <Input
                    value={newDelivery.orderId}
                    onChange={(e) =>
                      setNewDelivery({
                        ...newDelivery,
                        orderId: e.target.value,
                      })
                    }
                    placeholder="e.g. order UUID"
                  />
                </div>
                <div className="space-y-2">
                  <Label>RDC</Label>
                  <Select
                    value={newDelivery.rdcId}
                    onValueChange={(v) =>
                      setNewDelivery({ ...newDelivery, rdcId: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {rdcs.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>Assign Driver *</Label>
              <Select
                value={newDelivery.driverId}
                onValueChange={(v) =>
                  setNewDelivery({ ...newDelivery, driverId: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a driver" />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((d) => (
                    <SelectItem key={d.uid} value={d.uid}>
                      {d.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vehicle # *</Label>
              <Input
                value={newDelivery.vehicleNumber}
                onChange={(e) =>
                  setNewDelivery({
                    ...newDelivery,
                    vehicleNumber: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={newDelivery.notes}
                onChange={(e) =>
                  setNewDelivery({ ...newDelivery, notes: e.target.value })
                }
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createDeliveryMutation.isPending}>
              {createDeliveryMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Truck className="mr-2 h-4 w-4" />
              )}
              {prefillOrder ? "Assign Driver" : "Create Delivery"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
