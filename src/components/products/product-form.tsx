"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ProductFormState } from "@/app/products/actions";
import type { ProductFormValues } from "@/lib/validation/product";

const initialState: ProductFormState = { status: "idle" };

const inputClassName =
  "mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4";

export function ProductForm({
  action,
  submitLabel,
  pendingLabel,
  initialValues,
  productId,
}: {
  action: (
    state: ProductFormState,
    formData: FormData,
  ) => Promise<ProductFormState>;
  submitLabel: string;
  pendingLabel: string;
  initialValues: ProductFormValues;
  productId?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const values = state.values ?? initialValues;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      {state.status === "error" && state.message ? (
        <div
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="space-y-5" noValidate>
        {productId ? (
          <input type="hidden" name="productId" value={productId} />
        ) : null}

        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-stone-800"
          >
            Product name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={120}
            defaultValue={values.name}
            aria-invalid={state.fieldErrors?.name ? true : undefined}
            aria-describedby={state.fieldErrors?.name ? "product-name-error" : undefined}
            className={inputClassName}
            placeholder="e.g. Leather sandals"
          />
          {state.fieldErrors?.name ? (
            <p id="product-name-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="variation"
            className="block text-sm font-medium text-stone-800"
          >
            Variation <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <input
            id="variation"
            name="variation"
            type="text"
            maxLength={80}
            defaultValue={values.variation}
            aria-invalid={state.fieldErrors?.variation ? true : undefined}
            aria-describedby={
              state.fieldErrors?.variation
                ? "product-variation-error"
                : "product-variation-hint"
            }
            className={inputClassName}
            placeholder="e.g. Size 42 / Black leather"
          />
          {state.fieldErrors?.variation ? (
            <p
              id="product-variation-error"
              className="mt-1.5 text-sm text-rose-700"
              role="alert"
            >
              {state.fieldErrors.variation}
            </p>
          ) : (
            <p id="product-variation-hint" className="mt-1.5 text-sm text-stone-500">
              Add a size, colour, or style if this product has one.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="currentUnitCost"
              className="block text-sm font-medium text-stone-800"
            >
              Purchase cost (GH₵)
            </label>
            <input
              id="currentUnitCost"
              name="currentUnitCost"
              type="text"
              inputMode="decimal"
              required
              defaultValue={values.currentUnitCost}
              aria-invalid={state.fieldErrors?.currentUnitCost ? true : undefined}
              aria-describedby={
                state.fieldErrors?.currentUnitCost
                  ? "product-cost-error"
                  : "product-cost-hint"
              }
              className={inputClassName}
              placeholder="e.g. 85.00"
            />
            {state.fieldErrors?.currentUnitCost ? (
              <p
                id="product-cost-error"
                className="mt-1.5 text-sm text-rose-700"
                role="alert"
              >
                {state.fieldErrors.currentUnitCost}
              </p>
            ) : (
              <p id="product-cost-hint" className="mt-1.5 text-sm text-stone-500">
                What you paid per unit. Use up to 2 decimal places.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="defaultSellingPrice"
              className="block text-sm font-medium text-stone-800"
            >
              Suggested selling price (GH₵){" "}
              <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <input
              id="defaultSellingPrice"
              name="defaultSellingPrice"
              type="text"
              inputMode="decimal"
              defaultValue={values.defaultSellingPrice}
              aria-invalid={
                state.fieldErrors?.defaultSellingPrice ? true : undefined
              }
              aria-describedby={
                state.fieldErrors?.defaultSellingPrice
                  ? "product-price-error"
                  : "product-price-hint"
              }
              className={inputClassName}
              placeholder="e.g. 120.00"
            />
            {state.fieldErrors?.defaultSellingPrice ? (
              <p
                id="product-price-error"
                className="mt-1.5 text-sm text-rose-700"
                role="alert"
              >
                {state.fieldErrors.defaultSellingPrice}
              </p>
            ) : (
              <p id="product-price-hint" className="mt-1.5 text-sm text-stone-500">
                Leave blank if you do not have a price yet.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row-reverse sm:justify-start">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {pending ? pendingLabel : submitLabel}
          </button>
          <Link
            href="/products"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3 text-base font-semibold text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:w-auto"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
