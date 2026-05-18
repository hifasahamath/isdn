-- =============================================================
-- Auto-initialize inventory rows when a new product is created
-- =============================================================
-- Run this in the Supabase SQL Editor.
--
-- This trigger automatically creates inventory rows (qty 0)
-- for every existing RDC whenever a product is inserted.
-- =============================================================

CREATE OR REPLACE FUNCTION public.initialize_product_inventory()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.inventory (product_id, rdc_id, quantity_available, reorder_level)
  SELECT NEW.id, r.id, 0, 20
  FROM public.rdcs r
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop if exists to allow re-run
DROP TRIGGER IF EXISTS on_product_created ON public.products;

CREATE TRIGGER on_product_created
  AFTER INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_product_inventory();

-- Also backfill: create missing inventory rows for any existing products
INSERT INTO public.inventory (product_id, rdc_id, quantity_available, reorder_level)
SELECT p.id, r.id, 0, 20
FROM public.products p
CROSS JOIN public.rdcs r
WHERE NOT EXISTS (
  SELECT 1 FROM public.inventory i
  WHERE i.product_id = p.id AND i.rdc_id = r.id
);

-- Ensure realtime is enabled for inventory and products
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE products;
