-- ============================================================================
-- DailyClose — Phase 5: Sales management
-- Migration: 0001_phase5_sales.sql
--
-- Creates:
--   public.sales              — one row per cash sale
--   public.sale_items         — historical line snapshots for each sale
--   public.sale_edit_history  — append-only correction audit
--
-- Integrity model:
--   * sale_items carries business_id, and BOTH relationships are composite:
--       (sale_id, business_id)    -> sales (id, business_id)
--       (product_id, business_id) -> products (id, business_id)
--     A sale can therefore never contain a product from another business,
--     even if application validation is bypassed.
--   * Financial totals are validated at transaction commit by deferred
--     constraint triggers: at least one item, revenue/cost sums, and the
--     gross-profit equation. Intermediate states inside a transaction are
--     allowed; the final state is enforced.
--   * Money is NUMERIC(12,2); the application never persists floating point.
--   * sale_items stores product name/variation/cost snapshots so later
--     product edits cannot rewrite historical sale descriptions or COGS.
--   * sale_edit_history stores full before/after JSON snapshots using
--     decimal strings to preserve NUMERIC precision.
--   * sales.revision is an optimistic concurrency guard; updated_at records
--     the last correction while created_at is never changed.
--   * sale_items rows stay attached to their original sale and business:
--     sale_id and business_id are immutable. Changing product_id within the
--     same sale remains allowed.
--   * sale identity is immutable: sales.id, sales.business_id and
--     sales.created_at can never be updated. Corrections may change sold_at,
--     totals, revision and updated_at only.
--   * Sales are never deleted or truncated; corrections go through the
--     revision + audit workflow. sale_items cannot be truncated either, so
--     the deferred financial checks cannot be bypassed by emptying a table.
--   * History is append-only against ordinary DML: UPDATE, DELETE and
--     TRUNCATE are rejected by triggers. See the limitation note below.
--
-- This migration is transactional. If any statement fails, nothing persists.
-- It does not modify existing tables or data, except for the approved
-- composite uniqueness constraint on public.products.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- Existing table: products
--
-- Composite uniqueness is required so sale_items can reference a product
-- together with its owning business. This is the only change to an existing
-- table; no columns or data are altered.
-- ----------------------------------------------------------------------------

alter table public.products
  add constraint products_id_business_id_key unique (id, business_id);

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
  -- Required by the composite FKs from sale_items and sale_edit_history.
  constraint sales_id_business_id_key unique (id, business_id),
  constraint sales_payment_method_cash
    check (payment_method = 'cash'),
  constraint sales_total_revenue_positive
    check (total_revenue > 0),
  constraint sales_total_cost_nonnegative
    check (total_cost >= 0),
  -- Immediate internal check; the deferred trigger additionally proves the
  -- totals match the actual sum of sale_items at commit.
  constraint sales_gross_profit_consistent
    check (gross_profit = total_revenue - total_cost),
  constraint sales_revision_positive
    check (revision >= 1)
);

comment on table public.sales is
  'Cash sales. Totals are derived from sale_items and validated at transaction commit.';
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
  business_id uuid not null,
  product_id uuid not null,
  product_name text not null,
  product_variation text,
  quantity integer not null,
  unit_selling_price numeric(12, 2) not null,
  unit_cost_at_sale numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  -- The pair must belong to the same sale owned by this business.
  constraint sale_items_sale_business_fkey
    foreign key (sale_id, business_id)
    references public.sales (id, business_id)
    on delete restrict,
  -- The pair must belong to the same product owned by this business.
  constraint sale_items_product_business_fkey
    foreign key (product_id, business_id)
    references public.products (id, business_id)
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
comment on column public.sale_items.business_id is
  'Redundant by design: enforces, with both composite FKs, that sale and product share one business.';
comment on column public.sale_items.product_name is
  'Product name captured when the line was created; later renames do not change it.';
comment on column public.sale_items.product_variation is
  'Product variation captured when the line was created.';
comment on column public.sale_items.unit_cost_at_sale is
  'Purchase cost snapshot used for COGS; later product cost changes do not affect it.';

-- sale_id lookups are served by the (sale_id, product_id) unique index.
create index idx_sale_items_business_id
  on public.sale_items (business_id, sale_id);
