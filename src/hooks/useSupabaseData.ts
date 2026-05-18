import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProducts, fetchActivePromotions, createProduct, updateProduct, deleteProduct } from "@/services/productService";
import { fetchCategories, createCategory, updateCategory, deleteCategory } from "@/services/categoryService";
import { fetchAllInventory, fetchInventoryByRdc, adjustStock, fetchTransfersByRdc, fetchTransactionsByRdc, createTransfer, updateTransferStatus } from "@/services/inventoryService";
import { fetchOrders, fetchOrdersByCustomer, fetchOrdersByRdc, fetchOrderById, fetchOrderItems, fetchAllOrderItems, createOrder, updateOrderStatus, updatePaymentStatus, processOrderPayment } from "@/services/orderService";
import { fetchDeliveries, fetchDeliveriesByDriver, fetchDeliveriesByRdc, fetchDeliveryById, createDelivery, updateDeliveryStatus } from "@/services/deliveryService";
import { fetchNotificationsForUser, markNotificationRead, markAllNotificationsRead, createNotification } from "@/services/notificationService";
import { fetchAllProfiles, fetchRdcs, toggleUserActive } from "@/services/profileService";
import { fetchPayments, fetchPaymentByOrder } from "@/services/paymentService";
import type { Product, Promotion, Order, OrderItem, DeliveryStatus, NotificationType } from "@/types";

// ── Products ──

export function useProducts() {
  return useQuery({ queryKey: ["products"], queryFn: fetchProducts });
}

export function useActivePromotions() {
  return useQuery({ queryKey: ["promotions"], queryFn: fetchActivePromotions });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (product: Parameters<typeof createProduct>[0]) => createProduct(product),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Product> }) => updateProduct(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

// ── Categories ──

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description: string }) => createCategory(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; description?: string } }) => updateCategory(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

// ── Inventory ──

export function useInventory() {
  return useQuery({ queryKey: ["inventory"], queryFn: fetchAllInventory });
}

export function useInventoryByRdc(rdcId: string) {
  return useQuery({
    queryKey: ["inventory", rdcId],
    queryFn: () => fetchInventoryByRdc(rdcId),
    enabled: !!rdcId,
  });
}

export function useTransfersByRdc(rdcId: string | undefined) {
  return useQuery({
    queryKey: ["transfers", rdcId],
    queryFn: () => fetchTransfersByRdc(rdcId!),
    enabled: !!rdcId,
  });
}

export function useAdjustInventory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, rdcId, quantity, note, createdBy }: { productId: string; rdcId: string; quantity: number; note: string; createdBy: string }) =>
      adjustStock(productId, rdcId, quantity, note, createdBy),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useTransactionsByRdc(rdcId: string | undefined) {
  return useQuery({
    queryKey: ["transactions", rdcId],
    queryFn: () => fetchTransactionsByRdc(rdcId!),
    enabled: !!rdcId,
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (transfer: Parameters<typeof createTransfer>[0]) => createTransfer(transfer),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export function useUpdateTransferStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ transferId, status, approvedBy }: { transferId: string; status: string; approvedBy?: string }) =>
      updateTransferStatus(transferId, status as any, approvedBy),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

// ── Orders ──

export function useOrders() {
  return useQuery({ queryKey: ["orders"], queryFn: fetchOrders });
}

export function useOrdersByCustomer(customerId: string | undefined) {
  return useQuery({
    queryKey: ["orders", "customer", customerId],
    queryFn: () => fetchOrdersByCustomer(customerId!),
    enabled: !!customerId,
  });
}

export function useOrdersByRdc(rdcId: string | undefined) {
  return useQuery({
    queryKey: ["orders", "rdc", rdcId],
    queryFn: () => fetchOrdersByRdc(rdcId!),
    enabled: !!rdcId,
  });
}

export function useOrderById(id: string | undefined) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => fetchOrderById(id!),
    enabled: !!id,
  });
}

