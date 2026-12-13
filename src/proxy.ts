import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

/**
 * Next.js 16 route protection (proxy convention).
 *
 * Protects future authenticated app routes while leaving public routes and the
 * existing demo homepage accessible:
 * - Public (no auth required): /, /auth/sign-in, /auth/sign-up, /api/auth/*
 * - Protected (auth required): /dashboard/*, /onboarding/*, /products/*
 *
 * The auth pages are included in the matcher so the middleware can refresh the
 * signed session cache before the page renders. Their gates then redirect
 * already-signed-in users to the dashboard.
 *
 * The middleware is created lazily so missing env vars fail clearly on first
 * matched request (not at module import/build time).
 */
let _middleware:
  | ((request: NextRequest) => Promise<Response>)
  | undefined;

function getMiddleware() {
  if (!_middleware) {
    _middleware = auth.middleware({
      loginUrl: "/auth/sign-in",
    });
  }
  return _middleware;
}

export default async function proxy(request: NextRequest) {
  return getMiddleware()(request);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/products/:path*",
    "/auth/sign-in/:path*",
    "/auth/sign-up/:path*",
  ],
};
