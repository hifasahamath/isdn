/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { getGoogleMapsLoader, isGoogleMapsConfigured } from "@/lib/googleMaps";
import { MapPin, Navigation } from "lucide-react";

interface DeliveryMapProps {
  destinationLat: number;
  destinationLng: number;
  destinationLabel?: string;
  driverLat?: number;
  driverLng?: number;
  driverLabel?: string;
  height?: string;
  showRoute?: boolean;
}

export default function DeliveryMap({
  destinationLat,
  destinationLng,
  destinationLabel = "Delivery Destination",
  driverLat,
  driverLng,
  driverLabel = "Driver Location",
  height = "300px",
  showRoute = false,
}: DeliveryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const directionsRendererRef = useRef<any>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isGoogleMapsConfigured()) return;

    let cancelled = false;
    const g = (window as any).google;

    getGoogleMapsLoader()
      .importLibrary("maps")
      .then(() => {
        if (cancelled || !mapRef.current) return;
        const gm = (window as any).google.maps;

        const destination = { lat: destinationLat, lng: destinationLng };
        const driverPos =
          driverLat != null && driverLng != null
            ? { lat: driverLat, lng: driverLng }
            : null;

        const map = new gm.Map(mapRef.current, {
          center: destination,
          zoom: 13,
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        mapInstanceRef.current = map;

        // Clear old markers
        markersRef.current.forEach((m: any) => m.setMap(null));
        markersRef.current = [];

        // Destination marker
        const destMarker = new gm.Marker({
          position: destination,
          map,
          title: destinationLabel,
          icon: { url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png" },
        });
        markersRef.current.push(destMarker);

        // Driver marker
        if (driverPos) {
          const driverMarker = new gm.Marker({
            position: driverPos,
            map,
            title: driverLabel,
            icon: { url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png" },
          });
          markersRef.current.push(driverMarker);

          const bounds = new gm.LatLngBounds();
          bounds.extend(destination);
          bounds.extend(driverPos);
          map.fitBounds(bounds, 60);

          if (showRoute) {
            const directionsService = new gm.DirectionsService();
            const directionsRenderer = new gm.DirectionsRenderer({
              map,
              suppressMarkers: true,
              polylineOptions: { strokeColor: "#2563eb", strokeWeight: 4 },
            });
            directionsRendererRef.current = directionsRenderer;

            directionsService.route(
              {
                origin: driverPos,
                destination,
                travelMode: gm.TravelMode.DRIVING,
              },
              (result: any, status: string) => {
                if (status === "OK" && result) {
                  directionsRenderer.setDirections(result);
                }
              }
            );
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
      markersRef.current.forEach((m: any) => m.setMap(null));
      directionsRendererRef.current?.setMap(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinationLat, destinationLng, driverLat, driverLng, showRoute]);

  if (!isGoogleMapsConfigured()) {
    return (
      <div
        className="rounded-lg border-2 border-dashed border-muted-foreground/20 bg-muted/30 flex flex-col items-center justify-center gap-2"
        style={{ height }}
      >
        <Navigation className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground font-medium">Google Maps Not Configured</p>
        <p className="text-xs text-muted-foreground">
          Set <code className="bg-muted px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> to enable maps.
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
          <MapPin className="h-3 w-3" />
          <span>{destinationLat.toFixed(4)}, {destinationLng.toFixed(4)}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-lg border-2 border-dashed border-destructive/20 bg-destructive/5 flex items-center justify-center"
        style={{ height }}
      >
        <p className="text-sm text-destructive">Failed to load Google Maps.</p>
      </div>
    );
  }

  return <div ref={mapRef} className="rounded-lg" style={{ height }} />;
}
