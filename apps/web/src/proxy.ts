// Runs before every page: gives the page a fresh nonce and the
// policy that goes with it. Scripts run only with the nonce.
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE } from "./i18n/config";
import { cookiePath } from "./lib/base-path";
import { switchedOff } from "./server/flags";
import { langOf, withLocaleCookie } from "./lib/lang-param";

/** Only the client's job page may show a private-link frame, and only
 * of a secure address (a local one while developing). */
export function policy(nonce: string, dev: boolean,
  frames = false): string {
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
    ...(frames ? [`frame-src https:${dev ? " http://127.0.0.1:*"
      + " http://localhost:*" : ""}`] : []),
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function proxy(req: NextRequest) {
  if (switchedOff(req.nextUrl.pathname)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const nonce = btoa(crypto.randomUUID());
  const csp = policy(nonce, process.env.NODE_ENV !== "production",
    /^\/client\/job\/[^/]+\/?$/.test(req.nextUrl.pathname));
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  const lang = langOf(req.nextUrl);
  if (lang) headers.set("cookie",
    withLocaleCookie(req.headers.get("cookie"), lang));
  headers.set("Content-Security-Policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", csp);
  if (lang) res.cookies.set(LOCALE_COOKIE, lang, { path: cookiePath(),
    sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

export const config = { matcher: [{
  source: "/((?!_next/static|_next/image|favicon.ico).*)",
  missing: [{ type: "header", key: "next-router-prefetch" },
    { type: "header", key: "purpose", value: "prefetch" }] }] };
