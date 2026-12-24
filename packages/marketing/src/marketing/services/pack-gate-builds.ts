// The pack checks of a campaign build, a measurement plan and a built
// page: each script gets the fields the step really holds, and only the
// findings those fields can answer for are told.
import { list, rec, str, type Body } from "./pack-gate-pieces";
import { none, type Adapter, type Found } from "./pack-gate-words";

type Flag = { setting: string; severity: string; reason: string;
  fix: string };

function tell(f: Found, flags: Flag[], settings: string[],
  refuses: boolean) {
  for (const x of flags.filter((y) => settings.includes(y.setting))) {
    (refuses && x.severity === "error" ? f.faults : f.advice)
      .push(`${x.setting}: ${x.reason} ${x.fix}`);
  }
}

const money = (v: unknown) => Number(str(v)) || undefined;
const textsOf = (rows: unknown) => list(rows).map((r) => str(r.text));
const platformOf = (body: Body) => str(rec(body.account).platform);
const campaignsOf = (body: Body) => list(rec(body.campaigns).campaigns);

/** A Meta build's budget against the allowed cost: told, since the
 * cost the build holds may be per sale and not per learning event. */
const meta: Adapter = (m, body) => {
  const f = none();
  if (!/meta|facebook|instagram/i.test(platformOf(body))) return f;
  const target = money(rec(rec(body.account).economics).allowedCost);
  for (const c of campaignsOf(body)) {
    tell(f, m.checkBuild!({ audience: { genders: ["all"] },
      budget: { daily: money(c.dailyBudget),
      targetCost: target, bid: str(c.bidStrategy) } }),
    ["budget"], false);
  }
  return f;
};

const PLATFORM: [RegExp, string][] = [
  [/google|^\s*(paid )?search\s*$/i, "google"],
  [/tiktok/i, "tiktok"], [/snap/i, "snapchat"]];
/** Words of a bid strategy that are Smart Bidding. */
const SMART = /conversion|cpa|roas|value/i;

/** Google's own rules: match types, negatives, conversions and ads. */
function google(m: Parameters<Adapter>[0], body: Body, f: Found) {
  const matchTypes = list(rec(body.targeting).keywords).flatMap((k) =>
    Array.isArray(k.matchTypes) ? k.matchTypes.map(str) : []);
  const bid = str(campaignsOf(body)[0]?.bidStrategy);
  const primaryCount = list(rec(body.account).conversions)
    .filter((c) => c.role === "primary").length;
  tell(f, m.checkPlatform!({ platform: "google",
    conversions: { primaryCount }, google: { matchTypes,
      bid: SMART.test(bid) ? "max_conversions" : "manual" } }),
  ["match types", "conversions"], true);
  const negatives = list(rec(body.targeting).negatives).length > 0;
  for (const a of list(rec(body.ads).ads)) {
    tell(f, m.checkPlatform!({ platform: "google", search: { matchTypes,
      negatives, headlines: textsOf(a.headlines),
      descriptions: textsOf(a.descriptions) } }),
    ["ads", "negatives"], true);
  }
}

const platform: Adapter = (m, body) => {
  const f = none();
  const id = PLATFORM.find(([re]) => re.test(platformOf(body)))?.[1];
  if (!id) return f;
  for (const c of campaignsOf(body)) {
    const budget = id === "tiktok"
      ? { campaignDaily: money(c.dailyBudget) }
      : { daily: money(c.dailyBudget) };
    tell(f, m.checkPlatform!({ platform: id, budget }), ["budget"], true);
  }
  if (id === "google") google(m, body, f);
  return f;
};

const tracking: Adapter = (m, body) => {
  const f = none();
  const keyEvents = list(rec(body.events).list)
    .filter((e) => e.keyEvent === true).map((e) => str(e.event));
  const flags: Flag[] = m.checkPlan!({ consent: { mode: "none" }, ga4: {
    keyEvents, retentionMonths: rec(body.consentPrivacy).retentionMonths } });
  tell(f, flags, ["key events"], true);
  tell(f, flags, ["retention"], false);
  return f;
};

export const BUILD_GATES: Record<string, Adapter> = {
  "ppc-specialist/check-meta-build": meta,
  "ppc-specialist/check-platform-build": platform,
  "measurement/check-tracking-plan": tracking,
};

export type BuiltFile = { path: string; content: string; unread?: true };
type SiteGate = (mod: Parameters<Adapter>[0], files: BuiltFile[]) => Found;

/** A page that only sends the reader on has nothing to check. */
const REDIRECT = /<meta[^>]+http-equiv=["']?refresh["']?/i;
const CSP = /content-security-policy:\s*(.+)/i;

const rich: SiteGate = (m, files) => {
  const f = none();
  const scripts = files.filter((x) => x.path.endsWith(".js"))
    .map((x) => x.content).join("\n");
  for (const page of files.filter((x) => x.path.endsWith(".html")
    && !REDIRECT.test(x.content))) {
    for (const x of m.checkPage!(page.content, scripts)) {
      (x.level === "fail" ? f.faults : f.advice)
        .push(`${page.path}: ${x.id}: ${x.msg}`);
    }
  }
  return f;
};

const motion: SiteGate = (m, files) => {
  const f = none();
  const moving = files.filter((x) => /\.(css|js)$/.test(x.path))
    .map((x) => ({ name: x.path, text: x.content }));
  for (const x of m.auditMotion!(moving)) {
    f.advice.push(`${x.file}:${x.line}: ${x.rule}: ${x.note}`);
  }
  return f;
};

const policy: SiteGate = (m, files) => {
  const f = none();
  const sent = files.find((x) => x.path.endsWith("_headers"))?.content;
  const value = CSP.exec(sent ?? "")?.[1];
  if (!value) {
    f.faults.push("no Content-Security-Policy is sent: set one in "
      + "public/_headers");
    return f;
  }
  const r = m.check!(value);
  f.faults.push(...r.fails.map((x: string) => `security policy: ${x}`));
  f.advice.push(...r.warns.map((x: string) => `security policy: ${x}`));
  return f;
};

/** The page checks, on the files a build made. */
export const SITE_GATES: Record<string, SiteGate> = {
  "web-developer/rich-site-check": rich,
  "web-developer/motion-audit": motion,
  "web-developer/csp-check": policy,
};
