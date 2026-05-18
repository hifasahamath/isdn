import { create } from "zustand";
import type { Payment, PaymentStatus } from "@/types";

const SEED_PAYMENTS: Payment[] = [
  {
    id: "pay-001", orderId: "ord-001", stripeSessionId: "cs_test_abc123",
    amount: 21.46, currency: "LKR", paymentMethod: "card",
    paymentStatus: "paid", paidAt: "2026-03-08T10:30:00Z", createdAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "pay-002", orderId: "ord-002", stripeSessionId: "cs_test_def456",
    amount: 27.96, currency: "LKR", paymentMethod: "card",
    paymentStatus: "paid", paidAt: "2026-03-13T09:15:00Z", createdAt: "2026-03-13T09:00:00Z",
  },
  {
    id: "pay-003", orderId: "ord-003", stripeSessionId: "",
    amount: 13.98, currency: "LKR", paymentMethod: "",
    paymentStatus: "unpaid", createdAt: "2026-03-14T07:00:00Z",
  },
];

interface PaymentStore {
  payments: Payment[];
  getPaymentByOrderId: (orderId: string) => Payment | undefined;
  getPaymentById: (id: string) => Payment | undefined;
  addPayment: (payment: Payment) => void;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, paidAt?: string) => void;
  simulateStripeCheckout: (orderId: string, amount: number) => Payment;
  simulateStripeSuccess: (paymentId: string) => void;
}

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  payments: [...SEED_PAYMENTS],

  getPaymentByOrderId: (orderId) =>
    get().payments.find((p) => p.orderId === orderId),

  getPaymentById: (id) =>
    get().payments.find((p) => p.id === id),

  addPayment: (payment) =>
    set((state) => ({ payments: [payment, ...state.payments] })),

  updatePaymentStatus: (paymentId, status, paidAt) =>
    set((state) => ({
      payments: state.payments.map((p) =>
        p.id === paymentId ? { ...p, paymentStatus: status, paidAt: paidAt ?? p.paidAt } : p
      ),
    })),

  simulateStripeCheckout: (orderId, amount) => {
    const existing = get().getPaymentByOrderId(orderId);
    if (existing) return existing;

    const payment: Payment = {
      id: `pay-${Date.now()}`,
      orderId,
      stripeSessionId: `cs_test_${Date.now()}`,
      amount,
      currency: "LKR",
      paymentMethod: "card",
      paymentStatus: "pending",
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ payments: [payment, ...state.payments] }));
    return payment;
  },

  simulateStripeSuccess: (paymentId) => {
    const now = new Date().toISOString();
    set((state) => ({
      payments: state.payments.map((p) =>
        p.id === paymentId ? { ...p, paymentStatus: "paid", paidAt: now, paymentMethod: "card" } : p
      ),
    }));
  },
}));
