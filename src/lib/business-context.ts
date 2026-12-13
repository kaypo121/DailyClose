import "server-only";

import { redirect } from "next/navigation";
import { requireUser, type SessionUser } from "@/lib/auth/session";
import { getBusinessByOwnerId, type Business } from "@/lib/businesses";

export type BusinessContext = {
  user: SessionUser;
  business: Business;
};

/**
 * Resolve the authenticated user and the business they own.
 *
 * - Identity always comes from the server-side session.
 * - Users without a business are sent to onboarding.
 * - Callers must use `business.id` for every business-scoped query; never a
 *   browser-provided identifier.
 */
export async function requireBusinessContext(): Promise<BusinessContext> {
  const user = await requireUser();
  const business = await getBusinessByOwnerId(user.id);

  if (!business) {
    redirect("/onboarding");
  }

  return { user, business };
}
