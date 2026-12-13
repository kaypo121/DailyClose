export type ProductFormValues = {
  name: string;
  variation: string;
  currentUnitCost: string;
  defaultSellingPrice: string;
};

export const PRODUCT_NAME_MIN = 2;
export const PRODUCT_NAME_MAX = 120;
export const PRODUCT_VARIATION_MAX = 80;

// numeric(12,2): up to 10 integer digits and 2 decimal places.
const MONEY_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function validateProductName(name: string): string | null {
  if (!name) return "Please enter the product name.";
  if (name.length < PRODUCT_NAME_MIN) return "Product name is too short.";
  if (name.length > PRODUCT_NAME_MAX) return "Product name is too long.";
  return null;
}

export function validateVariation(variation: string): string | null {
  if (variation.length > PRODUCT_VARIATION_MAX) {
    return "Variation is too long.";
  }
  return null;
}

export function validateCurrentUnitCost(value: string): string | null {
  if (!value) return "Please enter the purchase cost.";
  if (!MONEY_PATTERN.test(value)) {
    return "Enter a valid amount (up to 10 digits and 2 decimals).";
  }
  return null;
}

export function validateDefaultSellingPrice(value: string): string | null {
  if (!value) return null; // Optional.
  if (!MONEY_PATTERN.test(value)) {
    return "Enter a valid amount (up to 10 digits and 2 decimals).";
  }
  if (Number(value) <= 0) {
    return "Selling price must be greater than 0.";
  }
  return null;
}
