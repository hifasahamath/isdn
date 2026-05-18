import { create } from "zustand";
import type { Inventory, InventoryTransaction, StockTransfer } from "@/types";
import { INVENTORY, RDCS, PRODUCTS } from "@/data/seedData";

// Seed some sample transactions
const SEED_TRANSACTIONS: InventoryTransaction[] = [
  { id: "txn-001", productId: "prod-001", rdcId: "rdc-central", type: "stock_in", quantity: 50, referenceType: "purchase", referenceId: "po-100", note: "Monthly restock", createdAt: "2026-03-10T09:00:00Z", createdBy: "rdc-001" },
  { id: "txn-002", productId: "prod-003", rdcId: "rdc-central", type: "stock_out", quantity: 5, referenceType: "order", referenceId: "ord-001", note: "Order fulfillment", createdAt: "2026-03-10T10:00:00Z", createdBy: "rdc-001" },
  { id: "txn-003", productId: "prod-005", rdcId: "rdc-central", type: "adjustment", quantity: -3, referenceType: "damage", referenceId: "", note: "Damaged in warehouse", createdAt: "2026-03-12T11:00:00Z", createdBy: "rdc-001" },
  { id: "txn-004", productId: "prod-002", rdcId: "rdc-north", type: "transfer_out", quantity: 20, referenceType: "transfer", referenceId: "xfr-001", note: "Transfer to Central", createdAt: "2026-03-13T08:00:00Z", createdBy: "rdc-001" },
  { id: "txn-005", productId: "prod-002", rdcId: "rdc-central", type: "transfer_in", quantity: 20, referenceType: "transfer", referenceId: "xfr-001", note: "Received from North", createdAt: "2026-03-13T14:00:00Z", createdBy: "rdc-001" },
];

const SEED_TRANSFERS: StockTransfer[] = [
  { id: "xfr-001", productId: "prod-002", fromRdcId: "rdc-north", toRdcId: "rdc-central", quantity: 20, status: "completed", requestedBy: "rdc-001", approvedBy: "admin-001", createdAt: "2026-03-13T08:00:00Z", updatedAt: "2026-03-13T14:00:00Z" },
  { id: "xfr-002", productId: "prod-008", fromRdcId: "rdc-central", toRdcId: "rdc-south", quantity: 15, status: "in_transit", requestedBy: "rdc-001", createdAt: "2026-03-14T06:00:00Z", updatedAt: "2026-03-14T06:00:00Z" },
  { id: "xfr-003", productId: "prod-010", fromRdcId: "rdc-east", toRdcId: "rdc-west", quantity: 10, status: "requested", requestedBy: "rdc-001", createdAt: "2026-03-14T07:00:00Z", updatedAt: "2026-03-14T07:00:00Z" },
];

interface InventoryStore {
  inventory: Inventory[];
  transactions: InventoryTransaction[];
  transfers: StockTransfer[];

  getInventoryByRdc: (rdcId: string) => Inventory[];
  getInventoryForProduct: (productId: string) => Inventory[];
  getLowStockItems: (rdcId?: string) => Inventory[];

  adjustStock: (productId: string, rdcId: string, quantity: number, note: string, createdBy: string) => void;
  addTransaction: (txn: InventoryTransaction) => void;

  createTransfer: (transfer: StockTransfer) => void;
  updateTransferStatus: (transferId: string, status: StockTransfer["status"], approvedBy?: string) => void;
  getTransfersByRdc: (rdcId: string) => StockTransfer[];
}

export const useInventoryStore = create<InventoryStore>((set, get) => ({
  inventory: [...INVENTORY],
  transactions: [...SEED_TRANSACTIONS],
  transfers: [...SEED_TRANSFERS],

  getInventoryByRdc: (rdcId) =>
    get().inventory.filter((i) => i.rdcId === rdcId),

  getInventoryForProduct: (productId) =>
    get().inventory.filter((i) => i.productId === productId),

  getLowStockItems: (rdcId) =>
    get().inventory.filter(
      (i) => i.quantityAvailable <= i.reorderLevel && (!rdcId || i.rdcId === rdcId)
    ),

  adjustStock: (productId, rdcId, quantity, note, createdBy) => {
    const now = new Date().toISOString();
    const txn: InventoryTransaction = {
      id: `txn-${Date.now()}`,
      productId,
      rdcId,
      type: "adjustment",
      quantity,
      referenceType: "manual",
      referenceId: "",
      note,
      createdAt: now,
      createdBy,
    };
    set((state) => ({
      inventory: state.inventory.map((inv) =>
        inv.productId === productId && inv.rdcId === rdcId
          ? { ...inv, quantityAvailable: Math.max(0, inv.quantityAvailable + quantity), updatedAt: now }
          : inv
      ),
      transactions: [txn, ...state.transactions],
    }));
  },

  addTransaction: (txn) =>
    set((state) => ({ transactions: [txn, ...state.transactions] })),

  createTransfer: (transfer) =>
    set((state) => ({ transfers: [transfer, ...state.transfers] })),

  updateTransferStatus: (transferId, status, approvedBy) =>
    set((state) => ({
      transfers: state.transfers.map((t) =>
        t.id === transferId
          ? { ...t, status, approvedBy: approvedBy || t.approvedBy, updatedAt: new Date().toISOString() }
          : t
      ),
    })),

  getTransfersByRdc: (rdcId) =>
    get().transfers.filter((t) => t.fromRdcId === rdcId || t.toRdcId === rdcId),
}));
