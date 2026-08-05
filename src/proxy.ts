import { clerkMiddleware } from "@clerk/nextjs/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return clerkMiddleware()(request, {} as never);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static  (static files)
     * - _next/image   (image optimisation)
     * - favicon.ico   (browser favicon)
     * - public assets (svg, png, jpg, jpeg, gif, webp)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};