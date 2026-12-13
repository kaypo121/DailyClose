"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  NEON_AUTH_SESSION_CHALLENGE_COOKIE_NAME,
  NEON_AUTH_SESSION_COOKIE_NAME,
  NEON_AUTH_SESSION_DATA_COOKIE_NAME,
} from "@neon/auth/server";
import { auth } from "@/lib/auth/server";

const LOCAL_SESSION_COOKIES = [
  NEON_AUTH_SESSION_COOKIE_NAME,
  NEON_AUTH_SESSION_DATA_COOKIE_NAME,
  NEON_AUTH_SESSION_CHALLENGE_COOKIE_NAME,
];

export async function signOutAction(): Promise<void> {
  try {
    await auth.signOut();
  } catch {
    // Fall through to local cookie clearing below.
  }

  // Always clear the local session cookies. This guarantees a local sign-out
  // even when the upstream request fails; without it, a stale token could send
  // the user straight back to the dashboard from the sign-in page.
  try {
    const cookieStore = await cookies();
    for (const name of LOCAL_SESSION_COOKIES) {
      cookieStore.delete(name);
    }
  } catch {
    // Cookie clearing is best-effort; the upstream sign-out may already have
    // cleared them.
  }

  revalidatePath("/", "layout");
  redirect("/auth/sign-in");
}
