// What a Higgsfield request is, worked out before anything is sent or
// priced: the model row, the tier and ratio the page lists, the
// length, the references by role, the body, and the most it may cost.
// A request the pages do not allow is refused here, in words.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { hfModel, isPicture } from "./hf-catalogue";
import { HF_LISTED } from "./hf-listed";
import type { HfModel } from "./hf-types";
import { priceOf } from "./prices";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import type { Ceilings, Failure } from "./types";
import type { Sheet } from "./sheet";

const FILM = ["film-words", "film-picture", "film-frames", "film-refs"];
const RATIO = /^(\d+):(\d+)$/;

/** A slot a reference picture goes to, by the sheet's role. */
export type Slot = "first" | "last" | "pics";

export type HfPlan = {
  model: HfModel; seconds: number; cap: number;
  body: Record<string, unknown>;
  /** The slot of each reference, in the sheet's order. */
  slots: Slot[];
};

const tierEdge = (t: string): number | null => {
  const p = /^(\d+)p$/i.exec(t), k = /^(\d+)k$/i.exec(t);
  return p ? Number(p[1]) : k ? Number(k[1]) * 1024 : null;
};

/** The smallest listed tier that holds the ask: "720p" by the short
 * edge; "2K" by the long edge, 1K read as 1024 (the pages give no
 * pixels for a K tier: an assumption the live proof confirms). */
function tierFor(m: HfModel, w: number, h: number): string | Failure {
  const tiers = (m.res ?? []).map((t) => ({ t, e: tierEdge(t) }))
    .filter((x): x is { t: string; e: number } => x.e !== null)
    .sort((a, b) => a.e - b.e);
  const want = (x: { t: string }) =>
    /p$/i.test(x.t) ? Math.min(w, h) : Math.max(w, h);
  const hit = tiers.find((x) => x.e >= want(x));
  return hit ? hit.t : refuse(`the page for ${m.id} lists no size as `
    + `large as ${w}x${h}: its largest is ${tiers.at(-1)?.t ?? "not found"}`);
}

function ratioFor(m: HfModel, w: number, h: number): string | Failure {
  const listed = (m.ratios ?? []).filter((x) => RATIO.test(x));
  const near = listed.find((x) => {
    const [a, b] = x.split(":").map(Number);
    return Math.abs(w / h - a! / b!) < 0.01 * (a! / b!);
  });
  return near ?? refuse(`the page for ${m.id} lists the ratios `
    + `${listed.join(", ") || "not found"}; ${w}x${h} is none of them`);
}

function lengthFor(m: HfModel, len: number | undefined): number | Failure {
  const s = Math.ceil((len ?? 0) - 1e-9);
  const ok = m.slist ? m.slist.includes(s)
    : m.secs && s >= m.secs[0]! && s <= m.secs[1]!;
  return ok ? s : refuse(`the page for ${m.id} lists lengths `
    + `${m.slist?.join(", ") ?? m.secs?.join(" to ") ?? "not found"} `
    + `seconds; ${len ?? "none"} was asked`);
}

/** Why a row cannot be made, or null. */
export function whyNot(r: MarketingMediaRequest): string | null {
  const m = hfModel(r.model);
  if (!m) {
    const l = HF_LISTED.find((x) => x.id === r.model);
    return l ? `${l.name} is listed on the console and the pages for `
      + "developers give no request schema for it: not found"
      : `no page for developers lists a model "${r.model}": not found`;
  }
  if (m.needs?.length) return `${m.id} needs ${m.needs.join(", ")}, `
    + "which a request sheet cannot carry";
  const pic = isPicture(m);
  if ((r.kind === "image") !== pic || (!pic && !FILM.includes(m.kind))) {
    return `${m.id} makes ${m.kind}, not a ${r.kind} from this sheet`;
  }
  return null;
}

/** The most one call may cost, from the table: exact, or a "from"
 * rate times the host's multiple. */
