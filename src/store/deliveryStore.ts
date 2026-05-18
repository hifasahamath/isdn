import { create } from "zustand";
import type { Delivery, DeliveryStatus } from "@/types";
import { DELIVERIES } from "@/data/seedData";

const SEED_DELIVERIES: Delivery[] = [
  ...DELIVERIES,
  {
    id: "del-002", orderId: "ord-002", rdcId: "rdc-central", driverId: "drv-001", driverName: "Marcus Bennett",
    vehicleNumber: "ISL-4521", deliveryStatus: "assigned", currentLat: 18.0060, currentLng: -76.7936,
    eta: "2026-03-16T14:00:00Z", proofImageUrl: "", notes: "Awaiting dispatch",
    createdAt: "2026-03-14T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    id: "del-003", orderId: "ord-003", rdcId: "rdc-central", driverId: "drv-001", driverName: "Marcus Bennett",
    vehicleNumber: "ISL-4521", deliveryStatus: "pending", currentLat: undefined, currentLng: undefined,
    eta: "2026-03-18T12:00:00Z", proofImageUrl: "", notes: "",
    createdAt: "2026-03-14T09:00:00Z", updatedAt: "2026-03-14T09:00:00Z",
  },
  {
    id: "del-004", orderId: "", rdcId: "rdc-north", driverId: "drv-002", driverName: "Lisa Chen",
    vehicleNumber: "ISL-2233", deliveryStatus: "out_for_delivery", currentLat: 18.4700, currentLng: -77.9200,
    eta: "2026-03-14T16:00:00Z", proofImageUrl: "", notes: "En route to Northport",
    createdAt: "2026-03-14T06:00:00Z", updatedAt: "2026-03-14T12:00:00Z",
  },
  {
    id: "del-005", orderId: "", rdcId: "rdc-south", driverId: "drv-003", driverName: "Sam Torres",
    vehicleNumber: "ISL-5566", deliveryStatus: "delivered", currentLat: 17.9700, currentLng: -76.8400,
    eta: "2026-03-14T10:00:00Z", proofImageUrl: "", notes: "Signed by receiver",
    createdAt: "2026-03-13T07:00:00Z", updatedAt: "2026-03-14T10:30:00Z",
  },
  {
    id: "del-006", orderId: "", rdcId: "rdc-central", driverId: "drv-001", driverName: "Marcus Bennett",
    vehicleNumber: "ISL-4521", deliveryStatus: "failed",
    notes: "Customer not available — gate locked",
    createdAt: "2026-03-13T08:00:00Z", updatedAt: "2026-03-13T15:00:00Z",
  },
];

interface DeliveryStore {
  deliveries: Delivery[];
  getDeliveryById: (id: string) => Delivery | undefined;
  getDeliveriesByRdc: (rdcId: string) => Delivery[];
  getDeliveriesByDriver: (driverId: string) => Delivery[];
  getDeliveriesForCustomerOrder: (orderId: string) => Delivery[];
  updateDeliveryStatus: (id: string, status: DeliveryStatus, notes?: string) => void;
  updateDeliveryLocation: (id: string, lat: number, lng: number) => void;
  addDelivery: (delivery: Delivery) => void;
}

export const useDeliveryStore = create<DeliveryStore>((set, get) => ({
  deliveries: [...SEED_DELIVERIES],

  getDeliveryById: (id) => get().deliveries.find((d) => d.id === id),

  getDeliveriesByRdc: (rdcId) =>
    get().deliveries.filter((d) => d.rdcId === rdcId),

  getDeliveriesByDriver: (driverId) =>
    get().deliveries.filter((d) => d.driverId === driverId),

  getDeliveriesForCustomerOrder: (orderId) =>
    get().deliveries.filter((d) => d.orderId === orderId),

  updateDeliveryStatus: (id, status, notes) =>
    set((state) => ({
      deliveries: state.deliveries.map((d) =>
        d.id === id
          ? { ...d, deliveryStatus: status, notes: notes ?? d.notes, updatedAt: new Date().toISOString() }
          : d
      ),
    })),

  updateDeliveryLocation: (id, lat, lng) =>
    set((state) => ({
      deliveries: state.deliveries.map((d) =>
        d.id === id ? { ...d, currentLat: lat, currentLng: lng, updatedAt: new Date().toISOString() } : d
      ),
    })),

  addDelivery: (delivery) =>
    set((state) => ({ deliveries: [delivery, ...state.deliveries] })),
}));