export function useOrderItems(orderId: string | undefined) {
  return useQuery({
    queryKey: ["orderItems", orderId],
    queryFn: () => fetchOrderItems(orderId!),
    enabled: !!orderId,
  });
}

export function useAllOrderItems() {
  return useQuery({ queryKey: ["orderItems", "all"], queryFn: fetchAllOrderItems });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ order, items }: { order: Omit<Order, "id" | "createdAt" | "updatedAt">; items: Omit<OrderItem, "id" | "orderId">[] }) =>
      createOrder(order, items),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: Order["status"] }) => updateOrderStatus(orderId, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdatePaymentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: Order["paymentStatus"] }) => updatePaymentStatus(orderId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}

export function useProcessOrderPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, amount, currency }: { orderId: string; amount: number; currency?: string }) =>
      processOrderPayment(orderId, amount, currency),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["orders", variables.orderId] });
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ── Deliveries ──

export function useDeliveries() {
  return useQuery({ queryKey: ["deliveries"], queryFn: fetchDeliveries });
}

export function useDeliveriesByDriver(driverId: string | undefined) {
  return useQuery({
    queryKey: ["deliveries", "driver", driverId],
    queryFn: () => fetchDeliveriesByDriver(driverId!),
    enabled: !!driverId,
  });
}

export function useDeliveriesByRdc(rdcId: string | undefined) {
  return useQuery({
    queryKey: ["deliveries", "rdc", rdcId],
    queryFn: () => fetchDeliveriesByRdc(rdcId!),
    enabled: !!rdcId,
  });
}

export function useDeliveryById(id: string | undefined) {
  return useQuery({
    queryKey: ["deliveries", id],
    queryFn: () => fetchDeliveryById(id!),
    enabled: !!id,
  });
}

export function useCreateDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (delivery: Parameters<typeof createDelivery>[0]) => createDelivery(delivery),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deliveries"] }),
  });
}

export function useUpdateDeliveryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: DeliveryStatus; notes?: string }) => updateDeliveryStatus(id, status, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deliveries"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ── Payments ──

export function usePayments() {
  return useQuery({ queryKey: ["payments"], queryFn: fetchPayments });
}

export function usePaymentByOrder(orderId: string | undefined) {
  return useQuery({
    queryKey: ["payments", "order", orderId],
    queryFn: () => fetchPaymentByOrder(orderId!),
    enabled: !!orderId,
  });
}

// ── Notifications ──

export function useNotifications(userId: string | undefined) {
  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => fetchNotificationsForUser(userId!),
    enabled: !!userId,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => markAllNotificationsRead(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useCreateNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, title, message, type }: { userId: string; title: string; message: string; type: NotificationType }) =>
      createNotification(userId, title, message, type),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

// ── Profiles / Users ──

export function useAllProfiles() {
  return useQuery({ queryKey: ["profiles"], queryFn: fetchAllProfiles });
}

export function useRdcs() {
  return useQuery({ queryKey: ["rdcs"], queryFn: fetchRdcs });
}

export function useToggleUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) => toggleUserActive(userId, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profiles"] }),
  });
}

// ── Pricing helpers (works with fetched data) ──

export function getDiscountedPrice(
  product: Product,
  promotions: Promotion[]
): { original: number; discounted: number | null; promotion: Promotion | null } {
  const now = new Date().toISOString();
  const applicable = promotions.filter(
    (p) => p.isActive && p.productIds.includes(product.id) && p.startsAt <= now && p.endsAt >= now
  );
  if (applicable.length === 0) return { original: product.price, discounted: null, promotion: null };

  let best = product.price;
  let bestPromo: Promotion | null = null;
  for (const promo of applicable) {
    const price =
      promo.discountType === "percentage"
        ? product.price * (1 - promo.discountValue / 100)
        : product.price - promo.discountValue;
    if (price < best) {
      best = Math.max(0, price);
      bestPromo = promo;
    }
  }

  return {
    original: product.price,
    discounted: best < product.price ? Number(best.toFixed(2)) : null,
    promotion: bestPromo,
  };
}
