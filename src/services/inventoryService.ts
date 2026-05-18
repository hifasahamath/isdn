import { supabase } from "@/lib/supabase";
import type { Inventory, InventoryTransaction, StockTransfer } from "@/types";

export async function fetchInventoryByRdc(rdcId: string): Promise<Inventory[]> {
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .eq("rdc_id", rdcId);
  if (error) throw error;
  return (data ?? []).map(mapInventory);
}

export async function fetchAllInventory(): Promise<Inventory[]> {
  const { data, error } = await supabase.from("inventory").select("*");
  if (error) throw error;
  return (data ?? []).map(mapInventory);
}

export async function fetchInventoryForProduct(productId: string): Promise<Inventory[]> {
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .eq("product_id", productId);
  if (error) throw error;
  return (data ?? []).map(mapInventory);
}

export async function adjustStock(
  productId: string,
  rdcId: string,
  quantity: number,
  note: string,
  createdBy: string
) {
  // Upsert: create inventory row if it doesn't exist, then adjust
  const { data: inv } = await supabase
    .from("inventory")
    .select("id, quantity_available")
    .eq("product_id", productId)
    .eq("rdc_id", rdcId)
    .maybeSingle();

  if (inv) {
    // Update existing row
    const newQty = Math.max(0, inv.quantity_available + quantity);
    const { error: updateErr } = await supabase
      .from("inventory")
      .update({ quantity_available: newQty, updated_at: new Date().toISOString() })
      .eq("id", inv.id);
    if (updateErr) throw updateErr;
  } else {
    // Create new inventory row
    const newQty = Math.max(0, quantity);
    const { error: insertErr } = await supabase
      .from("inventory")
      .insert({
        product_id: productId,
        rdc_id: rdcId,
        quantity_available: newQty,
        reorder_level: 20,
      });
    if (insertErr) throw insertErr;
  }

  // Record transaction
  const { error: txnErr } = await supabase.from("inventory_transactions").insert({
    product_id: productId,
    rdc_id: rdcId,
    type: "adjustment",
    quantity,
    reference_type: "manual",
    reference_id: "",
    note,
    created_by: createdBy,
  });
  if (txnErr) throw txnErr;
}

export async function fetchTransactionsByRdc(rdcId: string): Promise<InventoryTransaction[]> {
  const { data, error } = await supabase
    .from("inventory_transactions")
    .select("*")
    .eq("rdc_id", rdcId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapTransaction);
}

export async function fetchTransfersByRdc(rdcId: string): Promise<StockTransfer[]> {
  const { data, error } = await supabase
    .from("stock_transfers")
    .select("*")
    .or(`from_rdc_id.eq.${rdcId},to_rdc_id.eq.${rdcId}`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapTransfer);
}

export async function createTransfer(transfer: Omit<StockTransfer, "id" | "createdAt" | "updatedAt">): Promise<StockTransfer> {
  const { data, error } = await supabase
    .from("stock_transfers")
    .insert({
      product_id: transfer.productId,
      from_rdc_id: transfer.fromRdcId,
      to_rdc_id: transfer.toRdcId,
      quantity: transfer.quantity,
      status: transfer.status,
      requested_by: transfer.requestedBy,
      approved_by: transfer.approvedBy,
    })
    .select()
    .single();
  if (error) throw error;
  return mapTransfer(data);
}

export async function updateTransferStatus(
  transferId: string,
  status: StockTransfer["status"],
  approvedBy?: string
) {
  const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (approvedBy) updates.approved_by = approvedBy;

  const { error } = await supabase
    .from("stock_transfers")
    .update(updates)
    .eq("id", transferId);
  if (error) throw error;

  // When completing a transfer, actually move the stock
  if (status === "completed") {
    // Fetch the transfer details
    const { data: transfer, error: fetchErr } = await supabase
      .from("stock_transfers")
      .select("*")
      .eq("id", transferId)
      .single();
    if (fetchErr || !transfer) throw fetchErr || new Error("Transfer not found");

    const productId = transfer.product_id as string;
    const fromRdcId = transfer.from_rdc_id as string;
    const toRdcId = transfer.to_rdc_id as string;
    const qty = Number(transfer.quantity);

    // Decrease source inventory
    const { data: srcInv } = await supabase
      .from("inventory")
      .select("id, quantity_available")
      .eq("product_id", productId)
      .eq("rdc_id", fromRdcId)
      .maybeSingle();

    if (srcInv) {
      await supabase
        .from("inventory")
        .update({
          quantity_available: Math.max(0, srcInv.quantity_available - qty),
          updated_at: new Date().toISOString(),
        })
        .eq("id", srcInv.id);
    }

    // Increase destination inventory (upsert)
    const { data: dstInv } = await supabase
      .from("inventory")
      .select("id, quantity_available")
      .eq("product_id", productId)
      .eq("rdc_id", toRdcId)
      .maybeSingle();

    if (dstInv) {
      await supabase
        .from("inventory")
        .update({
          quantity_available: dstInv.quantity_available + qty,
          updated_at: new Date().toISOString(),
        })
        .eq("id", dstInv.id);
    } else {
      await supabase
        .from("inventory")
        .insert({
          product_id: productId,
          rdc_id: toRdcId,
          quantity_available: qty,
          reorder_level: 20,
        });
    }
  }
}

// ── Mappers ──

function mapInventory(row: Record<string, unknown>): Inventory {
  return {
    id: row.id as string,
    productId: row.product_id as string,
    rdcId: row.rdc_id as string,
    quantityAvailable: Number(row.quantity_available),
    reorderLevel: Number(row.reorder_level),
    updatedAt: row.updated_at as string,
  };
}

function mapTransaction(row: Record<string, unknown>): InventoryTransaction {
  return {
    id: row.id as string,
    productId: row.product_id as string,
    rdcId: row.rdc_id as string,
    type: row.type as InventoryTransaction["type"],
    quantity: Number(row.quantity),
    referenceType: row.reference_type as string,
    referenceId: row.reference_id as string,
    note: row.note as string,
    createdAt: row.created_at as string,
    createdBy: row.created_by as string,
  };
}

function mapTransfer(row: Record<string, unknown>): StockTransfer {
  return {
    id: row.id as string,
    productId: row.product_id as string,
    fromRdcId: row.from_rdc_id as string,
    toRdcId: row.to_rdc_id as string,
    quantity: Number(row.quantity),
    status: row.status as StockTransfer["status"],
    requestedBy: row.requested_by as string,
    approvedBy: (row.approved_by as string) || undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}