create index idx_sale_items_product_business_id
  on public.sale_items (product_id, business_id);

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
-- Append-only enforcement (ordinary DML)
--
-- Row-level trigger blocks UPDATE and DELETE. TRUNCATE bypasses row triggers,
-- so a separate statement-level trigger blocks it explicitly. The function
-- raises for every event; it never permits a mutation.
--
-- LIMITATION: this is protection against ordinary application DML, not a
-- cryptographic guarantee. A database owner or superuser can disable the
-- triggers, drop them, or alter the schema. Production hardening may use
-- restricted roles and external audit storage; do not describe this table as
-- tamper-proof.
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

-- ----------------------------------------------------------------------------
-- Sale and sale-item immutability (ordinary DML)
--
-- Four rules, each enforced by a BEFORE trigger so the offending statement
-- fails before any row is changed:
--   * sale_items.sale_id and sale_items.business_id cannot be updated. A line
--     may never be moved to another sale or business; changing product_id
--     (and quantity/price) within the same sale is still allowed.
--   * sales.id, sales.business_id and sales.created_at cannot be updated.
--     Transaction identity, ownership and original creation time are fixed.
--     sold_at, totals, revision and updated_at remain editable.
--   * sales rows cannot be deleted. A correction appends audit history and
--     updates the existing row; it never removes it.
--   * sales and sale_items cannot be truncated. TRUNCATE bypasses row-level
--     triggers (including the deferred financial checks), so it needs its own
--     statement-level trigger. TRUNCATE ... CASCADE reaches these tables and
--     fires these triggers too.
--
-- LIMITATION: like the audit triggers, these are protections against ordinary
-- DML. A database owner or superuser can disable or drop triggers. They are
-- not a defence against privileged tampering.
-- ----------------------------------------------------------------------------

create function public.reject_sale_item_relocation()
returns trigger
language plpgsql
as $$
begin
  if new.sale_id is distinct from old.sale_id
     or new.business_id is distinct from old.business_id then
    raise exception
      'sale_items.sale_id and sale_items.business_id are immutable (item %)',
      old.id
      using errcode = '23514',
            hint = 'Remove the line and add a new line to the target sale instead of moving it.';
  end if;
  return new;
end;
$$;

create trigger sale_items_ownership_immutable
  before update on public.sale_items
  for each row
  execute function public.reject_sale_item_relocation();

create function public.reject_sale_header_identity_mutation()
returns trigger
language plpgsql
as $$
begin
  if new.id is distinct from old.id
     or new.business_id is distinct from old.business_id
     or new.created_at is distinct from old.created_at then
    raise exception
      'sales.id, sales.business_id and sales.created_at are immutable (sale %)',
      old.id
      using errcode = '23514',
            hint = 'Correct sold_at, totals, revision and updated_at instead of changing sale identity.';
  end if;
  return new;
end;
$$;

create trigger sales_header_identity_immutable
  before update on public.sales
  for each row
  execute function public.reject_sale_header_identity_mutation();

create function public.reject_sale_record_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception
    '% is not allowed on %: financial records are corrected, never erased',
    tg_op, tg_table_name
    using errcode = '23514',
          hint = 'Update the sale through the revision/audit workflow; do not delete or truncate it.';
  return null;
end;
$$;

create trigger sales_no_delete
  before delete on public.sales
  for each row
  execute function public.reject_sale_record_mutation();

create trigger sales_no_truncate
  before truncate on public.sales
  for each statement
  execute function public.reject_sale_record_mutation();

create trigger sale_items_no_truncate
  before truncate on public.sale_items
  for each statement
  execute function public.reject_sale_record_mutation();

-- ----------------------------------------------------------------------------
-- Financial consistency at transaction commit
--
-- Deferred constraint triggers validate the final state of each affected sale:
--   1. The sale has at least one item.
--   2. total_revenue = SUM(quantity * unit_selling_price).
--   3. total_cost    = SUM(quantity * unit_cost_at_sale).
--   4. gross_profit  = total_revenue - total_cost.
--
-- Because they are INITIALLY DEFERRED, a transaction may temporarily insert a
-- header before its items, replace items, or update header and lines in any
-- order. Nothing is rejected until COMMIT, and a failed check aborts the whole
-- transaction (header, items and audit insert included).
-- ----------------------------------------------------------------------------

