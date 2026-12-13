"use client";

import { useActionState } from "react";
import {
  deactivateProductAction,
  type DeactivateProductState,
} from "@/app/products/actions";

const initialState: DeactivateProductState = { status: "idle" };

export function DeactivateProductButton({
  productId,
}: {
  productId: string;
}) {
  const [state, formAction, pending] = useActionState(
    deactivateProductAction,
    initialState,
  );

  return (
    <form action={formAction} className="sm:text-right">
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-800 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {pending ? "Deactivating..." : "Deactivate"}
      </button>
      {state.status === "error" && state.message ? (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
