"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireBusinessContext } from "@/lib/business-context";
import {
  createProduct,
  deactivateProduct,
  isCheckViolation,
  isUuid,
  updateProduct,
  type ProductInput,
} from "@/lib/products";
import {
  normalizeText,
  validateCurrentUnitCost,
  validateDefaultSellingPrice,
  validateProductName,
  validateVariation,
  type ProductFormValues,
} from "@/lib/validation/product";

export type ProductFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: {
    name?: string;
    variation?: string;
    currentUnitCost?: string;
    defaultSellingPrice?: string;
  };
  values?: ProductFormValues;
};

export type DeactivateProductState = {
  status: "idle" | "error";
  message?: string;
};

const GENERIC_SAVE_ERROR =
  "Could not save the product. Please try again.";
const CHECK_CONSTRAINT_ERROR =
  "Please check the product name and amounts, then try again.";
const PRODUCT_NOT_FOUND_ERROR =
  "This product could not be found for your business.";

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readValues(formData: FormData): ProductFormValues {
  return {
    name: normalizeText(getString(formData, "name")),
    variation: normalizeText(getString(formData, "variation")),
    currentUnitCost: getString(formData, "currentUnitCost").trim(),
    defaultSellingPrice: getString(formData, "defaultSellingPrice").trim(),
  };
}

type ValidationResult =
  | { ok: true; input: ProductInput }
  | {
      ok: false;
      fieldErrors: NonNullable<ProductFormState["fieldErrors"]>;
    };

function validateValues(values: ProductFormValues): ValidationResult {
  const fieldErrors: NonNullable<ProductFormState["fieldErrors"]> = {
    name: validateProductName(values.name) ?? undefined,
    variation: validateVariation(values.variation) ?? undefined,
    currentUnitCost: validateCurrentUnitCost(values.currentUnitCost) ?? undefined,
    defaultSellingPrice:
      validateDefaultSellingPrice(values.defaultSellingPrice) ?? undefined,
  };

  if (
    fieldErrors.name ||
    fieldErrors.variation ||
    fieldErrors.currentUnitCost ||
    fieldErrors.defaultSellingPrice
  ) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    input: {
      name: values.name,
      variation: values.variation || null,
      currentUnitCost: values.currentUnitCost,
      defaultSellingPrice: values.defaultSellingPrice || null,
    },
  };
}

function saveErrorState(
  values: ProductFormValues,
  message: string,
): ProductFormState {
  return {
    status: "error",
    message,
    fieldErrors: {},
    values,
  };
}

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  // Business ownership always comes from the authenticated session.
  const { business } = await requireBusinessContext();
  const values = readValues(formData);
  const validation = validateValues(values);

  if (!validation.ok) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: validation.fieldErrors,
      values,
    };
  }

  try {
    await createProduct(business.id, validation.input);
  } catch (error) {
    return saveErrorState(
      values,
      isCheckViolation(error) ? CHECK_CONSTRAINT_ERROR : GENERIC_SAVE_ERROR,
    );
  }

  // Keep redirect() outside the database error catch.
  revalidatePath("/products");
  redirect("/products");
}

export async function updateProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { business } = await requireBusinessContext();
  const values = readValues(formData);
  const productId = getString(formData, "productId");

  if (!isUuid(productId)) {
    return saveErrorState(values, PRODUCT_NOT_FOUND_ERROR);
  }

  const validation = validateValues(values);
  if (!validation.ok) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: validation.fieldErrors,
      values,
    };
  }

  let updated;
  try {
    updated = await updateProduct(business.id, productId, validation.input);
  } catch (error) {
    return saveErrorState(
      values,
      isCheckViolation(error) ? CHECK_CONSTRAINT_ERROR : GENERIC_SAVE_ERROR,
    );
  }

  if (!updated) {
    return saveErrorState(values, PRODUCT_NOT_FOUND_ERROR);
  }

  revalidatePath("/products");
  redirect("/products");
}

export async function deactivateProductAction(
  _prevState: DeactivateProductState,
  formData: FormData,
): Promise<DeactivateProductState> {
  const { business } = await requireBusinessContext();
  const productId = getString(formData, "productId");

  if (!isUuid(productId)) {
    return { status: "error", message: PRODUCT_NOT_FOUND_ERROR };
  }

  try {
    // Scoped by business_id; never deletes the row.
    await deactivateProduct(business.id, productId);
  } catch {
    return {
      status: "error",
      message: "Could not deactivate the product. Please try again.",
    };
  }

  revalidatePath("/products");
  return { status: "idle" };
}
