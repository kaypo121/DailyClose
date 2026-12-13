"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type SignInState } from "./actions";

const initialState: SignInState = { status: "idle" };

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-medium text-emerald-800">Welcome back</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-950">
          Sign in to DailyClose
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Sign in to view your shop dashboard and records.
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
            aria-describedby={state.fieldErrors?.email ? "signin-email-error" : undefined}
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="you@example.com"
          />
          {state.fieldErrors?.email ? (
            <p id="signin-email-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-stone-800">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={state.fieldErrors?.password ? true : undefined}
            aria-describedby={state.fieldErrors?.password ? "signin-password-error" : undefined}
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-emerald-700/20 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4"
            placeholder="Your password"
          />
          {state.fieldErrors?.password ? (
            <p id="signin-password-error" className="mt-1.5 text-sm text-rose-700" role="alert">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600">
        New to DailyClose?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-emerald-800 underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
