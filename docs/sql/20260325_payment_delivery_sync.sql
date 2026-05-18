-- Idempotent payment processing + delivery/order sync
-- Run this in Supabase SQL editor (or your migration runner) before testing.

create or replace function public.process_order_payment(
  p_order_id uuid,
  p_amount numeric,
  p_currency text default 'USD',
  p_payment_method text default 'card',
  p_stripe_session_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_now timestamptz := now();
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select id, customer_id, total, payment_status
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.customer_id <> auth.uid()
     and not public.has_role(auth.uid(), 'admin')
     and not public.has_role(auth.uid(), 'logistics') then
    raise exception 'PAYMENT_NOT_ALLOWED';
  end if;

  if v_order.payment_status = 'paid' then
    return jsonb_build_object(
      'order_id', v_order.id,
      'already_paid', true
    );
  end if;

  update public.orders
  set payment_status = 'paid',
      updated_at = v_now
  where id = v_order.id;

  update public.payments
  set amount = coalesce(p_amount, v_order.total),
      currency = coalesce(p_currency, 'USD'),
      payment_method = coalesce(p_payment_method, 'card'),
      payment_status = 'paid',
      paid_at = v_now,
      stripe_session_id = coalesce(p_stripe_session_id, stripe_session_id)
  where order_id = v_order.id;

  if not found then
    insert into public.payments (
      order_id,
      amount,
      currency,
      payment_method,
      payment_status,
      paid_at,
      stripe_session_id
    )
    values (
      v_order.id,
      coalesce(p_amount, v_order.total),
      coalesce(p_currency, 'USD'),
      coalesce(p_payment_method, 'card'),
      'paid',
      v_now,
      coalesce(p_stripe_session_id, 'cs_test_' || replace(v_order.id::text, '-', ''))
    );
  end if;

  return jsonb_build_object(
    'order_id', v_order.id,
    'already_paid', false
  );
end;
$$;

grant execute on function public.process_order_payment(uuid, numeric, text, text, text) to authenticated;


create or replace function public.update_delivery_status_and_sync_order(
  p_delivery_id uuid,
  p_status text,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_delivery record;
  v_now timestamptz := now();
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_status not in ('pending', 'assigned', 'out_for_delivery', 'delivered', 'failed') then
    raise exception 'INVALID_DELIVERY_STATUS: %', p_status;
  end if;

  select id, order_id, driver_id
  into v_delivery
  from public.deliveries
  where id = p_delivery_id
  for update;

  if not found then
    raise exception 'DELIVERY_NOT_FOUND';
  end if;

  if v_delivery.driver_id is distinct from auth.uid()
     and not public.has_role(auth.uid(), 'admin')
     and not public.has_role(auth.uid(), 'logistics') then
    raise exception 'DELIVERY_UPDATE_NOT_ALLOWED';
  end if;

  update public.deliveries
  set delivery_status = p_status::delivery_status,
      notes = coalesce(p_notes, notes),
      updated_at = v_now
  where id = p_delivery_id;

  update public.orders
  set delivery_status = p_status::delivery_status,
      status = case
        when p_status = 'out_for_delivery' then 'out_for_delivery'
        when p_status = 'delivered' then 'delivered'
        else status
      end,
      updated_at = v_now
  where id = v_delivery.order_id;
end;
$$;

grant execute on function public.update_delivery_status_and_sync_order(uuid, text, text) to authenticated;


-- Lightweight helper for enum-safe delivery status update (used as fallback by frontend)
create or replace function public.set_delivery_status(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.deliveries
  set delivery_status = p_status::delivery_status,
      updated_at = now()
  where id = p_id;
end;
$$;

grant execute on function public.set_delivery_status(uuid, text) to authenticated;