import "server-only";

import { getSql } from "@/lib/db";

export type Product = {
  id: string;
  businessId: string;
  name: string;
  variation: string | null;
  currentUnitCost: string;
  defaultSellingPrice: string | null;
  isActive: boolean;
  createdAt: string | Date;
};

export type ProductInput = {
  name: string;
  variation: string | null;
  currentUnitCost: string;
  defaultSellingPrice: string | null;
};

type ProductRow = {
  id: string;
  business_id: string;
  name: string;
  variation: string | null;
  current_unit_cost: string;
  default_selling_price: string | null;
  is_active: boolean;
  created_at: string | Date;
};

function mapRow(row: ProductRow): Product {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    variation: row.variation,
    currentUnitCost: row.current_unit_cost,
    defaultSellingPrice: row.default_selling_price,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

/**
 * List every product (active and inactive) for one business.
 * `businessId` must come from the authenticated server-side context.
 */
export async function listProductsByBusinessId(
  businessId: string,
): Promise<Product[]> {
  const sql = getSql();
  const rows = (await sql`
    select id, business_id, name, variation, current_unit_cost,
           default_selling_price, is_active, created_at
    from public.products
    where business_id = ${businessId}
    order by is_active desc, lower(name), created_at desc
  `) as ProductRow[];

  return rows.map(mapRow);
}

/**
 * Fetch one product, scoped to the owning business.
 * Returns null for unknown IDs and for products owned by another business.
 */
export async function getProductForBusiness(
  businessId: string,
  productId: string,
): Promise<Product | null> {
  const sql = getSql();
  const rows = (await sql`
    select id, business_id, name, variation, current_unit_cost,
           default_selling_price, is_active, created_at
    from public.products
    where id = ${productId} and business_id = ${businessId}
    limit 1
  `) as ProductRow[];

  const row = rows[0];
  return row ? mapRow(row) : null;
}

/**
 * Create a product.
 *
 * `businessId` must come from the authenticated server-side context.
 * `is_active` and `created_at` use database defaults.
 */
export async function createProduct(
  businessId: string,
  input: ProductInput,
): Promise<Product> {
  const sql = getSql();
  const rows = (await sql`
    insert into public.products
      (business_id, name, variation, current_unit_cost, default_selling_price)
    values
      (${businessId}, ${input.name}, ${input.variation},
       ${input.currentUnitCost}, ${input.defaultSellingPrice})
    returning id, business_id, name, variation, current_unit_cost,
              default_selling_price, is_active, created_at
  `) as ProductRow[];

  const row = rows[0];
  if (!row) {
    throw new Error("Product insert did not return a row.");
  }
  return mapRow(row);
}

/**
 * Update editable product fields, scoped to the owning business.
 *
 * `business_id`, `is_active`, and `created_at` are intentionally untouched so
 * editing an inactive product never reactivates it.
 * Returns null when the product is not found for this business.
 */
export async function updateProduct(
  businessId: string,
  productId: string,
  input: ProductInput,
): Promise<Product | null> {
  const sql = getSql();
  const rows = (await sql`
    update public.products
    set name = ${input.name},
        variation = ${input.variation},
        current_unit_cost = ${input.currentUnitCost},
        default_selling_price = ${input.defaultSellingPrice}
    where id = ${productId} and business_id = ${businessId}
    returning id, business_id, name, variation, current_unit_cost,
              default_selling_price, is_active, created_at
  `) as ProductRow[];

  const row = rows[0];
  return row ? mapRow(row) : null;
}

/**
 * Deactivate a product without deleting it.
 * Idempotent: an already-inactive or out-of-scope product is a no-op.
 */
export async function deactivateProduct(
  businessId: string,
  productId: string,
): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    update public.products
    set is_active = false
    where id = ${productId} and business_id = ${businessId} and is_active = true
    returning id
  `) as { id: string }[];

  return rows.length > 0;
}

/**
 * PostgreSQL check-constraint violation (`23514`), used as a defensive
 * fallback when validation and the database disagree.
 */
export function isCheckViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  return (error as { code?: unknown }).code === "23514";
}
