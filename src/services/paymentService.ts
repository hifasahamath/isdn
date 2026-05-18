import { supabase } from "@/lib/supabase";
import type { Payment } from "@/types";

export async function fetchPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapPayment);
}

export async function fetchPaymentByOrder(orderId: string): Promise<Payment | null> {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapPayment(data) : null;
}

function mapPayment(row: Record<string, unknown>): Payment {
  return {
    id: row.id as string,
    orderId: row.order_id as string,
    stripeSessionId: (row.stripe_session_id as string) || "",
    amount: Number(row.amount),
    currency: (row.currency as string) || "LKR",
    paymentMethod: (row.payment_method as string) || "",
    paymentStatus: row.payment_status as Payment["paymentStatus"],
    paidAt: (row.paid_at as string) || undefined,
    createdAt: row.created_at as string,
  };
}
