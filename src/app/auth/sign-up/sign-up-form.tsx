"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction, type SignUpState } from "./actions";

const initialState: SignUpState = { status: "idle" };

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initialState);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-medium text-emerald-800">Create account</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-950">
          Set up your DailyClose account
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Create an account to start recording your shop&apos;s daily sales and
          expenses.
        </p>
      </div>

      {state.status === "created" ? (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-950"
          role="status"
          aria-live="polite"
        >
          <p className="font-medium">Account created</p>
          <p className="mt-1 leading-6">{state.message}</p>
          <p className="mt-3 leading-6">
            You can{" "}
            <Link
              href="/auth/sign-in"
              className="font-medium text-emerald-800 underline underline-offset-2"
            >
              sign in here
            </Link>
            .
          </p>
        </div>
      ) : null}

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
          <label htmlFor="name" className="block text-sm font-medium text-stone-800">
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            defaultValue={state.values?.name ?? ""}
            aria-invalid={state.fieldErrors?.name ? true : undefined}
            aria-describedby={state.fieldErrors?.name ? "name-error" : undefined}
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="e.g. Ama Mensah"
          />
          {state.fieldErrors?.name ? (
            <p id="name-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-stone-800">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state.values?.email ?? ""}
            aria-invalid={state.fieldErrors?.email ? true : undefined}
            aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="you@example.com"
          />
          {state.fieldErrors?.email ? (
            <p id="email-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-stone-800"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={state.fieldErrors?.password ? true : undefined}
            aria-describedby={state.fieldErrors?.password ? "password-error password-hint" : "password-hint"}
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="At least 8 characters"
          />
          <p id="password-hint" className="mt-1.5 text-sm text-stone-500">
            Use at least 8 characters.
          </p>
          {state.fieldErrors?.password ? (
            <p id="password-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link
          href="/auth/sign-in"
          className="font-medium text-emerald-800 underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
