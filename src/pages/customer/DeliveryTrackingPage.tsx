import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useOrdersByCustomer, useDeliveries, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, MapPin, Clock, Package, Loader2 } from "lucide-react";
import type { DeliveryStatus } from "@/types";
import DeliveryMap from "@/components/maps/DeliveryMap";

const TIMELINE: DeliveryStatus[] = ["pending", "assigned", "out_for_delivery", "delivered"];

function DeliveryTimeline({ current }: { current: DeliveryStatus }) {
  const currentIdx = TIMELINE.indexOf(current);
  const isFailed = current === "failed";

  return (
    <div className="flex items-center gap-1 py-2 overflow-x-auto">
      {TIMELINE.map((step, idx) => {
        const done = !isFailed && idx <= currentIdx;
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
            {idx < TIMELINE.length - 1 && (
              <div className={`h-0.5 w-6 ${done && idx < currentIdx ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        );
      })}
      {isFailed && (
        <div className="flex items-center gap-1 shrink-0 ml-2">
          <div className="h-3 w-3 rounded-full bg-destructive border-2 border-destructive" />
          <span className="text-xs font-medium text-destructive">Failed</span>
        </div>
      )}
    </div>
  );
}

export default function DeliveryTrackingPage() {
  const { user } = useAuth();
  const { data: orders = [], isLoading: loadingOrders } = useOrdersByCustomer(user?.uid);
  const { data: allDeliveries = [], isLoading: loadingDeliveries } = useDeliveries();
  const { data: rdcs = [] } = useRdcs();

  const customerDeliveries = allDeliveries.filter((d) =>
    orders.some((o) => o.id === d.orderId)
  );

  const active = customerDeliveries.filter(
    (d) => d.deliveryStatus !== "delivered" && d.deliveryStatus !== "failed"
  );
  const past = customerDeliveries.filter(
    (d) => d.deliveryStatus === "delivered" || d.deliveryStatus === "failed"
  );

  if (loadingOrders || loadingDeliveries) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Delivery Tracking" description="Track your deliveries in real-time." />

      {customerDeliveries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <Truck className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No deliveries to track yet.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {active.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Active Deliveries</h2>
              {active.map((d) => {
                const order = orders.find((o) => o.id === d.orderId);
                const rdc = rdcs.find((r) => r.id === d.rdcId);
                const destLat = order?.deliveryLat;
                const destLng = order?.deliveryLng;

                return (
                  <Card key={d.id}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Order #{d.orderId.slice(0, 8)}
                        <StatusBadge status={d.deliveryStatus} />
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <DeliveryTimeline current={d.deliveryStatus} />

                      {/* Map */}
                      {destLat != null && destLng != null && (
                        <DeliveryMap
                          destinationLat={destLat}
                          destinationLng={destLng}
                          destinationLabel={order?.deliveryAddress || "Destination"}
                          driverLat={d.currentLat}
                          driverLng={d.currentLng}
                          driverLabel={d.driverName}
                          showRoute={!!d.currentLat && !!d.currentLng}
                          height="280px"
                        />
                      )}

                      <div className="grid gap-4 sm:grid-cols-2 text-sm">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4 text-muted-foreground" />
                            <span>{d.driverName} · {d.vehicleNumber}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{order?.deliveryAddress ?? "Address not available"}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {d.eta && (
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>
                                ETA: {new Date(d.eta).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                          )}
                          <p className="text-muted-foreground">From: {rdc?.name}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {past.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Past Deliveries</h2>
              {past.map((d) => (
                <Card key={d.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">Order #{d.orderId.slice(0, 8)}</p>
                        <p className="text-sm text-muted-foreground">
                          {d.driverName} · {new Date(d.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <StatusBadge status={d.deliveryStatus} />
                    </div>
                    {d.notes && <p className="text-sm text-muted-foreground mt-2">{d.notes}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
