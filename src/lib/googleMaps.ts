import { Loader } from "@googlemaps/js-api-loader";

let loaderInstance: Loader | null = null;

export function getGoogleMapsLoader(): Loader {
  if (!loaderInstance) {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;
    if (!apiKey) {
      console.warn("VITE_GOOGLE_MAPS_API_KEY is not set. Google Maps features will be disabled.");
    }
    loaderInstance = new Loader({
      apiKey: apiKey || "",
      version: "weekly",
      libraries: ["places", "geometry"],
    });
  }
  return loaderInstance;
}

export function isGoogleMapsConfigured(): boolean {
  return !!import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
}
