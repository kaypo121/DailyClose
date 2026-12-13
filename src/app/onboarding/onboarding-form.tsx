"use client";

import { useActionState } from "react";
import { createBusinessAction, type OnboardingState } from "./actions";

const initialState: OnboardingState = { status: "idle" };

export function OnboardingForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(
    createBusinessAction,
    initialState,
  );

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-medium text-emerald-800">Business setup</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-950">
          Register your business
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Tell us the name of your shop. This is how it will appear on your
          dashboard.
        </p>
        <p className="mt-2 text-sm text-stone-500">
          Signed in as <span className="font-medium text-stone-700">{email}</span>
        </p>
      </div>

      {state.status === "error" && state.message ? (
        <div
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="businessName"
            className="block text-sm font-medium text-stone-800"
          >
            Business name
          </label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            autoComplete="organization"
            required
            defaultValue={state.values?.businessName ?? ""}
            aria-invalid={state.fieldErrors?.businessName ? true : undefined}
            aria-describedby={
              state.fieldErrors?.businessName
                ? "onboarding-business-name-error"
                : "onboarding-business-name-hint"
            }
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="e.g. Ama's Footwear"
          />
          {state.fieldErrors?.businessName ? (
            <p
              id="onboarding-business-name-error"
              className="mt-1.5 text-sm text-rose-700"
              role="alert"
            >
              {state.fieldErrors.businessName}
            </p>
          ) : (
            <p
              id="onboarding-business-name-hint"
              className="mt-1.5 text-sm text-stone-500"
            >
              Currency (GHS) and timezone (Africa/Accra) are set automatically.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Creating business..." : "Create business"}
        </button>
      </form>
    </div>
  );
}
