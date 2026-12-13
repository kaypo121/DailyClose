-- ============================================================================
-- DailyClose — Phase 5: Sales management
-- Migration: 0001_phase5_sales.sql
--
-- Creates:
--   public.sales              — one row per cash sale
--   public.sale_items         — historical line snapshots for each sale
--   public.sale_edit_history  — append-only correction audit
--
-- Design notes:
--   * Money is NUMERIC(12,2); the application never persists floating point.
--   * sale_items stores product name/variation/cost snapshots so later
--     product edits cannot rewrite historical sale descriptions or COGS.
--   * sale_edit_history stores full before/after JSON snapshots using
--     decimal strings to preserve NUMERIC precision.
--   * sales.revision is an optimistic concurrency guard; updated_at records
--     the last correction while created_at is never changed.
--   * History is append-only: UPDATE, DELETE and TRUNCATE are rejected by
--     triggers.
--
-- This migration is transactional. If any statement fails, nothing persists.
-- It does not modify existing tables or data.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- sales
-- ----------------------------------------------------------------------------

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  sold_at timestamptz not null,
  payment_method text not null default 'cash',
  total_revenue numeric(12, 2) not null,
  total_cost numeric(12, 2) not null,
  gross_profit numeric(12, 2) not null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sales_business_id_fkey
    foreign key (business_id) references public.businesses (id)
    on delete restrict,
  -- Required by the composite FK from sale_edit_history below, so an audit
  -- row can never point at a sale owned by a different business.
  constraint sales_id_business_id_key unique (id, business_id),
  constraint sales_payment_method_cash
    check (payment_method = 'cash'),
  constraint sales_total_revenue_positive
    check (total_revenue > 0),
  constraint sales_total_cost_nonnegative
    check (total_cost >= 0),
  constraint sales_gross_profit_consistent
    check (gross_profit = total_revenue - total_cost),
  constraint sales_revision_positive
    check (revision >= 1)
);

comment on table public.sales is
  'Cash sales. Totals are derived from sale_items in the same transaction.';
comment on column public.sales.sold_at is
  'Business transaction time, stored as timestamptz (Africa/Accra display).';
comment on column public.sales.revision is
  'Optimistic concurrency version; incremented by every correction.';
comment on column public.sales.created_at is
  'Original creation time; never modified after insert.';
comment on column public.sales.updated_at is
  'Last correction time; maintained by the application inside the same transaction.';

create index idx_sales_business_sold_at
  on public.sales (business_id, sold_at desc, created_at desc);

-- ----------------------------------------------------------------------------
-- sale_items
-- ----------------------------------------------------------------------------

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null,
  product_id uuid not null,
  product_name text not null,
  product_variation text,
  quantity integer not null,
  unit_selling_price numeric(12, 2) not null,
  unit_cost_at_sale numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  constraint sale_items_sale_id_fkey
    foreign key (sale_id) references public.sales (id)
    on delete restrict,
  constraint sale_items_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete restrict,
  constraint sale_items_product_name_not_blank
    check (btrim(product_name) <> ''),
  constraint sale_items_quantity_range
    check (quantity > 0 and quantity <= 1000000),
  constraint sale_items_unit_selling_price_positive
    check (unit_selling_price > 0),
  constraint sale_items_unit_cost_at_sale_nonnegative
    check (unit_cost_at_sale >= 0),
  constraint sale_items_sale_id_product_id_key
    unique (sale_id, product_id)
);

comment on table public.sale_items is
  'Historical sale lines. Name, variation and unit cost are snapshots at sale/line creation time.';
comment on column public.sale_items.product_name is
  'Product name captured when the line was created; later renames do not change it.';
comment on column public.sale_items.product_variation is
  'Product variation captured when the line was created.';
comment on column public.sale_items.unit_cost_at_sale is
  'Purchase cost snapshot used for COGS; later product cost changes do not affect it.';

-- sale_id lookups are served by the (sale_id, product_id) unique index.
create index idx_sale_items_product_id
  on public.sale_items (product_id);

-- ----------------------------------------------------------------------------
-- sale_edit_history
-- ----------------------------------------------------------------------------

create table public.sale_edit_history (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null,
  business_id uuid not null,
  edited_by_user_id uuid not null,
  edited_by_email text not null,
  edited_at timestamptz not null default now(),
  reason text not null,
  previous_values jsonb not null,
  updated_values jsonb not null,
  constraint sale_edit_history_sale_business_fkey
    foreign key (sale_id, business_id)
    references public.sales (id, business_id)
    on delete restrict,
  constraint sale_edit_history_edited_by_user_id_fkey
    foreign key (edited_by_user_id)
    references neon_auth."user" (id)
    on delete restrict,
  constraint sale_edit_history_reason_not_blank
    check (btrim(reason) <> ''),
  constraint sale_edit_history_edited_by_email_not_blank
    check (btrim(edited_by_email) <> ''),
  constraint sale_edit_history_previous_values_object
    check (jsonb_typeof(previous_values) = 'object'),
  constraint sale_edit_history_updated_values_object
    check (jsonb_typeof(updated_values) = 'object')
);

comment on table public.sale_edit_history is
  'Append-only correction audit. One row per successful edit with full before/after snapshots.';
comment on column public.sale_edit_history.previous_values is
  'Sale header and item values immediately before the correction (money as decimal strings).';
comment on column public.sale_edit_history.updated_values is
  'Sale header and item values immediately after the correction (money as decimal strings).';

create index idx_sale_edit_history_sale_edited_at
  on public.sale_edit_history (sale_id, edited_at desc);
create index idx_sale_edit_history_business_edited_at
  on public.sale_edit_history (business_id, edited_at desc);

-- ----------------------------------------------------------------------------
-- Append-only enforcement
--
-- Row-level trigger blocks UPDATE and DELETE. TRUNCATE bypasses row triggers,
-- so a separate statement-level trigger blocks it explicitly. The function
-- raises for every event; it never permits a mutation.
-- ----------------------------------------------------------------------------

create function public.reject_sale_edit_history_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception
    'sale_edit_history is append-only: % is not allowed', tg_op
    using hint = 'Corrections must append a new history row instead of modifying existing rows.';
  return null;
end;
$$;

create trigger sale_edit_history_no_update_delete
  before update or delete on public.sale_edit_history
  for each row
  execute function public.reject_sale_edit_history_mutation();

create trigger sale_edit_history_no_truncate
  before truncate on public.sale_edit_history
  for each statement
  execute function public.reject_sale_edit_history_mutation();

commit;

-- ============================================================================
-- ROLLBACK (development / disposable branches only — do not run in production)
--
-- begin;
--   drop trigger if exists sale_edit_history_no_truncate on public.sale_edit_history;
--   drop trigger if exists sale_edit_history_no_update_delete on public.sale_edit_history;
--   drop function if exists public.reject_sale_edit_history_mutation();
--   drop table if exists public.sale_edit_history;
--   drop table if exists public.sale_items;
--   drop table if exists public.sales;
-- commit;
-- ============================================================================
