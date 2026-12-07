// What a token gives access to: the permissions it holds, and the
// Page and Instagram professional account behind it.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isId, type Ans, type Json } from "./graph";
import { NEEDS } from "./pages";
import type { Session } from "./session";

const FIELDS = "id,name,access_token,"
  + "instagram_business_account{id,username}";

/** The permissions the platform lists as granted. */
export async function granted(ctx: MetaCtx, client: string,
  platform: string, token: string): Ans<{ granted: string[] }> {
  const r = await graph(ctx, { client, platform }, token, "me/permissions");
  if (!r.ok) return r;
  const rows: Json[] = Array.isArray(r.json.data) ? r.json.data : [];
  return marketingOk({ granted: rows.filter((p) => p.status === "granted")
    .map((p) => String(p.permission)) });
}

/** What the platform needs that the token lacks. */
export const missingFor = (platform: "instagram" | "facebook",
  have: string[]): string[] =>
  NEEDS[platform].filter((p) => !have.includes(p));

/** The Pages the token can act on, each with its Instagram account. */
export async function pagesOf(ctx: MetaCtx, client: string,
  platform: string, token: string): Ans<{ pages: Json[] }> {
  const r = await graph(ctx, { client, platform }, token, "me/accounts",
    { fields: FIELDS, limit: 100 });
  if (!r.ok) return r;
  const pages: Json[] = Array.isArray(r.json.data) ? r.json.data : [];
  return marketingOk({ pages });
}

/** Picks the Page behind the link: the one named, or the only one. */
export function choosePage(platform: "instagram" | "facebook",
  pages: Json[], pageId?: string) {
  const fit = pages.filter((p) => isId(p.id)
    && (!p.instagram_business_account?.id
      || isId(p.instagram_business_account.id))
    && (pageId ? p.id === pageId : true)
    && (platform === "facebook" || p.instagram_business_account?.id));
  if (fit.length === 1) return marketingOk({ page: fit[0] as Json });
  // Names help the client choose; ids stay out of messages.
  const names = pages.map((p) => String(p.name)).join(", ");
  return marketingRefuse(fit.length === 0 ? "not-found" : "invalid-input",
    fit.length === 0
      ? `no Page${platform === "instagram" ? " with an Instagram "
        + "professional account" : ""} behind this token; Pages seen: `
        + (names || "none")
      : `more than one Page fits; say which with pageId; Pages: ${names}`);
}

/** The session a chosen Page gives. */
export function sessionOf(user: string, page: Json): Session {
  const ig = page.instagram_business_account as Json | undefined;
  return { v: 1, user, page: String(page.id),
    pageToken: String(page.access_token ?? user),
    pageName: String(page.name ?? ""),
    ...(ig?.id ? { ig: String(ig.id), igName: String(ig.username ?? "") }
      : {}) };
}
