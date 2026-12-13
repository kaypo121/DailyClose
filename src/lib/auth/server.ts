import { createNeonAuth } from "@neon/auth/next/server";
import { requiredEnv } from "@/lib/env";

/**
 * Server-side Neon Auth instance.
 *
 * Environment variables (server-only, never expose to browser):
 * - NEON_AUTH_BASE_URL
 * - NEON_AUTH_COOKIE_SECRET (>= 32 chars)
 *
 * The instance is created lazily so importing this module does not fail at
 * build time when env vars are not present; it fails clearly on first actual
 * use if required configuration is missing.
 */
function createAuth() {
  const baseUrl = requiredEnv("NEON_AUTH_BASE_URL");
  const cookieSecret = requiredEnv("NEON_AUTH_COOKIE_SECRET");

  if (cookieSecret.length < 32) {
    throw new Error(
      "NEON_AUTH_COOKIE_SECRET must be at least 32 characters long.",
    );
  }

  return createNeonAuth({
    baseUrl,
    cookies: {
      secret: cookieSecret,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

let _auth: Auth | undefined;

export function getAuth(): Auth {
  if (!_auth) {
    _auth = createAuth();
  }
  return _auth;
}

/**
 * Lazy proxy so existing/docs-style usage works (`auth.handler()`,
 * `auth.middleware()`, `auth.getSession()`, etc.) while keeping the clear
 * missing-env failure at first real use instead of module import time.
 */
export const auth: Auth = new Proxy({} as Auth, {
  get(_target, prop) {
    const instance = getAuth();
    const value = Reflect.get(instance as object, prop);
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(instance)
      : value;
  },
});
