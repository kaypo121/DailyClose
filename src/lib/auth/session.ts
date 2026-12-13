import "server-only";

import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  emailVerified?: boolean;
};

type SessionResult = {
  user: SessionUser;
} | null;

/**
 * Server-side session read.
 * Must be called from a server context (Server Component / Server Action / Route Handler).
 * Uses connection() so cookie/session access happens at request time (compatible with Cache Components).
 */
export async function getServerSession(): Promise<SessionResult> {
  // Opt into request-time rendering before reading cookies/session.
  await connection();
  try {
    const result = await auth.getSession();
    const data = result?.data as { user?: SessionUser } | null | undefined;
    if (data?.user?.id && data.user.email) {
      return { user: data.user };
    }
    return null;
  } catch {
    // Fail closed: treat session lookup failures as unauthenticated.
    return null;
  }
}

/**
 * Server-side guard for protected pages/actions.
 * Never trust browser-provided user identity.
 */
export async function requireUser(): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/auth/sign-in");
  }
  return session.user;
}
