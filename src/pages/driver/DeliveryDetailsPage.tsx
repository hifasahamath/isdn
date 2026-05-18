import { useParams, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useDeliveryById, useOrderById, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Package, Truck, User, Phone, ArrowLeft, Loader2 } from "lucide-react";
import DeliveryMap from "@/components/maps/DeliveryMap";

export default function DeliveryDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: delivery, isLoading } = useDeliveryById(id);
  const { data: order } = useOrderById(delivery?.orderId);
  const { data: rdcs = [] } = useRdcs();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="space-y-6">
        <PageHeader title="Delivery Not Found" description="This delivery does not exist." />
        <Button variant="outline" onClick={() => navigate("/driver/deliveries")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Deliveries
        </Button>
      </div>
    );
  }

  const rdc = rdcs.find((r) => r.id === delivery.rdcId);

  // Resolve destination coordinates from the linked order
  const destLat = order?.deliveryLat;
  const destLng = order?.deliveryLng;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/driver/deliveries")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <PageHeader title={`Delivery #${delivery.id.slice(0, 8)}`} description={`Vehicle: ${delivery.vehicleNumber}`} />
      </div>

      {/* Map section */}
      {destLat != null && destLng != null && (
        <Card>
          <CardHeader><CardTitle className="text-base">Delivery Location</CardTitle></CardHeader>
          <CardContent>
            <DeliveryMap
              destinationLat={destLat}
              destinationLng={destLng}
              destinationLabel={order?.deliveryAddress || "Destination"}
              driverLat={delivery.currentLat}
              driverLng={delivery.currentLng}
              driverLabel="Your Location"
              showRoute
              height="350px"
            />
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Delivery Info</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <StatusBadge status={delivery.deliveryStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">RDC</span>
              <span className="text-sm font-medium">{rdc?.name ?? delivery.rdcId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Vehicle</span>
              <span className="text-sm font-medium">{delivery.vehicleNumber}</span>
            </div>
            {delivery.eta && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">ETA</span>
                <span className="text-sm font-medium">
                  {new Date(delivery.eta).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            )}
            {delivery.proofImageUrl && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Proof</span>
                <a href={delivery.proofImageUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary underline">View Image</a>
              </div>
            )}
            {delivery.notes && (
              <div className="pt-2 border-t">
                <span className="text-sm text-muted-foreground">Notes:</span>
                <p className="text-sm mt-1">{delivery.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {order && (
          <Card>
            <CardHeader><CardTitle className="text-base">Customer Info</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{order.customerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Order #{order.id.slice(0, 8)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{order.deliveryAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{order.customerEmail}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {delivery.currentLat && delivery.currentLng && !destLat && (
        <Card>
          <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Lat: {delivery.currentLat.toFixed(4)}, Lng: {delivery.currentLng.toFixed(4)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Button onClick={() => navigate(`/driver/deliveries/${delivery.id}/update`)}>
          <Truck className="mr-2 h-4 w-4" /> Update Status
        </Button>
        <Button variant="outline" onClick={() => navigate(`/driver/deliveries/${delivery.id}/proof`)}>
          Upload Proof
        </Button>
        <Button variant="outline" onClick={() => navigate("/driver/map")}>
          <MapPin className="mr-2 h-4 w-4" /> Open Map
        </Button>
      </div>
    </div>
  );
}
