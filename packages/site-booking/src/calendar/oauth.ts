// The client's own sign-in with Google or Microsoft (the OAuth
// authorisation code flow, offline access; pages read 2026-12-23). The
// narrowest scope that reads and writes events in their own calendar.
import type { Provider } from "./all";
import type { CalHttp } from "./http";

const AT = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    scope: "https://www.googleapis.com/auth/calendar.events.owned",
    more: { access_type: "offline", prompt: "consent" },
  },
  outlook: {
    authorize: "https://login.microsoftonline.com/common/oauth2/v2.0"
      + "/authorize",
    token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    scope: "offline_access Calendars.ReadWrite",
    more: { response_mode: "query" },
  },
} as const;

export interface CalendarApp { id: string; secret: string }

export function calendarAuthorizeUrl(p: Provider, a: { clientId: string;
  redirectUri: string; state: string }): string {
  const q = new URLSearchParams({ client_id: a.clientId,
    redirect_uri: a.redirectUri, response_type: "code",
    scope: AT[p].scope, state: a.state, ...AT[p].more });
  return `${AT[p].authorize}?${q}`;
}

export type Token =
  | { ok: true; access: string; lastsS: number; refresh?: string }
  /** `dead`: the client's grant is over and they must sign in again. */
  | { ok: false; dead: boolean };

async function ask(http: CalHttp, p: Provider, app: CalendarApp,
  form: Record<string, string>): Promise<Token> {
  try {
    const r = await http({ method: "POST", url: AT[p].token, headers: {
      "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: app.id,
      client_secret: app.secret, ...form }).toString() });
    const j = JSON.parse(r.body) as { access_token?: unknown;
      refresh_token?: unknown; expires_in?: unknown; error?: unknown };
    if (r.status !== 200 || typeof j.access_token !== "string") {
      return { ok: false, dead: j.error === "invalid_grant" };
    }
    return { ok: true, access: j.access_token,
      lastsS: Number(j.expires_in) || 0,
      ...(typeof j.refresh_token === "string"
        ? { refresh: j.refresh_token } : {}) };
  } catch { return { ok: false, dead: false }; }
}

export const exchangeCode = (http: CalHttp, p: Provider,
  app: CalendarApp, code: string, redirectUri: string) =>
  ask(http, p, app, { grant_type: "authorization_code", code,
    redirect_uri: redirectUri });

export const refreshToken = (http: CalHttp, p: Provider,
  app: CalendarApp, refresh: string) =>
  ask(http, p, app, { grant_type: "refresh_token",
    refresh_token: refresh });
