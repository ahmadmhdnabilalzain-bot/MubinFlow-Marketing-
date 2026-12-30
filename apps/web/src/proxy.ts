// Runs before every page: gives the page a fresh nonce and the
// policy that goes with it. Scripts run only with the nonce.
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE } from "./i18n/config";
import { cookiePath } from "./lib/base-path";
import { switchedOff } from "./server/flags";
import { bodyRefused } from "./lib/body-limit";
import { langOf, withLocaleCookie } from "./lib/lang-param";
import { maintenanceReply } from "./lib/maintenance";
import { correlationOf }
  from "@payroll/marketing-worker-service/error-log";

const HOST = /^(\*\.)?[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;

/** The hosts a private link may live on: `MARKETING_STAGING_HOSTS`,
 * comma-set (`preview.example.ae`, `*.stage.example.ae`). */
export function stagingHosts(
  env: Record<string, string | undefined> = process.env): string[] {
  return (env.MARKETING_STAGING_HOSTS ?? "").split(",")
    .map((h) => h.trim().toLowerCase()).filter((h) => HOST.test(h));
}

/** Only the client's job page may show a private-link frame, and only
 * of a named secure host (any secure address, and a local one, only
 * while developing). Everywhere else no frame is allowed. */
export function policy(nonce: string, dev: boolean,
  frames = false, hosts: readonly string[] = []): string {
  const src = !frames ? "'none'" : hosts.length > 0
    ? hosts.map((h) => `https://${h}`).join(" ")
    : dev ? "https: http://127.0.0.1:* http://localhost:*" : "'none'";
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
    `frame-src ${src}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** A short answer made here, never reaching a page: it still carries
 * the policy that forbids every frame, script and outside file. */
const plain = (status: number, body: string, id: string) =>
  new NextResponse(body, { status, headers: {
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Cache-Control": "private, no-store", "x-request-id": id } });

/** With a cookie whose session may have died, or cannot be read, the
 * page is told which of the client's paths was asked for; a caller's
 * own header never passes. */
function passBack(req: NextRequest, headers: Headers) {
  headers.delete("x-mf-back");
  const { pathname, search } = req.nextUrl;
  if (req.method === "GET" && req.cookies.has("mf_session")
    && /^\/client(\/|$)/.test(pathname)) {
    headers.set("x-mf-back", `${pathname}${search}`);
  }
}

/** A chat asked for by someone signed out is where the next sign-in
 * lands (LEDGER 5bz); the chat page forgets it once it shows. */
function keepChat(req: NextRequest, res: NextResponse) {
  const { pathname, search } = req.nextUrl;
  if (req.method !== "GET" || req.cookies.has("mf_session")) return;
  if (!/^\/client\/(chat|job\/)/.test(pathname)) return;
  res.cookies.set("mf_back", `${pathname}${search}`,
    { path: cookiePath(), sameSite: "lax", maxAge: 60 * 60 * 24 });
}

export function proxy(req: NextRequest) {
  const id = correlationOf(req.headers.get("x-request-id"));
  const down = maintenanceReply(req.nextUrl.pathname);
  if (down) { down.headers.set("x-request-id", id); return down; }
  if (switchedOff(req.nextUrl.pathname)) return plain(404, "Not found", id);
  const over = bodyRefused(req.method, req.nextUrl.pathname, req.headers);
  if (over) return plain(over, "Too large to send", id);
  const nonce = btoa(crypto.randomUUID());
  const csp = policy(nonce, process.env.NODE_ENV !== "production",
    /^\/client\/job\/[^/]+\/?$/.test(req.nextUrl.pathname),
    stagingHosts());
  const headers = new Headers(req.headers);
  passBack(req, headers);
  headers.set("x-nonce", nonce);
  headers.set("x-request-id", id);
  const lang = langOf(req.nextUrl);
  if (lang) headers.set("cookie",
    withLocaleCookie(req.headers.get("cookie"), lang));
  headers.set("Content-Security-Policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", csp);
  res.headers.set("x-request-id", id);
  keepChat(req, res);
  if (lang) res.cookies.set(LOCALE_COOKIE, lang, { path: cookiePath(),
    sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

// The streamed upload addresses are left out: the proxy would keep only
// the first part of a long body, and the rest would be lost.
export const config = { matcher: [{
  source:
"/((?!_next/(?:static|image)|favicon.ico|client/(?:model/|upload/(?!fin))).*)",
  missing: [{ type: "header", key: "next-router-prefetch" },
    { type: "header", key: "purpose", value: "prefetch" }] }] };
