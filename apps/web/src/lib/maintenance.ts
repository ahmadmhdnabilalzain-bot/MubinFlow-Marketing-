// The maintenance switch: while MARKETING_MAINTENANCE is "1", every
// address answers 503 with Retry-After, except /health (so the host can
// still see the process is up). The page is plain: no script, no
// outside file, and nothing about the app inside.
import { clientGroupShown, clientLine }
  from "../../../../org/client-arabic/lines";

export const MAINTENANCE_FLAG = "MARKETING_MAINTENANCE";
type Env = Record<string, string | undefined>;

export const maintenanceOn = (env: Env = process.env): boolean =>
  env[MAINTENANCE_FLAG] === "1";

/** Seconds to wait before trying again: 300 unless set (1 to 86400). */
export function retryAfter(env: Env = process.env): number {
  const n = Number(env.MARKETING_MAINTENANCE_RETRY_SECONDS);
  return Number.isInteger(n) && n >= 1 && n <= 86_400 ? n : 300;
}

/** The addresses that stay up while the rest is switched off. */
export const staysUp = (pathname: string): boolean =>
  pathname === "/health" || pathname === "/health/";

const BODY = clientLine("app-pages.maintenanceBody");
// the Arabic paragraph is on the page once its group is shown in Arabic
const ARABIC = clientGroupShown("app-pages.maintenanceBody")
  ? `\n<p dir="rtl" lang="ar" style="margin:0">${BODY.ar}</p>` : "";

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Back soon</title></head>
<body style="margin:0;display:grid;min-height:100vh;place-items:center;
background:#fbfaf7;color:#1b1d20;font:16px/1.6 system-ui,sans-serif">
<main style="max-width:26rem;padding:2rem;text-align:center">
<h1 style="font-size:1.4rem;margin:0 0 .5rem">We are making an update</h1>
<p style="margin:0 0 1rem">${BODY.en}</p>${ARABIC}</main></body></html>`;

/** The 503 for a switched-off address (JSON for the API, a page for
 * the rest), or null when the address stays up or the switch is off. */
export function maintenanceReply(pathname: string, env: Env = process.env):
Response | null {
  if (!maintenanceOn(env) || staysUp(pathname)) return null;
  const api = pathname === "/api" || pathname.startsWith("/api/");
  return new Response(api ? JSON.stringify({ error: "maintenance",
    retryAfterSeconds: retryAfter(env) }) : PAGE, { status: 503, headers: {
    "Retry-After": String(retryAfter(env)),
    "Content-Type": api ? "application/json" : "text/html; charset=utf-8",
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": "default-src 'none'; "
      + "style-src 'unsafe-inline'; frame-ancestors 'none'",
    "X-Robots-Tag": "noindex, nofollow, noarchive" } });
}
