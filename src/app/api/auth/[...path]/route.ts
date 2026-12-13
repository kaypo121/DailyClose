import { auth } from "@/lib/auth/server";

/**
 * Neon Managed Better Auth API proxy.
 * Proxies auth requests to the configured Neon Auth instance.
 *
 * All HTTP methods supported by the current Neon Auth SDK handler are exported.
 * The handler is resolved lazily per request to avoid env-dependent module-load
 * failures during build.
 */
type RouteContext = { params: Promise<{ path: string[] }> };

const getHandler = () => auth.handler();

export async function GET(request: Request, context: RouteContext) {
  return getHandler().GET(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  return getHandler().POST(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return getHandler().PUT(request, context);
}

export async function DELETE(request: Request, context: RouteContext) {
  return getHandler().DELETE(request, context);
}

export async function PATCH(request: Request, context: RouteContext) {
  return getHandler().PATCH(request, context);
}
