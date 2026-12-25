// The hosts `web_capture` may open: the client's own site and the
// links it gave at intake, a rival named in a signed document, and a
// reference link the client gave in a signed brief. An agent's say-so,
// an unsigned draft and a social platform's page (unless it is the
// client's own link) are never enough.
import {
  marketingSiteAddressCheck, marketingSiteIsSocial, marketingSiteOwn,
} from "@payroll/contract";
import { marketingIsOwnPreview } from "./toolhost-preview";
import { signedRivals } from "./toolhost-site-rivals";
import type { MarketingToolEnv } from "./toolhost-types";

const SIGNED = ["signed-off", "released"];
const URL_IN = /https?:\/\/[^\s"'<>)]+/g;

/** What a refused address is told, so the agent can act on it. */
export const MARKETING_WEB_HOW = "To add a site, it must be named in a "
  + "signed document: a rival in the signed research dossier or "
  + "competitor watch, or a reference link in the signed client brief "
  + "or creative brief; or be the client's own site or link at intake.";

type Row = Record<string, unknown>;

/** Addresses written in the `siteAddress` and `reference` fields of a
 * value, whatever its depth. */
function written(v: unknown, out: string[], depth = 0): void {
  if (depth > 12 || v === null || typeof v !== "object") return;
  if (Array.isArray(v)) {
    for (const x of v) written(x, out, depth + 1);
    return;
  }
  for (const [k, x] of Object.entries(v as Row)) {
    if (k === "siteAddress" && typeof x === "string") {
      // A site address is often written without its scheme.
      out.push(/^https?:\/\//i.test(x) ? x : `https://${x.trim()}`);
    } else if (k === "reference" && typeof x === "string") {
      out.push(...(x.match(URL_IN) ?? []));
    } else written(x, out, depth + 1);
  }
}

/** The links the client gave in its signed briefs. */
async function referenceLinks(env: MarketingToolEnv): Promise<string[]> {
  const { run, ports } = env;
  const l = await ports.store.list(run.client, "document", (d) =>
    ["client-brief", "creative-brief"].includes(d.envelope.artifact)
    && SIGNED.includes(d.envelope.status));
  if (!l.ok) return [];
  const out: string[] = [];
  for (const r of l.records) written((r.record as { body: unknown }).body,
    out);
  return out;
}

/** The client's own site and the links it gave at intake. */
export async function marketingClientGiven(env: MarketingToolEnv):
  Promise<{ website: string | null; links: string[] }> {
  const { run, ports } = env;
  const t = await ports.store.get(run.client, "intake", run.client);
  const l = await ports.store.list(run.client, "linked-account",
    (a) => a.standing !== "set-aside" && a.kind === "social");
  return { website: t.ok ? t.record.website ?? null : null,
    links: [...(t.ok ? t.record.socialLinks.map((x) => x.url) : []),
      ...(l.ok ? l.records.map((x) => x.record.address) : [])] };
}

/** Why the address may be captured, or null if it may not. */
export async function marketingWebWhy(env: MarketingToolEnv,
  url: string): Promise<string | null> {
  if (await marketingIsOwnPreview(env, url)) {
    return "the agent's own preview";
  }
  const g = await marketingClientGiven(env);
  if (marketingSiteOwn(url, g.website, g.links)) return "the client's own";
  if (marketingSiteIsSocial(url)) return null;
  for (const r of await signedRivals(env)) {
    if (marketingSiteOwn(url, r.website, [])) return `rival ${r.name}`;
  }
  for (const u of await referenceLinks(env)) {
    const a = marketingSiteAddressCheck(u);
    if (a.ok && !marketingSiteIsSocial(a.url)
      && marketingSiteOwn(url, a.url, [])) return "a reference link";
  }
  return null;
}

/** Whether the address is a page of the client's own website (its
 * intake address), not only a link it gave. */
export async function marketingWebOwnSite(env: MarketingToolEnv,
  url: string): Promise<boolean> {
  const g = await marketingClientGiven(env);
  return marketingSiteOwn(url, g.website, []);
}