export function capFor(m: HfModel, quantity: number, ceil: Ceilings):
number | Failure {
  const row = HIGGSFIELD_PRICES.rows[m.id];
  if (!row) return refuse(`the console shows no rate for ${m.id}: `
    + "not found");
  if (!row.floor) return priceOf(HIGGSFIELD_PRICES, m.id, quantity);
  const k = ceil.higgsfieldFromMultiple;
  return k && k >= 1 ? Math.ceil(priceOf(HIGGSFIELD_PRICES, m.id, quantity)
    * k - 1e-9) : refuse(`${m.id} has a starting rate only, not a price: `
    + "the host sets ceilings.higgsfieldFromMultiple from a measured run");
}

function slotsFor(m: HfModel, sheet: Sheet): Slot[] | Failure {
  const refs = sheet.references ?? [];
  const slots: Slot[] = [];
  for (const x of refs) {
    const role = x.role;
    const slot: Slot = role === "first-frame" ? "first"
      : role === "last-frame" ? "last"
        : m.f.first && !m.f.pics && refs.length === 1 ? "first" : "pics";
    if (!m.f[slot]) return refuse(`the page for ${m.id} has no field `
      + `for a ${role ?? "reference"} picture`);
    slots.push(slot);
  }
  const n = slots.filter((s) => s === "pics").length;
  // Where the page gives no most, the sheet's own limit of 14 stands.
  const most = m.f.pics ? m.pics ?? 14 : 0;
  if (n > most) return refuse(`${m.id} takes at most ${most} `
    + "reference pictures");
  if (m.kind === "film-picture" && !slots.includes("first")) return refuse(
    `${m.id} makes film from a picture: the sheet lists a first frame`
    + " or one reference picture");
  return slots;
}

/** Plans a request, or says why not. `urls` are the uploaded
 * references, in the sheet's order; empty when only pricing. */
export function planHiggsfield(r: MarketingMediaRequest, sheet: Sheet,
  ceil: Ceilings, urls: string[]): HfPlan | Failure {
  const bad = whyNot(r);
  if (bad) return refuse(bad);
  const m = hfModel(r.model)!;
  const a = r.asked;
  const f = m.f, body: Record<string, unknown> = {};
  const slots = slotsFor(m, sheet);
  if (!Array.isArray(slots)) return slots;
  const dims = a.width && a.height ? [a.width, a.height] as const : null;
  if (f.res || f.ratio) {
    if (!dims) return refuse("a size is asked for with width and height");
  }
  let seconds = 1;
  if (!isPicture(m)) {
    const s = lengthFor(m, a.lengthSeconds);
    if (typeof s !== "number") return s;
    seconds = s;
    if (f.secs) body[f.secs] = s;
  }
  if (f.res && dims) {
    const t = tierFor(m, dims[0], dims[1]);
    if (typeof t !== "string") return t;
    if ((tierEdge(t) ?? 0) >= 2160 && !r.fourK) return refuse(
      "4K is made only when the client's brief asks for it in writing");
    body[f.res] = t;
  }
  if (f.ratio && dims && m.kind !== "film-picture") {
    const x = ratioFor(m, dims[0], dims[1]);
    if (typeof x !== "string") return x;
    body[f.ratio] = x;
  }
  const cap = capFor(m, isPicture(m) ? 1 : seconds, ceil);
  if (typeof cap !== "number") return cap;
  if (f.prompt) body[f.prompt] = sheet.prompt;
  if (f.seed && sheet.seed !== undefined) body[f.seed] = sheet.seed;
  if (f.sound) body[f.sound] = f.sound === "sound"
    ? (sheet.sound ? "on" : "off") : sheet.sound === true;
  place(body, m, slots, urls);
  return { model: m, seconds, cap, body, slots };
}

function place(body: Record<string, unknown>, m: HfModel, slots: Slot[],
  urls: string[]) {
  const pics: string[] = [];
  slots.forEach((s, i) => {
    const u = urls[i];
    if (!u) return;
    if (s === "pics") pics.push(u);
    else body[m.f[s]!] = u;
  });
  if (pics.length && m.f.pics) body[m.f.pics] = pics;
}
