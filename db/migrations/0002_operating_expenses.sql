-- ============================================================================
-- DailyClose — Phase 6A: Operating expenses
-- Migration: 0002_operating_expenses.sql
--
-- Creates:
--   public.operating_expenses            — cash operating expense records
--   public.operating_expense_history     — append-only correction audit
--
-- Integrity model:
--   * Expenses belong to one business (FK + composite key for history).
--   * Amount is NUMERIC(12,2) and must be > 0.
--   * Records are never deleted. A record may be voided/corrected only through
--     an audited correction (reason required, history appended, revision++).
--   * Voided records remain stored but are excluded from totals by queries.
--   * id/business_id/created_at immutable.
--   * No DELETE/TRUNCATE on financial records; history is append-only.
--
-- Transactional. No existing table/data modified.
-- ============================================================================

begin;

create table public.operating_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  description text not null,
  category text not null,
  amount numeric(12, 2) not null,
  expense_at timestamptz not null,
  notes text null,
  is_voided boolean not null default false,
  void_reason text null,
  voided_at timestamptz null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint operating_expenses_business_id_fkey
    foreign key (business_id) references public.businesses (id)
    on delete restrict,
  constraint operating_expenses_id_business_id_key unique (id, business_id),
  constraint operating_expenses_amount_positive
    check (amount > 0),
  constraint operating_expenses_description_not_blank
    check (length(btrim(description)) > 0),
  constraint operating_expenses_category_not_blank
    check (length(btrim(category)) > 0),
  constraint operating_expenses_revision_positive
    check (revision >= 1),
  constraint operating_expenses_notes_not_blank
    check (notes is null or length(btrim(notes)) > 0),
  constraint operating_expenses_void_reason_consistent
    check (
      (is_voided = false and void_reason is null and voided_at is null)
      or (is_voided = true and void_reason is not null and length(btrim(void_reason)) > 0 and voided_at is not null)
    )
);

create index operating_expenses_business_expense_at_idx
  on public.operating_expenses (business_id, expense_at desc, created_at desc);

create index operating_expenses_business_category_expense_at_idx
  on public.operating_expenses (business_id, category, expense_at desc);

create index operating_expenses_business_voided_expense_at_idx
  on public.operating_expenses (business_id, is_voided, expense_at desc);

create table public.operating_expense_history (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null,
  business_id uuid not null,
  edited_by_user_id text not null,
  edited_by_email text not null,
  edited_at timestamptz not null default now(),
  reason text not null,
  previous_values jsonb not null,
  updated_values jsonb not null,
  constraint operating_expense_history_expense_fkey
    foreign key (expense_id, business_id)
    references public.operating_expenses (id, business_id)
    on delete restrict,
  constraint operating_expense_history_reason_not_blank
    check (length(btrim(reason)) > 0),
  constraint operating_expense_history_email_not_blank
    check (length(btrim(edited_by_email)) > 0),
  constraint operating_expense_history_prev_object
    check (jsonb_typeof(previous_values) = 'object'),
  constraint operating_expense_history_updated_object
    check (jsonb_typeof(updated_values) = 'object')
);

create index operating_expense_history_expense_edited_at_idx
  on public.operating_expense_history (expense_id, edited_at desc, id desc);

create index operating_expense_history_business_edited_at_idx
  on public.operating_expense_history (business_id, edited_at desc, id desc);

create function public.reject_operating_expense_mutation()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
      or new.business_id is distinct from old.business_id
      or new.created_at is distinct from old.created_at then
      raise exception 'operating_expenses identity/created_at are immutable'
        using errcode = '23514';
    end if;
    return new;
  end if;

  raise exception '% is not allowed on %: financial records are corrected, never erased',
    tg_op, tg_table_name
    using errcode = '23514';
end;
$$;

create trigger operating_expenses_immutable_identity
  before update on public.operating_expenses
  for each row
  execute function public.reject_operating_expense_mutation();

create trigger operating_expenses_no_delete
  before delete on public.operating_expenses
  for each row
  execute function public.reject_operating_expense_mutation();

create trigger operating_expenses_no_truncate
  before truncate on public.operating_expenses
  for each statement
  execute function public.reject_operating_expense_mutation();

create function public.reject_operating_expense_history_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception '% is not allowed on %: audit history is append-only',
    tg_op, tg_table_name
    using errcode = '23514';
end;
$$;

create trigger operating_expense_history_no_update_delete
  before update or delete on public.operating_expense_history
  for each row
  execute function public.reject_operating_expense_history_mutation();

create trigger operating_expense_history_no_truncate
  before truncate on public.operating_expense_history
  for each statement
  execute function public.reject_operating_expense_history_mutation();

commit;
