"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/server";
import {
  getString,
  normalizeEmail,
  safeAuthMessage,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/validation/auth";

export type SignUpState = {
  status: "idle" | "error" | "created";
  message?: string;
  fieldErrors?: {
    name?: string;
    email?: string;
    password?: string;
  };
  values?: {
    name?: string;
    email?: string;
  };
};

const GENERIC_SIGN_UP_ERROR =
  "Could not create your account. Please try again.";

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

type SignUpResultData = {
  user?: { emailVerified?: boolean | null } | null;
  session?: unknown | null;
  token?: string | null;
};

export async function signUpAction(
  _prevState: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const name = getString(formData, "name");
  const email = normalizeEmail(getString(formData, "email"));
  const password =
    typeof formData.get("password") === "string"
      ? String(formData.get("password"))
      : "";

  const fieldErrors = {
    name: validateName(name) ?? undefined,
    email: validateEmail(email) ?? undefined,
    password: validatePassword(password) ?? undefined,
  };

  if (fieldErrors.name || fieldErrors.email || fieldErrors.password) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values: { name, email },
    };
  }

  let result: Awaited<ReturnType<typeof auth.signUp.email>>;
  try {
    result = await auth.signUp.email({
      name,
      email,
      password,
    });
  } catch {
    return {
      status: "error",
      message: GENERIC_SIGN_UP_ERROR,
      fieldErrors: {},
      values: { name, email },
    };
  }

  if (result.error) {
    return {
      status: "error",
      message: safeAuthMessage(
        getErrorCode(result.error),
        GENERIC_SIGN_UP_ERROR,
      ),
      fieldErrors: {},
      values: { name, email },
    };
  }

  // Email verification is optional for this Neon Auth project, so sign-up
  // normally returns a session token (and sets the session cookie) right away.
  // Do NOT treat `user.emailVerified === false` as "verification required":
  // with optional verification the flag stays false while the session is real.
  //
  // If the project is later configured to require verification, sign-up can
  // succeed without creating a session and the token is absent.
  const data = (result.data ?? null) as SignUpResultData | null;
  const hasSession = Boolean(data?.session || data?.token);

  if (!hasSession) {
    return {
      status: "created",
      message:
        "Your account was created. If email verification is required, check your inbox, then sign in.",
      fieldErrors: {},
      values: { name, email },
    };
  }

  // The session cookie was set by `signUp.email` on this Server Action response.
  // Loading the dashboard issues a new request, which can read that cookie.
  // We intentionally do not call `auth.getSession()` here: session reads use the
  // incoming request headers and cannot see cookies set during this same action.
  revalidatePath("/", "layout");
  redirect("/dashboard");
}
