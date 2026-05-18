import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useDeliveriesByDriver, useOrders } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation } from "lucide-react";
import { useMemo } from "react";
import DeliveryMap from "@/components/maps/DeliveryMap";

export default function DriverMapPage() {
  const { user } = useAuth();
  const { data: driverDeliveries = [] } = useDeliveriesByDriver(user?.uid);
  const { data: allOrders = [] } = useOrders();

  const activeDeliveries = useMemo(
    () =>
      driverDeliveries.filter((d) =>
        ["assigned", "out_for_delivery"].includes(d.deliveryStatus)
      ),
    [driverDeliveries]
  );

  const enriched = useMemo(
    () =>
      activeDeliveries.map((d) => {
        const order = allOrders.find((o) => o.id === d.orderId);
        return { ...d, destLat: order?.deliveryLat, destLng: order?.deliveryLng, address: order?.deliveryAddress };
      }),
    [activeDeliveries, allOrders]
  );

  const withCoords = enriched.filter((d) => d.destLat != null && d.destLng != null);

  return (
    <div className="space-y-6">
      <PageHeader title="Map & Navigation" description="View your delivery routes." />

      {withCoords.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <DeliveryMap
              destinationLat={withCoords[0].destLat!}
              destinationLng={withCoords[0].destLng!}
              destinationLabel={withCoords[0].address || "Destination"}
              driverLat={withCoords[0].currentLat}
              driverLng={withCoords[0].currentLng}
              driverLabel="You"
              showRoute={withCoords[0].currentLat != null && withCoords[0].currentLng != null}
              height="400px"
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Navigation className="h-8 w-8 text-primary" />
            </div>
            <p className="text-lg font-medium mb-1">Map Integration</p>
            <p className="text-sm text-muted-foreground text-center max-w-md">
              {activeDeliveries.length > 0
                ? "Your active deliveries don't have destination coordinates yet. Coordinates are saved when the customer uses address autocomplete during checkout."
                : "No active deliveries to display on the map."}
            </p>
          </CardContent>
        </Card>
      )}

      {enriched.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Active Delivery Locations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {enriched.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-lg border p-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-medium">Delivery #{d.id.slice(0,8)}</p>
                  {d.address ? (
                    <p className="text-xs text-muted-foreground">{d.address}</p>
                  ) : d.currentLat != null && d.currentLng != null ? (
                    <p className="text-xs text-muted-foreground">
                      {d.currentLat.toFixed(4)}, {d.currentLng.toFixed(4)}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">No GPS coordinates available</p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
