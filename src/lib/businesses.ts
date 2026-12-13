import "server-only";

import { getSql } from "@/lib/db";

export type Business = {
  id: string;
  ownerUserId: string;
  businessName: string;
  currency: string;
  timezone: string;
  createdAt: string | Date;
};

type BusinessRow = {
  id: string;
  owner_user_id: string;
  business_name: string;
  currency: string;
  timezone: string;
  created_at: string | Date;
};

function mapRow(row: BusinessRow): Business {
  return {
    id: row.id,
    ownerUserId: row.owner_user_id,
    businessName: row.business_name,
    currency: row.currency,
    timezone: row.timezone,
    createdAt: row.created_at,
  };
}

/**
 * Fetch the single business owned by a user.
 *
 * `ownerUserId` must always come from the authenticated server-side session.
 * Uses the `businesses_owner_user_id_key` unique index and parameterized SQL.
 */
export async function getBusinessByOwnerId(
  ownerUserId: string,
): Promise<Business | null> {
  const sql = getSql();
  const rows = (await sql`
    select id, owner_user_id, business_name, currency, timezone, created_at
    from public.businesses
    where owner_user_id = ${ownerUserId}
    limit 1
  `) as BusinessRow[];

  const row = rows[0];
  return row ? mapRow(row) : null;
}

/**
 * Create a business for a user.
 *
 * Currency and timezone are intentionally omitted so the verified database
 * defaults (`GHS`, `Africa/Accra`) apply. `ownerUserId` must always come from
 * the authenticated server-side session — never from request input.
 */
export async function createBusiness(
  ownerUserId: string,
  businessName: string,
): Promise<Business> {
  const sql = getSql();
  const rows = (await sql`
    insert into public.businesses (owner_user_id, business_name)
    values (${ownerUserId}, ${businessName})
    returning id, owner_user_id, business_name, currency, timezone, created_at
  `) as BusinessRow[];

  const row = rows[0];
  if (!row) {
    throw new Error("Business insert did not return a row.");
  }
  return mapRow(row);
}

/**
 * PostgreSQL unique constraint violation (`23505`).
 * Used to make concurrent onboarding submissions idempotent.
 */
export function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  return (error as { code?: unknown }).code === "23505";
}
