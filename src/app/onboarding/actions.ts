"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import {
  createBusiness,
  getBusinessByOwnerId,
  isUniqueViolation,
  type Business,
} from "@/lib/businesses";
import {
  normalizeBusinessName,
  validateBusinessName,
} from "@/lib/validation/business";

export type OnboardingState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: {
    businessName?: string;
  };
  values?: {
    businessName?: string;
  };
};

const GENERIC_CREATE_ERROR =
  "Could not create your business. Please try again.";

export async function createBusinessAction(
  _prevState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  // Owner identity comes exclusively from the verified server-side session.
  const user = await requireUser();

  const rawName = formData.get("businessName");
  const businessName = normalizeBusinessName(
    typeof rawName === "string" ? rawName : "",
  );

  const fieldError = validateBusinessName(businessName);

  if (fieldError) {
    return {
      status: "error",
      message: "Please fix the highlighted field.",
      fieldErrors: { businessName: fieldError },
      values: { businessName },
    };
  }

  // Pre-check for UX; the unique constraint remains the source of truth.
  let existing: Business | null;
  try {
    existing = await getBusinessByOwnerId(user.id);
  } catch {
    return {
      status: "error",
      message: GENERIC_CREATE_ERROR,
      fieldErrors: {},
      values: { businessName },
    };
  }

  // Keep redirect() outside the database error catch so NEXT_REDIRECT is never
  // swallowed and turned into a form error.
  if (existing) {
    redirect("/dashboard");
  }

  try {
    await createBusiness(user.id, businessName);
  } catch (error) {
    if (!isUniqueViolation(error)) {
      return {
        status: "error",
        message: GENERIC_CREATE_ERROR,
        fieldErrors: {},
        values: { businessName },
      };
    }
    // Concurrent submission already created this user's business; treat it as
    // success and let the redirect below take the user to the dashboard.
  }

  // Refresh only the affected routes, not the whole application layout.
  revalidatePath("/dashboard");
  revalidatePath("/onboarding");
  redirect("/dashboard");
}
