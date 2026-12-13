"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/server";
import {
  getString,
  normalizeEmail,
  safeAuthMessage,
  validateEmail,
} from "@/lib/validation/auth";

export type SignInState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
  values?: {
    email?: string;
  };
};

const GENERIC_SIGN_IN_ERROR =
  "Could not sign you in. Please check your details and try again.";

function getErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const record = error as Record<string, unknown>;
  if (typeof record.code === "string") return record.code;
  const nested = record.error;
  if (nested && typeof nested === "object") {
    const nestedCode = (nested as Record<string, unknown>).code;
    if (typeof nestedCode === "string") return nestedCode;
  }
  return undefined;
}

export async function signInAction(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = normalizeEmail(getString(formData, "email"));
  const password =
    typeof formData.get("password") === "string"
      ? String(formData.get("password"))
      : "";

  const fieldErrors = {
    email: validateEmail(email) ?? undefined,
    password: password ? undefined : "Please enter your password.",
  };

  if (fieldErrors.email || fieldErrors.password) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values: { email },
    };
  }

  let result: Awaited<ReturnType<typeof auth.signIn.email>>;
  try {
    result = await auth.signIn.email({
      email,
      password,
    });
  } catch {
    return {
      status: "error",
      message: GENERIC_SIGN_IN_ERROR,
      fieldErrors: {},
      values: { email },
    };
  }

  if (result.error) {
    return {
      status: "error",
      message: safeAuthMessage(
        getErrorCode(result.error),
        GENERIC_SIGN_IN_ERROR,
      ),
      fieldErrors: {},
      values: { email },
    };
  }

  // Sign-in succeeded and set the session cookie on this Server Action
  // response. Loading the dashboard issues a new request that can read it.
  // We intentionally do not call `auth.getSession()` here: session reads use the
  // incoming request headers and cannot see cookies set during this same action.
  revalidatePath("/", "layout");
  redirect("/dashboard");
}
