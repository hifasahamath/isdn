import { supabase } from "@/lib/supabase";
import type { Product, Promotion } from "@/types";

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapProduct);
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return mapProduct(data);
}

export async function fetchActivePromotions(): Promise<Promotion[]> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .lte("starts_at", now)
    .gte("ends_at", now);
  if (error) throw error;
  return (data ?? []).map(mapPromotion);
}

export async function createProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: product.name,
      sku: product.sku,
      category_id: product.categoryId,
      brand: product.brand,
      price: product.price,
      description: product.description,
      image_url: product.imageUrl,
      is_active: product.isActive,
    })
    .select()
    .single();
  if (error) throw error;

  const created = mapProduct(data);

  // Initialize inventory rows for all RDCs (frontend fallback if DB trigger is missing)
  try {
    const { data: rdcs } = await supabase.from("rdcs").select("id");
    if (rdcs && rdcs.length > 0) {
      const rows = rdcs.map((r: { id: string }) => ({
        product_id: created.id,
        rdc_id: r.id,
        quantity_available: 0,
        reorder_level: 20,
      }));
      await supabase.from("inventory").upsert(rows, { onConflict: "product_id,rdc_id", ignoreDuplicates: true });
    }
  } catch {
    // Non-fatal: DB trigger should handle this
    console.warn("Failed to initialize inventory rows from frontend; DB trigger should handle it.");
  }

  return created;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  const mapped: Record<string, unknown> = {};
  if (updates.name !== undefined) mapped.name = updates.name;
  if (updates.sku !== undefined) mapped.sku = updates.sku;
  if (updates.categoryId !== undefined) mapped.category_id = updates.categoryId;
  if (updates.brand !== undefined) mapped.brand = updates.brand;
  if (updates.price !== undefined) mapped.price = updates.price;
  if (updates.description !== undefined) mapped.description = updates.description;
  if (updates.imageUrl !== undefined) mapped.image_url = updates.imageUrl;
  if (updates.isActive !== undefined) mapped.is_active = updates.isActive;
  mapped.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("products")
    .update(mapped)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return mapProduct(data);
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

// ── Mappers (snake_case DB → camelCase frontend) ──

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    name: row.name as string,
    sku: row.sku as string,
    categoryId: row.category_id as string,
    brand: row.brand as string,
    price: Number(row.price),
    description: row.description as string,
    imageUrl: row.image_url as string,
    isActive: row.is_active as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapPromotion(row: Record<string, unknown>): Promotion {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    productIds: row.product_ids as string[],
    discountType: row.discount_type as "percentage" | "fixed",
    discountValue: Number(row.discount_value),
    startsAt: row.starts_at as string,
    endsAt: row.ends_at as string,
    isActive: row.is_active as boolean,
  };
}
