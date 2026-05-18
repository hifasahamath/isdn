-- Add delivery coordinates to orders table
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS delivery_lat double precision,
  ADD COLUMN IF NOT EXISTS delivery_lng double precision;

-- Allow realtime for orders (idempotent)
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
