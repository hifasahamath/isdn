import { create } from "zustand";
import type { Order, OrderItem } from "@/types";
import { ORDERS, ORDER_ITEMS } from "@/data/seedData";

interface OrderStore {
  orders: Order[];
  orderItems: OrderItem[];
  addOrder: (order: Order, items: OrderItem[]) => void;
  getOrderById: (id: string) => Order | undefined;
  getOrdersByCustomer: (customerId: string) => Order[];
  getItemsForOrder: (orderId: string) => OrderItem[];
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  updatePaymentStatus: (orderId: string, status: Order["paymentStatus"]) => void;
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [...ORDERS],
  orderItems: [...ORDER_ITEMS],

  addOrder: (order, items) =>
    set((state) => ({
      orders: [order, ...state.orders],
      orderItems: [...state.orderItems, ...items],
    })),

  getOrderById: (id) => get().orders.find((o) => o.id === id),

  getOrdersByCustomer: (customerId) =>
    get()
      .orders.filter((o) => o.customerId === customerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

  getItemsForOrder: (orderId) => get().orderItems.filter((i) => i.orderId === orderId),

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
      ),
    })),

  updatePaymentStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: status, updatedAt: new Date().toISOString() } : o
      ),
    })),
}));
