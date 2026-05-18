/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { getGoogleMapsLoader, isGoogleMapsConfigured } from "@/lib/googleMaps";
import { Loader2, MapPin } from "lucide-react";

interface AddressAutocompleteProps {
  value: string;
  onChange: (address: string, lat: number | null, lng: number | null) => void;
  placeholder?: string;
  id?: string;
}

export default function AddressAutocomplete({
  value,
  onChange,
  placeholder = "Start typing an address…",
  id,
}: AddressAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<any>(null);
  const selectedPlaceRef = useRef<{ address: string; lat: number | null; lng: number | null } | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  // Sync external value changes (e.g. form reset) to the uncontrolled DOM input
  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== value) {
      inputRef.current.value = value || "";
    }
  }, [value]);

  useEffect(() => {
    if (!isGoogleMapsConfigured()) return;

    let cancelled = false;
    setLoading(true);

    getGoogleMapsLoader()
      .importLibrary("places")
      .then(() => {
        if (cancelled || !inputRef.current) return;

        const autocomplete = new (window as any).google.maps.places.Autocomplete(inputRef.current, {
          componentRestrictions: { country: "lk" },
          fields: ["formatted_address", "geometry"],
        });

        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          const formattedAddress = place.formatted_address || inputRef.current?.value || "";
          const lat = place.geometry?.location?.lat() ?? null;
          const lng = place.geometry?.location?.lng() ?? null;
          selectedPlaceRef.current = { address: formattedAddress, lat, lng };
          // Sync DOM value
          if (inputRef.current) inputRef.current.value = formattedAddress;
          onChange(formattedAddress, lat, lng);
        });

        autocompleteRef.current = autocomplete;
        setReady(true);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isGoogleMapsConfigured()) {
    return (
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value, null, null)}
        placeholder={placeholder}
      />
    );
  }

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        id={id}
        defaultValue={value}
        onChange={(e) => {
          // User is typing — clear any previous place selection
          selectedPlaceRef.current = null;
          onChange(e.target.value, null, null);
        }}
        onBlur={() => {
          const currentValue = inputRef.current?.value || "";
          const selected = selectedPlaceRef.current;
          if (selected && currentValue === selected.address) {
            onChange(currentValue, selected.lat, selected.lng);
          } else {
            onChange(currentValue, null, null);
          }
        }}
        placeholder={ready ? "Search for an address in Sri Lanka…" : placeholder}
        className="pr-8"
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : ready ? (
          <MapPin className="h-4 w-4 text-primary" />
        ) : null}
      </div>
    </div>
  );
}