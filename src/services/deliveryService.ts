import { supabase } from "@/lib/supabase";
import type { Delivery, DeliveryStatus } from "@/types";

export async function fetchDeliveries(): Promise<Delivery[]> {
  const { data, error } = await supabase
    .from("deliveries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapDelivery);
}

export async function fetchDeliveriesByRdc(rdcId: string): Promise<Delivery[]> {
  const { data, error } = await supabase
    .from("deliveries")
    .select("*")
    .eq("rdc_id", rdcId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapDelivery);
}

export async function fetchDeliveriesByDriver(driverId: string): Promise<Delivery[]> {
  const { data, error } = await supabase
    .from("deliveries")
    .select("*")
    .eq("driver_id", driverId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapDelivery);
}

export async function fetchDeliveryById(id: string): Promise<Delivery | null> {
  const { data, error } = await supabase
    .from("deliveries")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return mapDelivery(data);
}

export async function fetchDeliveriesByOrder(orderId: string): Promise<Delivery[]> {
  const { data, error } = await supabase
    .from("deliveries")
    .select("*")
    .eq("order_id", orderId);
  if (error) throw error;
  return (data ?? []).map(mapDelivery);
}

export async function createDelivery(delivery: Omit<Delivery, "id" | "createdAt" | "updatedAt">): Promise<Delivery> {
  const { data, error } = await supabase
    .from("deliveries")
    .insert({
      order_id: delivery.orderId,
      rdc_id: delivery.rdcId,
      driver_id: delivery.driverId,
      driver_name: delivery.driverName,
      vehicle_number: delivery.vehicleNumber,
      delivery_status: delivery.deliveryStatus,
      current_lat: delivery.currentLat,
      current_lng: delivery.currentLng,
      eta: delivery.eta,
      proof_image_url: delivery.proofImageUrl,
      notes: delivery.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return mapDelivery(data);
}

export async function updateDeliveryStatus(id: string, status: DeliveryStatus, notes?: string) {
  const { error: rpcError } = await supabase.rpc("update_delivery_status_and_sync_order", {
    p_delivery_id: id,
    p_status: status,
    p_notes: notes ?? null,
  });

  if (!rpcError) {
    return;
  }

  if (!isMissingRpcError(rpcError) && !isEnumCastError(rpcError)) {
    throw rpcError;
  }

  // Fallback: update non-enum fields first, then use raw SQL for the enum column
  const metaUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (notes !== undefined) metaUpdates.notes = notes;

  await supabase.from("deliveries").update(metaUpdates).eq("id", id);

  // Update the enum column via a tiny security-definer helper
  // If that helper doesn't exist either, create it inline
  const { error: castErr } = await supabase.rpc("set_delivery_status", {
    p_id: id,
    p_status: status,
  } as any);

  if (castErr) {
    // Absolute last resort: direct PostgREST update (may work on some Supabase versions)
    const { error: directErr } = await supabase
      .from("deliveries")
      .update({ delivery_status: status } as any)
      .eq("id", id);
    if (directErr) throw directErr;
  }

  // Fetch order_id for sync
  const { data: delRow } = await supabase
    .from("deliveries")
    .select("order_id")
    .eq("id", id)
    .maybeSingle();

  // Sync delivery status to the parent order
  if (delRow?.order_id) {
    const orderUpdates: Record<string, unknown> = {
      delivery_status: status,
      updated_at: new Date().toISOString(),
    };
    if (status === "out_for_delivery") {
      orderUpdates.status = "out_for_delivery";
    } else if (status === "delivered") {
      orderUpdates.status = "delivered";
    }

    const { error: orderError } = await supabase
      .from("orders")
      .update(orderUpdates)
      .eq("id", delRow.order_id);
    if (orderError) throw orderError;
  }
}

function isMissingRpcError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST202" ||
    (error.message ?? "").includes("Could not find the function public.update_delivery_status_and_sync_order")
  );
}

function isEnumCastError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (error.message ?? "").includes("is of type delivery_status but expression is of type text");
}

export async function updateDeliveryLocation(id: string, lat: number, lng: number) {
  const { error } = await supabase
    .from("deliveries")
    .update({ current_lat: lat, current_lng: lng, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

// ── Proof of Delivery Upload ──

export async function uploadProofOfDelivery(
  deliveryId: string,
  file: File
): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${deliveryId}/proof_${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("proof-of-delivery")
    .upload(filePath, file, { upsert: true });
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage
    .from("proof-of-delivery")
    .getPublicUrl(filePath);

  const publicUrl = urlData.publicUrl;

  const { error: updateError } = await supabase
    .from("deliveries")
    .update({ proof_image_url: publicUrl, updated_at: new Date().toISOString() })
    .eq("id", deliveryId);
  if (updateError) throw updateError;

  return publicUrl;
}

// ── Mapper ──

function mapDelivery(row: Record<string, unknown>): Delivery {
  return {
    id: row.id as string,
    orderId: row.order_id as string,
    rdcId: row.rdc_id as string,
    driverId: (row.driver_id as string) || undefined,
    driverName: row.driver_name as string,
    vehicleNumber: row.vehicle_number as string,
    deliveryStatus: row.delivery_status as DeliveryStatus,
    currentLat: row.current_lat != null ? Number(row.current_lat) : undefined,
    currentLng: row.current_lng != null ? Number(row.current_lng) : undefined,
    eta: (row.eta as string) || undefined,
    proofImageUrl: (row.proof_image_url as string) || undefined,
    notes: row.notes as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}
