-- ============================================================================
-- DailyClose ? Phase 6C: Owner withdrawals
-- Migration: 0004_owner_withdrawals.sql
--
-- Records cash taken by the owner for personal use.
-- NOT an operating expense. Does NOT reduce gross/operating profit.
-- DOES reduce available business cash.
-- ============================================================================

begin;

create table public.owner_withdrawals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  amount numeric(12, 2) not null,
  withdrawn_at timestamptz not null,
  note text null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint owner_withdrawals_business_id_fkey
    foreign key (business_id) references public.businesses (id)
    on delete restrict,
  constraint owner_withdrawals_id_business_id_key unique (id, business_id),
  constraint owner_withdrawals_amount_positive check (amount > 0),
  constraint owner_withdrawals_note_not_blank check (note is null or length(btrim(note)) > 0),
  constraint owner_withdrawals_revision_positive check (revision >= 1)
);

create index owner_withdrawals_business_withdrawn_at_idx
  on public.owner_withdrawals (business_id, withdrawn_at desc, created_at desc);

create table public.owner_withdrawal_history (
  id uuid primary key default gen_random_uuid(),
  withdrawal_id uuid not null,
  business_id uuid not null,
  edited_by_user_id text not null,
  edited_by_email text not null,
  edited_at timestamptz not null default now(),
  reason text not null,
  previous_values jsonb not null,
  updated_values jsonb not null,
  constraint owner_withdrawal_history_withdrawal_fkey
    foreign key (withdrawal_id, business_id)
    references public.owner_withdrawals (id, business_id)
    on delete restrict,
  constraint owner_withdrawal_history_reason_not_blank check (length(btrim(reason)) > 0),
  constraint owner_withdrawal_history_email_not_blank check (length(btrim(edited_by_email)) > 0),
  constraint owner_withdrawal_history_prev_object check (jsonb_typeof(previous_values) = 'object'),
  constraint owner_withdrawal_history_updated_object check (jsonb_typeof(updated_values) = 'object')
);

create index owner_withdrawal_history_withdrawal_edited_at_idx
  on public.owner_withdrawal_history (withdrawal_id, edited_at desc, id desc);
create index owner_withdrawal_history_business_edited_at_idx
  on public.owner_withdrawal_history (business_id, edited_at desc, id desc);

create function public.reject_owner_withdrawal_mutation()
returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
      or new.business_id is distinct from old.business_id
      or new.created_at is distinct from old.created_at then
      raise exception 'owner_withdrawals identity/created_at are immutable' using errcode = '23514';
    end if;
    return new;
  end if;
  raise exception '% is not allowed on %: financial records are corrected, never erased',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger owner_withdrawals_immutable_identity before update on public.owner_withdrawals
  for each row execute function public.reject_owner_withdrawal_mutation();
create trigger owner_withdrawals_no_delete before delete on public.owner_withdrawals
  for each row execute function public.reject_owner_withdrawal_mutation();
create trigger owner_withdrawals_no_truncate before truncate on public.owner_withdrawals
  for each statement execute function public.reject_owner_withdrawal_mutation();

create function public.reject_owner_withdrawal_history_mutation()
returns trigger language plpgsql as $$
begin
  raise exception '% is not allowed on %: audit history is append-only',
    tg_op, tg_table_name using errcode = '23514';
end;
$$;

create trigger owner_withdrawal_history_no_update_delete before update or delete on public.owner_withdrawal_history
  for each row execute function public.reject_owner_withdrawal_history_mutation();
create trigger owner_withdrawal_history_no_truncate before truncate on public.owner_withdrawal_history
  for each statement execute function public.reject_owner_withdrawal_history_mutation();

commit;
