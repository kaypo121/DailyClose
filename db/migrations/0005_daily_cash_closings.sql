-- ============================================================================
-- DailyClose ? Phase 6D: Daily cash closings
-- Migration: 0005_daily_cash_closings.sql
--
-- Stores daily cash reconciliation snapshots.
-- Expected closing cash = Opening cash + Cash sales - Operating expenses
--                       - Stock purchases - Owner withdrawals
-- Cash variance = Actual cash counted - Expected closing cash
--
-- Integrity:
--   * unique (business_id, business_date) prevents duplicate close for same day
--   * period_start_at/period_end_at define covered window (gaps visible)
--   * totals stored as numeric(12,2) snapshot components
--   * no DELETE/TRUNCATE; corrections audited
--   * needs_review marks stale closings after backdated/covered-period edits
-- ============================================================================

begin;

create table public.daily_cash_closings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  business_date date not null,
  period_start_at timestamptz not null,
  period_end_at timestamptz not null,
  opening_cash numeric(12, 2) not null,
  cash_sales numeric(12, 2) not null,
  operating_expenses numeric(12, 2) not null,
  stock_purchases numeric(12, 2) not null,
  owner_withdrawals numeric(12, 2) not null,
  expected_closing_cash numeric(12, 2) not null,
  actual_counted_cash numeric(12, 2) not null,
  cash_variance numeric(12, 2) not null,
  notes text null,
  needs_review boolean not null default false,
  review_reason text null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_cash_closings_business_id_fkey
    foreign key (business_id) references public.businesses (id)
    on delete restrict,
  constraint daily_cash_closings_id_business_id_key unique (id, business_id),
  constraint daily_cash_closings_business_date_key unique (business_id, business_date),
  constraint daily_cash_closings_period_valid check (period_end_at > period_start_at),
  constraint daily_cash_closings_opening_nonnegative check (opening_cash >= 0),
  constraint daily_cash_closings_sales_nonnegative check (cash_sales >= 0),
  constraint daily_cash_closings_expenses_nonnegative check (operating_expenses >= 0),
  constraint daily_cash_closings_stock_nonnegative check (stock_purchases >= 0),
  constraint daily_cash_closings_withdrawals_nonnegative check (owner_withdrawals >= 0),
  constraint daily_cash_closings_actual_nonnegative check (actual_counted_cash >= 0),
  constraint daily_cash_closings_expected_consistent check (
    expected_closing_cash = opening_cash + cash_sales - operating_expenses - stock_purchases - owner_withdrawals
  ),
  constraint daily_cash_closings_variance_consistent check (
    cash_variance = actual_counted_cash - expected_closing_cash
  ),
  constraint daily_cash_closings_notes_not_blank check (notes is null or length(btrim(notes)) > 0),
  constraint daily_cash_closings_review_reason_consistent check (
    (needs_review = false and review_reason is null)
    or (needs_review = true and review_reason is not null and length(btrim(review_reason)) > 0)
  ),
  constraint daily_cash_closings_revision_positive check (revision >= 1)
);

create index daily_cash_closings_business_date_idx
  on public.daily_cash_closings (business_id, business_date desc);
create index daily_cash_closings_business_period_idx
  on public.daily_cash_closings (business_id, period_start_at, period_end_at);

create table public.daily_cash_closing_history (
  id uuid primary key default gen_random_uuid(),
  closing_id uuid not null,
  business_id uuid not null,
  edited_by_user_id text not null,
  edited_by_email text not null,
  edited_at timestamptz not null default now(),
  reason text not null,
  previous_values jsonb not null,
  updated_values jsonb not null,
  constraint daily_cash_closing_history_closing_fkey
    foreign key (closing_id, business_id)
    references public.daily_cash_closings (id, business_id)
    on delete restrict,
  constraint daily_cash_closing_history_reason_not_blank check (length(btrim(reason)) > 0),
  constraint daily_cash_closing_history_email_not_blank check (length(btrim(edited_by_email)) > 0),
  constraint daily_cash_closing_history_prev_object check (jsonb_typeof(previous_values) = 'object'),
  constraint daily_cash_closing_history_updated_object check (jsonb_typeof(updated_values) = 'object')
);

create index daily_cash_closing_history_closing_edited_at_idx
  on public.daily_cash_closing_history (closing_id, edited_at desc, id desc);
create index daily_cash_closing_history_business_edited_at_idx
  on public.daily_cash_closing_history (business_id, edited_at desc, id desc);

create function public.reject_daily_cash_closing_mutation()
returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
      or new.business_id is distinct from old.business_id
      or new.business_date is distinct from old.business_date
      or new.period_start_at is distinct from old.period_start_at
      or new.period_end_at is distinct from old.period_end_at
      or new.created_at is distinct from old.created_at then
      raise exception 'daily_cash_closings identity/period/created_at are immutable' using errcode = '23514';
    end if;
    return new;
  end if;
  raise exception '% is not allowed on %: financial records are corrected, never erased',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger daily_cash_closings_immutable_identity before update on public.daily_cash_closings
  for each row execute function public.reject_daily_cash_closing_mutation();
create trigger daily_cash_closings_no_delete before delete on public.daily_cash_closings
  for each row execute function public.reject_daily_cash_closing_mutation();
create trigger daily_cash_closings_no_truncate before truncate on public.daily_cash_closings
  for each statement execute function public.reject_daily_cash_closing_mutation();

create function public.reject_daily_cash_closing_history_mutation()
returns trigger language plpgsql as $$
begin
  raise exception '% is not allowed on %: audit history is append-only',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger daily_cash_closing_history_no_update_delete before update or delete on public.daily_cash_closing_history
  for each row execute function public.reject_daily_cash_closing_history_mutation();
create trigger daily_cash_closing_history_no_truncate before truncate on public.daily_cash_closing_history
  for each statement execute function public.reject_daily_cash_closing_history_mutation();

commit;
