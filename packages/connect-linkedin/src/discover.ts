// What a token gives access to: the Pages the member administers
// (the access page), a Page's name (the lookup page) and, when the
// application's id and secret are held, the scopes the token was
// granted (the introspection page).
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { AUTH, type LiCtx } from "./ctx";
import { isOrg, send, type Ans, type Json } from "./api";
import { ALL_SCOPES } from "./pages";
import { appOf } from "./session";

/** The Pages the member holds the ADMINISTRATOR role on, first 100. */
export async function adminOf(ctx: LiCtx, client: string, token: string):
  Ans<{ orgs: string[] }> {
  const r = await send(ctx, client, token, { method: "GET",
    path: "organizationAcls", query: "q=roleAssignee&role=ADMINISTRATOR"
      + "&state=APPROVED&count=100&start=0" });
  if (!r.ok) return r;
  const rows: Json[] = Array.isArray(r.json.elements) ? r.json.elements
    : [];
  const orgs = rows.map((e) => e.organization).filter(isOrg);
  return marketingOk({ orgs: [...new Set(orgs)] });
}

/** Picks the Page: the one named, or the only one. */
export function chooseOrg(orgs: string[], id?: string) {
  const want = id === undefined ? undefined : `urn:li:organization:${id}`;
  const fit = want ? orgs.filter((o) => o === want) : orgs;
  if (fit.length === 1) return marketingOk({ org: fit[0]! });
  return marketingRefuse(fit.length === 0 ? "not-found" : "invalid-input",
    fit.length === 0 ? "this member holds no approved ADMINISTRATOR role "
      + (want ? "on that Page" : "on any Page")
      : "more than one Page fits; say which with organizationId");
}

/** The administered Page whose page address is `word`, if any. */
export async function byVanity(ctx: LiCtx, client: string, token: string,
  orgs: string[], word: string): Promise<string | undefined> {
  for (const org of orgs.slice(0, 20)) {
    const r = await send(ctx, client, token, { method: "GET",
      path: `organizations/${org.split(":")[3]}` });
    const v = r.ok ? r.json.vanityName : undefined;
    if (typeof v === "string" && v.toLowerCase() === word.toLowerCase()) {
      return org;
    }
  }
  return undefined;
}

/** The Page's name, if the lookup page lets this token read it. */
export async function nameOf(ctx: LiCtx, client: string, token: string,
  org: string): Promise<string | undefined> {
  const r = await send(ctx, client, token, { method: "GET",
    path: `organizations/${org.split(":")[3]}` });
  const n = r.ok ? r.json.localizedName : undefined;
  return typeof n === "string" ? n.slice(0, 200) : undefined;
}

/** The scopes the token holds, or undefined when they cannot be read
 * (no application id and secret, or LinkedIn did not say). */
export async function scopesOf(ctx: LiCtx, client: string, token: string):
  Promise<string[] | undefined> {
  const app = await appOf(ctx);
  if (!app.ok) return undefined;
  const body = new URLSearchParams({ client_id: app.id,
    client_secret: app.secret, token }).toString();
  const r = await send(ctx, client, "", { method: "POST", token: false,
    url: `${AUTH}/introspectToken`, bytes: { data:
      new TextEncoder().encode(body),
    type: "application/x-www-form-urlencoded" } }, [app.secret]);
  const s = r.ok && r.json.active === true ? r.json.scope : undefined;
  return typeof s === "string" ? s.split(/[,\s]+/).filter(Boolean)
    : undefined;
}

/** What the connector needs that the token lacks. */
export const missingOf = (have: string[] | undefined): string[] =>
  have === undefined ? [] : ALL_SCOPES.filter((s) => !have.includes(s));
