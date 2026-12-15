-- ============================================================================
-- DailyClose ? Phase 6B: Stock purchases
-- Migration: 0003_stock_purchases.sql
--
-- Records cash spent acquiring stock for resale. This is a cash outflow /
-- inventory acquisition, NOT an operating expense and NOT COGS.
-- COGS is recognized from historical sale item costs when goods are sold.
--
-- Integrity:
--   * business-scoped FK + composite key for history
--   * amount > 0, numeric(12,2)
--   * id/business_id/created_at immutable
--   * no DELETE/TRUNCATE; append-only history
--   * corrections require reason + revision check in app transaction
-- ============================================================================

begin;

create table public.stock_purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  description text not null,
  amount numeric(12, 2) not null,
  purchase_at timestamptz not null,
  notes text null,
  product_id uuid null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stock_purchases_business_id_fkey
    foreign key (business_id) references public.businesses (id)
    on delete restrict,
  constraint stock_purchases_id_business_id_key unique (id, business_id),
  constraint stock_purchases_product_fkey
    foreign key (product_id, business_id)
    references public.products (id, business_id)
    on delete restrict,
  constraint stock_purchases_amount_positive check (amount > 0),
  constraint stock_purchases_description_not_blank check (length(btrim(description)) > 0),
  constraint stock_purchases_notes_not_blank check (notes is null or length(btrim(notes)) > 0),
  constraint stock_purchases_revision_positive check (revision >= 1)
);

create index stock_purchases_business_purchase_at_idx
  on public.stock_purchases (business_id, purchase_at desc, created_at desc);

create table public.stock_purchase_history (
  id uuid primary key default gen_random_uuid(),
  stock_purchase_id uuid not null,
  business_id uuid not null,
  edited_by_user_id text not null,
  edited_by_email text not null,
  edited_at timestamptz not null default now(),
  reason text not null,
  previous_values jsonb not null,
  updated_values jsonb not null,
  constraint stock_purchase_history_purchase_fkey
    foreign key (stock_purchase_id, business_id)
    references public.stock_purchases (id, business_id)
    on delete restrict,
  constraint stock_purchase_history_reason_not_blank check (length(btrim(reason)) > 0),
  constraint stock_purchase_history_email_not_blank check (length(btrim(edited_by_email)) > 0),
  constraint stock_purchase_history_prev_object check (jsonb_typeof(previous_values) = 'object'),
  constraint stock_purchase_history_updated_object check (jsonb_typeof(updated_values) = 'object')
);

create index stock_purchase_history_purchase_edited_at_idx
  on public.stock_purchase_history (stock_purchase_id, edited_at desc, id desc);
create index stock_purchase_history_business_edited_at_idx
  on public.stock_purchase_history (business_id, edited_at desc, id desc);

create function public.reject_stock_purchase_mutation()
returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
      or new.business_id is distinct from old.business_id
      or new.created_at is distinct from old.created_at then
      raise exception 'stock_purchases identity/created_at are immutable' using errcode = '23514';
    end if;
    return new;
  end if;
  raise exception '% is not allowed on %: financial records are corrected, never erased',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger stock_purchases_immutable_identity before update on public.stock_purchases
  for each row execute function public.reject_stock_purchase_mutation();
create trigger stock_purchases_no_delete before delete on public.stock_purchases
  for each row execute function public.reject_stock_purchase_mutation();
create trigger stock_purchases_no_truncate before truncate on public.stock_purchases
  for each statement execute function public.reject_stock_purchase_mutation();

create function public.reject_stock_purchase_history_mutation()
returns trigger language plpgsql as $$
begin
  raise exception '% is not allowed on %: audit history is append-only',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger stock_purchase_history_no_update_delete before update or delete on public.stock_purchase_history
  for each row execute function public.reject_stock_purchase_history_mutation();
create trigger stock_purchase_history_no_truncate before truncate on public.stock_purchase_history
  for each statement execute function public.reject_stock_purchase_history_mutation();

commit;
