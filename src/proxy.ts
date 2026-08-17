import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const LOOKUP_WINDOW_MS = 60_000;
const LOOKUP_LIMIT = 8;
const DEFAULT_LIMIT = 40;

export function proxy(request: NextRequest) {
  const ip = clientIp(request);
  const pathname = request.nextUrl.pathname;
  const expensive = isLookupPath(pathname);
  const limit = expensive ? LOOKUP_LIMIT : DEFAULT_LIMIT;
  const result = rateLimit(
    `${ip}:${expensive ? "lookup" : "api"}`,
    limit,
    LOOKUP_WINDOW_MS,
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: "Demasiadas consultas. Esperá un momento y volvé a intentar." },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.retryAfterSec),
          "X-RateLimit-Limit": String(limit),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  const response = NextResponse.next();
  response.headers.set("X-RateLimit-Limit", String(limit));
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  return response;
}

function isLookupPath(pathname: string) {
  return (
    pathname.startsWith("/api/deudores") ||
    pathname.startsWith("/api/denunciados")
  );
}

export const config = {
  matcher: "/api/:path*",
};
