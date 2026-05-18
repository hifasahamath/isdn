// ── Enums ──

export type UserRole = "admin" | "rdc_staff" | "logistics" | "driver" | "customer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export type DeliveryStatus = "pending" | "assigned" | "out_for_delivery" | "delivered" | "failed";

export type DiscountType = "percentage" | "fixed";

export type InventoryTransactionType = "stock_in" | "stock_out" | "adjustment" | "transfer_in" | "transfer_out";

export type StockTransferStatus = "requested" | "approved" | "in_transit" | "completed" | "rejected";

export type NotificationType = "order" | "payment" | "delivery" | "stock" | "system";

// ── Firestore Collection Interfaces ──

export interface User {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  retailerName?: string;
  assignedRdcId?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface RDC {
  id: string;
  name: string;
  province: string;
  address: string;
  contactNumber: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  brand: string;
  price: number;
  description: string;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  productIds: string[];
  discountType: DiscountType;
  discountValue: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface Inventory {
  id: string;
  productId: string;
  rdcId: string;
  quantityAvailable: number;
  reorderLevel: number;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  rdcId: string;
  type: InventoryTransactionType;
  quantity: number;
  referenceType: string;
  referenceId: string;
  note: string;
  createdAt: string;
  createdBy: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  rdcId: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  deliveryAddress: string;
  deliveryLat?: number;
  deliveryLng?: number;
  estimatedDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Delivery {
  id: string;
  orderId: string;
  rdcId: string;
  driverId?: string;
  driverName: string;
  vehicleNumber: string;
  deliveryStatus: DeliveryStatus;
  currentLat?: number;
  currentLng?: number;
  eta?: string;
  proofImageUrl?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  stripeSessionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface StockTransfer {
  id: string;
  productId: string;
  fromRdcId: string;
  toRdcId: string;
  quantity: number;
  status: StockTransferStatus;
  requestedBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface AnalyticsSummary {
  id: string;
  type: "dailySales" | "monthlyOrders" | "lowStockSummary" | "deliverySummary";
  data: Record<string, unknown>;
  updatedAt: string;
}

// ── Cart ──

export interface CartItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}
