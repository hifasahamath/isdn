import { supabase } from "@/lib/supabase";
import type { Order, OrderItem } from "@/types";

export interface ProcessOrderPaymentResult {
  orderId: string;
  paymentStatus: Order["paymentStatus"];
  alreadyPaid: boolean;
}

export async function fetchOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapOrder);
}

export async function fetchOrdersByCustomer(customerId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapOrder);
}

export async function fetchOrdersByRdc(rdcId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("rdc_id", rdcId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapOrder);
}

export async function fetchOrderById(id: string): Promise<Order | null> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return mapOrder(data);
}

export async function fetchOrderItems(orderId: string): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId);
  if (error) throw error;
  return (data ?? []).map(mapOrderItem);
}

export async function fetchAllOrderItems(): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select("*");
  if (error) throw error;
  return (data ?? []).map(mapOrderItem);
}

export async function createOrder(order: Omit<Order, "id" | "createdAt" | "updatedAt">, items: Omit<OrderItem, "id" | "orderId">[]): Promise<Order> {
  const { data: orderData, error: orderErr } = await supabase
    .from("orders")
    .insert({
      customer_id: order.customerId,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      rdc_id: order.rdcId,
      status: order.status,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery_fee: order.deliveryFee,
      total: order.total,
      payment_status: order.paymentStatus,
      delivery_status: order.deliveryStatus,
      delivery_address: order.deliveryAddress,
      delivery_lat: order.deliveryLat ?? null,
      delivery_lng: order.deliveryLng ?? null,
      estimated_delivery_date: order.estimatedDeliveryDate,
    })
    .select()
    .single();
  if (orderErr) throw orderErr;

  const orderId = orderData.id;

  if (items.length > 0) {
    const { error: itemsErr } = await supabase.from("order_items").insert(
      items.map((item) => ({
        order_id: orderId,
        product_id: item.productId,
        product_name: item.productName,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        line_total: item.lineTotal,
      }))
    );
    if (itemsErr) throw itemsErr;
  }

  return mapOrder(orderData);
}

export async function updateOrderStatus(orderId: string, status: Order["status"]) {
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId);
  if (error) throw error;
}

export async function updatePaymentStatus(orderId: string, status: Order["paymentStatus"]) {
  const { data, error } = await supabase
    .from("orders")
    .update({ payment_status: status, updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Payment status update was not permitted for this order.");
}

export async function processOrderPayment(
  orderId: string,
  amount: number,
  currency = "LKR"
): Promise<ProcessOrderPaymentResult> {
  const stripeSessionId = `cs_test_${Date.now()}`;

  const { data: rpcResult, error: rpcError } = await supabase.rpc("process_order_payment", {
    p_order_id: orderId,
    p_amount: amount,
    p_currency: currency,
    p_payment_method: "card",
    p_stripe_session_id: stripeSessionId,
  });

  if (!rpcError) {
    const payload = (Array.isArray(rpcResult) ? rpcResult[0] : rpcResult) as Record<string, unknown> | null;
    return {
      orderId,
      paymentStatus: "paid",
      alreadyPaid: Boolean(payload?.already_paid),
    };
  }

  if (!isMissingRpcError(rpcError)) {
    throw rpcError;
  }

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .in("payment_status", ["unpaid", "pending"])
    .select("id,total")
    .maybeSingle();

  if (updateError) throw updateError;

  if (!updatedOrder) {
    const { data: existingOrder, error: existingErr } = await supabase
      .from("orders")
      .select("id,payment_status")
      .eq("id", orderId)
      .maybeSingle();

    if (existingErr) throw existingErr;
    if (!existingOrder) throw new Error("Order not found or not accessible.");
    if (existingOrder.payment_status === "paid") {
      return { orderId, paymentStatus: "paid", alreadyPaid: true };
    }
    throw new Error("Payment update was blocked by database permissions.");
  }

  try {
    await upsertPaymentRecord(orderId, Number(updatedOrder.total ?? amount), currency, stripeSessionId);
  } catch (paymentErr) {
    console.error("Payment row sync failed after order payment update:", paymentErr);
  }

  return { orderId, paymentStatus: "paid", alreadyPaid: false };
}

function isMissingRpcError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST202" ||
    (error.message ?? "").includes("Could not find the function public.process_order_payment")
  );
}

async function upsertPaymentRecord(
  orderId: string,
  amount: number,
  currency: string,
  stripeSessionId: string
) {
  const now = new Date().toISOString();

  const { data: existing, error: existingError } = await supabase
    .from("payments")
    .select("id")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingError) throw existingError;

  const payload = {
    amount,
    currency,
    payment_method: "card",
    payment_status: "paid",
    paid_at: now,
    stripe_session_id: stripeSessionId,
  };

  if (existing?.id) {
    const { error } = await supabase
      .from("payments")
      .update(payload)
      .eq("id", existing.id);
    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from("payments")
    .insert({
      order_id: orderId,
      ...payload,
    });
  if (error) throw error;
}

// ── Mappers ──

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: row.id as string,
    customerId: row.customer_id as string,
    customerName: row.customer_name as string,
    customerEmail: row.customer_email as string,
    rdcId: row.rdc_id as string,
    status: row.status as Order["status"],
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    paymentStatus: row.payment_status as Order["paymentStatus"],
    deliveryStatus: row.delivery_status as Order["deliveryStatus"],
    deliveryAddress: row.delivery_address as string,
    deliveryLat: row.delivery_lat != null ? Number(row.delivery_lat) : undefined,
    deliveryLng: row.delivery_lng != null ? Number(row.delivery_lng) : undefined,
    estimatedDeliveryDate: row.estimated_delivery_date as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapOrderItem(row: Record<string, unknown>): OrderItem {
  return {
    id: row.id as string,
    orderId: row.order_id as string,
    productId: row.product_id as string,
    productName: row.product_name as string,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
  };
}
