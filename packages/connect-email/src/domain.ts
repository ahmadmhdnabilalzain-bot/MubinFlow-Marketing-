// Is a sending domain ready? Mailgun's domain record (read from
// api.mailgun.net/v4/domains/{name}, pages read 2026-12-07) gives the
// domain's state and the sending DNS records with a `valid` mark for
// each; SPF and DKIM are judged from those. DMARC is not among
// Mailgun's records, so it is read from DNS through the host's
// resolver. Nothing counts as ready unless it is shown to be.
import { marketingOk, marketingRefuse } from "@payroll/marketing/common";
import type { EmailCtx } from "./ctx";
import { call, isDomain, openKey, type Ans, type Json } from "./mailgun";

export type Part = {
  status: "ok" | "missing" | "invalid" | "not-checked"; detail?: string;
};
export type Judgement = {
  domain: string; verified: boolean; state: string;
  spf: Part; dkim: Part; dmarc: Part; reasons: string[];
};

const rec = (j: Json): Json[] => Array.isArray(j.sending_dns_records)
  ? j.sending_dns_records.filter((r: unknown) =>
    r && typeof r === "object") : [];
/** Mailgun's page does not list the words of `valid`; only "valid"
 * counts. */
const good = (r: Json) => r.valid === "valid" && r.is_active !== false;

function judgePart(rs: Json[], want: (r: Json) => boolean): Part {
  const hit = rs.filter(want);
  if (!hit.length) return { status: "missing" };
  return hit.some(good) ? { status: "ok" } : { status: "invalid",
    detail: `Mailgun marks it ${String(hit[0]?.valid ?? "unknown")}` };
}

const isSpf = (r: Json) => String(r.record_type).toUpperCase() === "TXT"
  && /^"?v=spf1/i.test(String(r.value ?? ""));
const isDkim = (r: Json) =>
  String(r.name ?? "").toLowerCase().includes("_domainkey");

/** The DMARC policy in a TXT answer, if any. */
export function dmarcOf(txt: string[]): Part {
  const r = txt.map((t) => t.replace(/^"|"$/g, "")).find((t) =>
    /^\s*v=DMARC1\s*;/i.test(t));
  if (!r) return { status: "missing" };
  const p = /;\s*p=(none|quarantine|reject)\s*(;|$)/i.exec(r);
  return p ? { status: "ok", detail: `p=${p[1]?.toLowerCase()}` }
    : { status: "invalid", detail: "no valid p= tag" };
}

async function dmarc(ctx: EmailCtx, domain: string): Promise<Part> {
  if (!ctx.o.dns) return { status: "not-checked",
    detail: "no resolver was given" };
  // Up one label, never to a UAE registry's own name such as co.ae.
  const up = domain.split(".").slice(1).join(".");
  const names = [domain, ...(up.includes(".")
    && !/^(co|net|org|gov|ac|sch|mil)\.ae$/.test(up) ? [up] : [])];
  try {
    for (const n of names) {
      const p = dmarcOf(await ctx.o.dns(`_dmarc.${n}`));
      if (p.status !== "missing") return p;
    }
  } catch (e) {
    return { status: "not-checked", detail: tidyErr(e) };
  }
  return { status: "missing" };
}
const tidyErr = (e: unknown) => String((e as Error).message).slice(0, 120);

/** Reads a domain and judges it. */
export async function judgeDomain(ctx: EmailCtx, client: string,
  key: string, domain: string): Ans<{ judgement: Judgement }> {
  const r = await call(ctx, client, key, { method: "GET",
    path: `/v4/domains/${encodeURIComponent(domain)}` });
  if (!r.ok) return r;
  const d: Json = r.json.domain ?? {};
  const rs = rec(r.json);
  const state = String(d.state ?? "unknown");
  const spf = judgePart(rs, isSpf), dkim = judgePart(rs, isDkim);
  const dm = await dmarc(ctx, domain);
  const reasons: string[] = [];
  if (state !== "active") reasons.push(`the domain's state is ${state}`);
  if (d.is_disabled !== false) reasons.push("the domain is disabled or "
    + "its state is not given");
  if (d.type === "sandbox") reasons.push("a sandbox domain sends only "
    + "to authorised recipients");
  for (const [n, p] of [["SPF", spf], ["DKIM", dkim], ["DMARC", dm]] as
    const) if (p.status !== "ok") reasons.push(`${n}: ${p.status}`);
  return marketingOk({ judgement: { domain, verified: !reasons.length,
    state, spf, dkim, dmarc: dm, reasons } });
}

/** `checkDomain`: the judgement, for the host to show the owner. */
export async function checkDomain(ctx: EmailCtx, client: string,
  i: { domain: unknown }): Ans<{ judgement: Judgement }> {
  if (!isDomain(i?.domain)) return marketingRefuse("invalid-input",
    "domain: not a domain name");
  const k = await openKey(ctx, client);
  return k.ok ? judgeDomain(ctx, client, k.key, i.domain) : k;
}
