import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useDeliveries, useOrders, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Truck, Navigation } from "lucide-react";
import DeliveryMap from "@/components/maps/DeliveryMap";
import { useMemo } from "react";

export default function RouteMapPage() {
  const { data: deliveries = [] } = useDeliveries();
  const { data: allOrders = [] } = useOrders();
  const { data: rdcs = [] } = useRdcs();

  const activeDeliveries = deliveries.filter(
    (d) => d.deliveryStatus === "out_for_delivery" || d.deliveryStatus === "assigned"
  );

  // Enrich deliveries with order destination coordinates
  const enriched = useMemo(
    () =>
      activeDeliveries.map((d) => {
        const order = allOrders.find((o) => o.id === d.orderId);
        return { ...d, destLat: order?.deliveryLat, destLng: order?.deliveryLng, address: order?.deliveryAddress };
      }),
    [activeDeliveries, allOrders]
  );

  const withLocation = enriched.filter((d) => d.destLat != null && d.destLng != null);

  return (
    <div className="space-y-6">
      <PageHeader title="Route Map" description="Delivery routes and live tracking." />

      {/* Map — show first delivery with coordinates, or placeholder */}
      <Card>
        <CardContent className="p-0">
          {withLocation.length > 0 ? (
            <DeliveryMap
              destinationLat={withLocation[0].destLat!}
              destinationLng={withLocation[0].destLng!}
              destinationLabel={withLocation[0].address || "Destination"}
              driverLat={withLocation[0].currentLat}
              driverLng={withLocation[0].currentLng}
              driverLabel={withLocation[0].driverName}
              showRoute={withLocation[0].currentLat != null && withLocation[0].currentLng != null}
              height="400px"
            />
          ) : (
            <div className="relative h-[400px] bg-muted/30 rounded-lg flex flex-col items-center justify-center gap-3">
              <div className="absolute inset-0 rounded-lg border-2 border-dashed border-muted-foreground/20" />
              <Navigation className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground font-medium">No Active Deliveries with Location Data</p>
              <p className="text-sm text-muted-foreground max-w-md text-center">
                When deliveries have coordinates from the order address, the map will display routes and driver positions here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active deliveries list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active Deliveries ({activeDeliveries.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {activeDeliveries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active deliveries at the moment.</p>
          ) : (
            <div className="space-y-3">
              {enriched.map((d) => {
                const rdc = rdcs.find((r) => r.id === d.rdcId);
                return (
                  <div key={d.id} className="flex items-center justify-between text-sm border-b last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center gap-3">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{d.driverName} · {d.vehicleNumber}</p>
                        <p className="text-muted-foreground">
                          {rdc?.name} {d.orderId ? `· Order #${d.orderId}` : ""}
                        </p>
                        {d.address && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {d.address}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {d.eta && (
                        <span className="text-muted-foreground text-xs">
                          ETA: {new Date(d.eta).toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                      <StatusBadge status={d.deliveryStatus} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
