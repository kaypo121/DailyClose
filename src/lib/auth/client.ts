"use client";

import { createAuthClient } from "@neon/auth/next";

/**
 * Browser-side Neon Auth client.
 * Used by client components for auth interactions (e.g. sign-out / session hooks).
 * No secrets are embedded here; it uses the app's /api/auth proxy route.
 */
export const authClient = createAuthClient();