create function public.validate_sale_financials()
returns trigger
language plpgsql
as $$
declare
  v_sale_id uuid;
  v_sale public.sales%rowtype;
  v_item_count integer;
  v_item_revenue numeric(12, 2);
  v_item_cost numeric(12, 2);
begin
  if tg_table_name = 'sales' then
    -- Sales deletes are blocked by sales_no_delete; old.id is kept here so the
    -- function stays correct if that policy is ever relaxed.
    if tg_op = 'DELETE' then
      v_sale_id := old.id;
    else
      v_sale_id := new.id;
    end if;
  elsif tg_op = 'DELETE' then
    v_sale_id := old.sale_id;
  else
    -- sale_id is immutable, so old and new always agree for updates.
    v_sale_id := new.sale_id;
  end if;

  select * into v_sale
  from public.sales
  where id = v_sale_id;

  -- A missing sale cannot carry items (FKs prevent this normally); nothing
  -- left to validate for this event.
  if not found then
    return null;
  end if;

  select
    count(*)::integer,
    coalesce(sum(quantity * unit_selling_price), 0)::numeric(12, 2),
    coalesce(sum(quantity * unit_cost_at_sale), 0)::numeric(12, 2)
  into v_item_count, v_item_revenue, v_item_cost
  from public.sale_items
  where sale_id = v_sale_id;

  if v_item_count = 0 then
    raise exception 'Sale % must have at least one item', v_sale_id
      using errcode = '23514';
  end if;

  if v_sale.total_revenue is distinct from v_item_revenue then
    raise exception
      'Sale % total_revenue % does not match item revenue %',
      v_sale_id, v_sale.total_revenue, v_item_revenue
      using errcode = '23514';
  end if;

  if v_sale.total_cost is distinct from v_item_cost then
    raise exception
      'Sale % total_cost % does not match item cost %',
      v_sale_id, v_sale.total_cost, v_item_cost
      using errcode = '23514';
  end if;

  if v_sale.gross_profit is distinct from (v_sale.total_revenue - v_sale.total_cost) then
    raise exception
      'Sale % gross_profit % does not match revenue - cost %',
      v_sale_id,
      v_sale.gross_profit,
      (v_sale.total_revenue - v_sale.total_cost)
      using errcode = '23514';
  end if;

  return null;
end;
$$;

create constraint trigger sales_financials_check
  after insert or update on public.sales
  deferrable initially deferred
  for each row
  execute function public.validate_sale_financials();

create constraint trigger sale_items_financials_check
  after insert or update or delete on public.sale_items
  deferrable initially deferred
  for each row
  execute function public.validate_sale_financials();

commit;

-- ============================================================================
-- ROLLBACK (development / disposable branches only — do not run in production)
--
-- Row-level DELETE/TRUNCATE are blocked by the triggers above, so removing
-- sales data requires dropping the tables (DDL), which is what this script
-- does. Reset disposable test branches instead of trying to delete rows.
--
-- begin;
--   drop trigger if exists sale_items_financials_check on public.sale_items;
--   drop trigger if exists sales_financials_check on public.sales;
--   drop function if exists public.validate_sale_financials();
--   drop trigger if exists sale_items_no_truncate on public.sale_items;
--   drop trigger if exists sale_items_ownership_immutable on public.sale_items;
--   drop trigger if exists sales_header_identity_immutable on public.sales;
--   drop trigger if exists sales_no_truncate on public.sales;
--   drop trigger if exists sales_no_delete on public.sales;
--   drop function if exists public.reject_sale_record_mutation();
--   drop function if exists public.reject_sale_header_identity_mutation();
--   drop function if exists public.reject_sale_item_relocation();
--   drop trigger if exists sale_edit_history_no_truncate on public.sale_edit_history;
--   drop trigger if exists sale_edit_history_no_update_delete on public.sale_edit_history;
--   drop function if exists public.reject_sale_edit_history_mutation();
--   drop table if exists public.sale_edit_history;
--   drop table if exists public.sale_items;
--   drop table if exists public.sales;
--   alter table public.products
--     drop constraint if exists products_id_business_id_key;
-- commit;
-- ============================================================================
