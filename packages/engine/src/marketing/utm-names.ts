// The naming rule checker: a campaign, ad set, ad, creative file or
// email name is read against its pattern and the controlled lists,
// and each fault is named with the field it is in. Patterns and
// lists: skills/measurement/naming-conventions.md (2026-12-06).
import {
  MARKETING_UTM_CHANNELS, MARKETING_UTM_CTAS, MARKETING_UTM_FORMATS,
  MARKETING_UTM_LANGUAGES, MARKETING_UTM_MARKETS,
  MARKETING_UTM_OBJECTIVES, MARKETING_UTM_PLACEMENTS,
} from "./utm-lists";

/** The kinds of name the checker reads. */
export type MarketingNameKind = "campaign" | "adset" | "ad" | "creative"
  | "email";

/** One fault of a name; `field` is the field's name, or "name". */
export type MarketingNameFault = { field: string; code: string;
  message: string; warning?: boolean };

/** The answer for one name. */
export type MarketingNameCheck = { ok: boolean; kind: MarketingNameKind;
  name: string; fields: Record<string, string>;
  faults: MarketingNameFault[] };

/** Lists the caller holds for a client; the client codes are its own. */
export type MarketingNameLists = { clients?: readonly string[] };

type Rule = (v: string, lists: MarketingNameLists) => string | null;
type Spec = { name: string; rule: Rule }[];

const inList = (list: readonly string[], label: string): Rule =>
  (v) => list.includes(v) ? null : `${label} "${v}" is not on the list: `
    + list.join(", ");
const theme: Rule = (v) => /^[a-z0-9]+(-[a-z0-9]+){0,2}$/.test(v) ? null
  : "the theme is one to three words joined by hyphens";
const month: Rule = (v) => v === "always" || /^20\d\d(0[1-9]|1[0-2])$/
  .test(v) ? null : "the start is yyyymm (a real month) or always";
const client: Rule = (v, l) => l.clients
  ? (l.clients.includes(v) ? null : `client "${v}" is not on the client`
    + " list") : /^[a-z]{3,6}$/.test(v) ? null
    : "a client code is three to six letters";
const pattern = (re: RegExp, say: string): Rule =>
  (v) => re.test(v) ? null : say;
const creativeId = pattern(/^c\d{4}$/, "a creative id is c and four "
  + "digits, like c0142");
const hook = pattern(/^[a-z]+$/, "the hook is one word");
const version = pattern(/^v\d+$/, "the version is v and a number");
const ratio = pattern(/^(\d+x\d+|a4)$/, "the ratio is like 4x5, a size "
  + "like 300x250, or a4");
const creativeFormat = pattern(/^(img|vid|car\d{0,2}|doc|ugc|story)$/,
  "the format is img, vid, car or car01, doc, ugc or story");
const audience = pattern(
  /^(broad|lal\d|intr-[a-z-]+|rmk\d+|cust-list|kw-(exact|phrase))$/,
  "the audience is broad, lal1, intr-<topic>, rmk30, cust-list or kw-*");

const SPECS: Record<MarketingNameKind, Spec> = {
  campaign: [{ name: "client", rule: client },
    { name: "market", rule: inList(MARKETING_UTM_MARKETS, "market") },
    { name: "objective", rule: inList(MARKETING_UTM_OBJECTIVES,
      "objective") },
    { name: "channel", rule: inList(MARKETING_UTM_CHANNELS, "channel") },
    { name: "theme", rule: theme }, { name: "start", rule: month }],
  adset: [{ name: "audience", rule: audience },
    { name: "placement", rule: inList(MARKETING_UTM_PLACEMENTS,
      "placement") },
    { name: "language", rule: inList(MARKETING_UTM_LANGUAGES,
      "language") },
    { name: "geo", rule: inList(["dxb", "auh", "uae"], "geo") }],
  ad: [{ name: "creative", rule: creativeId },
    { name: "format", rule: inList(MARKETING_UTM_FORMATS, "format") },
    { name: "hook", rule: hook },
    { name: "cta", rule: inList(MARKETING_UTM_CTAS, "call to action") },
    { name: "version", rule: version }],
  creative: [{ name: "client", rule: client },
    { name: "creative", rule: creativeId },
    { name: "format", rule: creativeFormat },
    { name: "ratio", rule: ratio },
    { name: "language", rule: inList(MARKETING_UTM_LANGUAGES,
      "language") },
    { name: "version", rule: version }],
  email: [{ name: "client", rule: client },
    { name: "type", rule: inList(["camp", "flow", "trans"], "type") },
    { name: "name", rule: theme },
    { name: "position", rule: pattern(/^(e\d+|\d{8})$/, "a position is "
      + "e2 or a send date like 20270305") },
    { name: "language", rule: inList(MARKETING_UTM_LANGUAGES,
      "language") }],
};

const MAX_CAMPAIGN = 60;

function shape(name: string, kind: MarketingNameKind):
  MarketingNameFault[] {
  const out: MarketingNameFault[] = [];
  if (/[^\x00-\x7f]/.test(name)) {
    out.push({ field: "name", code: "not-ascii", message: "a name is "
      + "ASCII: Arabic text never appears in a name; use the language "
      + "field" });
  }
  if (name !== name.toLowerCase()) {
    out.push({ field: "name", code: "not-lowercase",
      message: "a name is lowercase" });
  }
  if (/\s/.test(name)) {
    out.push({ field: "name", code: "has-space",
      message: "a name has no spaces" });
  }
  if (kind === "campaign" && name.length > MAX_CAMPAIGN) {
    out.push({ field: "name", code: "too-long", warning: true,
      message: `a campaign name is ${MAX_CAMPAIGN} characters or fewer` });
  }
  return out;
}

/** Reads one name against its kind's pattern and lists. A campaign
 * name may end with `always` instead of a month. */
export function marketingCheckName(kind: MarketingNameKind, name: string,
  lists: MarketingNameLists = {}): MarketingNameCheck {
  const faults = shape(name, kind);
  const spec = SPECS[kind];
  const parts = name.split("_");
  const fields: Record<string, string> = {};
  if (parts.length !== spec.length) {
    faults.push({ field: "name", code: "wrong-field-count",
      message: `${kind} names have ${spec.length} fields joined by `
        + `underscores; this has ${parts.length}` });
  } else {
    spec.forEach((s, k) => {
      const v = parts[k] as string;
      fields[s.name] = v;
      const say = s.rule(v, lists);
      if (say) faults.push({ field: s.name, code: "bad-field",
        message: say });
    });
  }
  return { ok: faults.every((f) => f.warning === true), kind, name,
    fields, faults };
}

const squash = (n: string) => n.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Names that repeat, or differ only by case or by hyphens, spaces
 * and underscores: they would split in a report. */
export function marketingNameClashes(names: readonly string[]):
  { name: string; clashesWith: string; same: boolean }[] {
  const seen = new Map<string, string>();
  const out: { name: string; clashesWith: string; same: boolean }[] = [];
  for (const n of names) {
    const key = squash(n);
    const first = seen.get(key);
    if (first === undefined) seen.set(key, n);
    else out.push({ name: n, clashesWith: first, same: first === n });
  }
  return out;
}

/** The campaign name equals the `utm_campaign` value of its links. */
export function marketingNameMatchesUtm(campaign: string,
  utmCampaign: string): boolean {
  return campaign === utmCampaign;
}
