// Runs before every page: gives the page a fresh nonce and the
// policy that goes with it. Scripts run only with the nonce.
import { NextResponse, type NextRequest } from "next/server";

export function policy(nonce: string, dev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
      + (dev ? " 'unsafe-eval'" : ""),
    `style-src 'self' 'nonce-${nonce}'` + (dev ? " 'unsafe-inline'" : ""),
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'" + (dev ? " ws: wss:" : ""),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function proxy(req: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = policy(nonce, process.env.NODE_ENV !== "production");
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = { matcher: [{
  source: "/((?!_next/static|_next/image|favicon.ico).*)",
  missing: [{ type: "header", key: "next-router-prefetch" },
    { type: "header", key: "purpose", value: "prefetch" }] }] };
