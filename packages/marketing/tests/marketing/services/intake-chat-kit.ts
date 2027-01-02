// The rig of the intake chat tests: the made-up site of the survey
// tests behind a fake viewer, an agent that plays a script and a
// reviewer that plays a list of verdicts; both keep what they got.
import { branded, LICENCE } from "./true-answers";
import {
  MARKETING_INTAKE_FIELDS, type MarketingIntakeService,
} from "@payroll/contract";
import {
  marketingIntakeChat, MARKETING_NO_LIST_SHOWN,
  MARKETING_UNDERSTOOD,
  type MarketingShownList, type MarketingIntakeAgent,
  type MarketingIntakeAgentInput, type MarketingIntakeAgentTurn,
  type MarketingIntakeReviewer, type MarketingIntakeChatDeps,
  MarketingIntakeReviewerInput,
  type MarketingIntakeVerdict,
} from "../../../src/marketing";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { t9Rig } from "./t9-kit";
import { NEEDS, withPositioning } from "./intake-positioning-fixture";
export { NEEDS };
import { ORIGIN, worldAnswers, worldPages } from "../site-world";

export const CLIENT = "demo-bakery";
export const SITE = `${ORIGIN}/`;

export type Script = (i: MarketingIntakeAgentInput) =>
  MarketingIntakeAgentTurn;

/** What the agent records first (LEDGER 4ph, 4pi): the client's words
 * and the sector it resolved them to. The scripts add it to the first
 * turn that does not carry one, as the real agent does. */
export const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };

/** A consent line a script lists with no `answer` of its own stands
 * for one the client agreed to earlier: it is put on the record as
 * held. How such a line closes is tested in `intake-consent.test.ts`. */
function heldAlready(i: MarketingIntakeAgentInput,
  floor: NonNullable<MarketingIntakeAgentTurn["floor"]>) {
  return floor.filter((f) => {
    const line = marketingIntakeLine(i.state.service, f.field);
    if (line?.answer !== "consent" || f.answer !== undefined) return true;
    // a new object: the record the loop compares against is not touched
    i.state.floor = { ...i.state.floor, [f.field]: { value: f.value,
      at: "2026-12-06T09:00:00Z", said: "0" } };
    return false;
  });
}

/** `agent` with its unasked consent lines standing for ones the client
 * agreed to earlier (see `heldAlready`). */
export const holding = (agent: MarketingIntakeAgent): MarketingIntakeAgent =>
  async (i) => {
    const t = await agent(i);
    return t.floor ? { ...t, floor: heldAlready(i, t.floor) } : t;
  };

export const LOGO_FILE = { name: "logo.png", ref: "evidence/logo.png",
  read: true, summary: "Their logo.", at: "2026-12-06T09:00:00Z",
  colours: ["C9A227"] };

/** One logo file on the record, as an upload leaves it. */
function attach(i: MarketingIntakeAgentInput) {
  if (i.state.uploads.length === 0) i.state.uploads = [{ ...LOGO_FILE }];
}

/** An agent that answers each call from the next script entry. */
export function scripted(...steps: Script[]) {
  return scriptedWith(true, ...steps);
}

/** As the real agent does: the actions are filed with their line. */
const filing = <T extends { floor?: { field: string }[] | undefined }>(
  t: T): T & { actions?: unknown } =>
  !("actions" in t) && t.floor?.some((f) => f.field === "action")
    ? { ...t, actions: ACTIONS } : t;
export const ACTIONS = [{ action: "Order a cake",
  target: "WhatsApp 0501234567" }];

/** As `scripted`; with `first` false the scripts are given as they are. */
/** A ready turn over a site that was read says what it showed (5dq). */
function studied<T extends { ready?: boolean | undefined;
  brief?: { heading: string; text: string }[] | undefined }>(
  i: MarketingIntakeAgentInput, t: T): T {
  const site = i.state.study?.read ? i.state.study.address : undefined;
  if (!t.ready || !site || t.brief?.some((b) =>
    b.heading === MARKETING_UNDERSTOOD)) return t;
  return { ...t, brief: [...(t.brief ?? []), {
    heading: MARKETING_UNDERSTOOD, text: `${site}: a plain site on a phone `
      + "and a computer, last dated this year, custom cakes, food." }] };
}

export function scriptedWith(first: boolean, ...steps: Script[]) {
  const seen: MarketingIntakeAgentInput[] = [];
  let n = 0;
  const agent: MarketingIntakeAgent = async (i) => {
    seen.push(i);
    const s = steps[Math.min(n++, steps.length - 1)];
    if (!s) throw new Error("no script");
    // a script may answer slowly
    const t = withPositioning(await s(i), i.state.floor,
      i.state.positioning !== undefined);
    const spoke = i.state.turns.some((x) => x.from === "client");
    const n2 = filing(t.ready && !i.state.needs && t.needs === undefined
      ? { ...t, needs: NEEDS } : t);
    const said = { consent: [{ picture: "*",
      says: "not_mentioned" as const }], ...n2 };
    // the client who says their logo is attached has attached it
    if (said.floor?.some((f) => f.field === "logoFiles"
      && f.value.includes("logoFiles"))) attach(i);
    // and the seat names the file, as it must
    const filed = said.floor?.map((f) => f.field === "logoFiles"
      && f.value.includes("logoFiles")
      ? { ...f, file: i.state.uploads[0]!.ref } : f);
    const out = studied(i, branded(i.state, filed
      ? { ...said, floor: heldAlready(i, filed) } : said));
    return first && spoke && i.state.sector === undefined
      && out.sector === undefined ? { ...out, sector: SECTOR } : out;
  };
  return { agent, seen };
}

/** A reviewer that gives each verdict in turn, then the last again. */
/** `proven`: what the reader says of a line it must also prove. */
export type Verdict = MarketingIntakeVerdict
  & { proven?: Record<string, "yes" | "no" | "unclear"> };

export function verdicts(...v: (Verdict | Error)[]) {
  const seen: MarketingIntakeReviewerInput[] = [];
  let n = 0;
  const reviewer: MarketingIntakeReviewer = async (i) => {
    // `seen` holds the verdicts over all, not the end-of-turn read of
    // the licence alone
    if (i.lines?.length !== 1 || i.lines[0]!.field !== "licence") {
      seen.push(i);
    }
    const x = v[Math.min(n++, v.length - 1)]!;
    if (x instanceof Error) throw x;
    return { lines: (i.lines ?? []).map((l) =>
      ({ field: l.field, whole: true, ...(l.prove
        ? { ...(x.proven?.[l.field] ? { proven: x.proven[l.field] } : {}) }
        : {}) })), ...x };
  };
  return { reviewer, seen };
}

export const YES: MarketingIntakeVerdict = { enough: true, gaps: [] };
/** A yes that also says the licence and the logo file are theirs: a test
 * whose client holds them says so with this. */
export const HELD: Verdict = { ...YES,
  proven: { licence: "yes", logoFiles: "yes", permits: "yes" } };
/** The chat of a client who holds their licence and their logo. */
export const heldRig: typeof chatRig = (steps, v = [HELD], o) =>
  chatRig(steps, v, o);
export const heldReviewer: MarketingIntakeReviewer = (i) =>
  verdicts(HELD).reviewer(i);
/** A reviewer that says yes and reads every line whole. */
export const yesReviewer: MarketingIntakeReviewer = (i) =>
  verdicts(YES).reviewer(i);

export async function chatRig(steps: Script[],
  v: (Verdict | Error)[] = [YES],
  o: { reader?: boolean; logos?: Parameters<typeof worldAnswers>[1];
    saying?: () => string[] | undefined;
    honest?: MarketingIntakeReviewer;
    /** A file reader of the test's own, and how long it may take. */
    read?: MarketingIntakeChatDeps["reader"]; readLimitMs?: number;
    /** The logo file's colours, as code reads them. */
    colours?: MarketingIntakeChatDeps["colours"];
    profile?: MarketingIntakeChatDeps["profile"] } = {}) {
  const r = await t9Rig({ site: { world: worldAnswers(worldPages(),
    o.logos ?? {}) } });
  const s = scripted(...steps);
  const rv = verdicts(...v);
  const base = marketingIntakeChat({ ports: r.ports,
    agent: opening(s.agent),
    reviewer: o.honest ?? rv.reviewer, saying: o.saying,
    ...(o.reader ? { reader: async ({ bytes }) => ({ ok: true as const,
      text: new TextDecoder().decode(bytes) }) } : {}),
    ...(o.read ? { reader: o.read } : {}),
    ...(o.profile ? { profile: o.profile } : {}),
    ...(o.colours ? { colours: o.colours } : {}),
    ...(o.readLimitMs ? { readLimitMs: o.readLimitMs } : {}) });
  /** The client always names its favourite page, so the references the
   * scripts record are ones the client typed (LEDGER 4pj). */
  // a test with no page declares that it shows no list
  // `plain` sends only what is typed, as an answer to a question
  const chat = { ...base, plain: base.reply.bind(base),
    confirm: (c: string, typed: string, click = false,
      shown: MarketingShownList = MARKETING_NO_LIST_SHOWN,
      who?: { seen?: string }) =>
      base.confirm(c, typed, click, shown, who),
    approve: (c: string,
      shown: MarketingShownList = MARKETING_NO_LIST_SHOWN) =>
      base.approve(c, shown),
    reply: (c: string, w: string) => base.reply(c, `${w} ${LIKES} ${STORY}`) };
  return { r, chat, seen: s.seen, reviews: rv.seen };
}

/** As the real agent does: each example is opened before it is recorded,
 * and what was seen is told where the page was read (5dv). */
export function opening(agent: ReturnType<typeof scripted>["agent"]):
ReturnType<typeof scripted>["agent"] {
  return async (input) => {
    const t = await agent(input);
    if (!t.benchmarks) return t;
    const benchmarks = [];
    for (const b of t.benchmarks) {
      const at = b.url ?? `www.instagram.com/${b.handle!.slice(1)}`;
      const a = await input.browse?.open(at.includes("://") ? at
        : `https://${at}`);
      benchmarks.push(a && !a.text.includes('"refused"')
        ? { saw: "what the page shows", dislikes: "nothing", ...b } : b);
    }
    return { ...t, benchmarks };
  };
}

export const LIKES = "I like example.com/cakes.";
/** The client's own story, long enough to be one (LEDGER 5dv). */
export const STORY = "I began baking for my own family, then neighbours "
  + "asked for cakes, so I left my job. A customer messages, we agree the "
  + "design and date, take a deposit, bake, decorate and deliver by van.";

/** The answers of a client with no site: the three first, then the
 * rest of the website set's required questions (LEDGER 4pj). */
const SPOKEN = [{ field: "contact", value: "Mariam, 0501234567" },
  { field: "language", value: "English and Arabic" },
  { field: "site", value: "none" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "action", value: "Order a cake on WhatsApp" },
  { field: "whyUs", value: "Fresh, made to order, same-day delivery" },
  { field: "feel", value: "warm, trustworthy and approachable" },
  { field: "pages", value: "One landing page" },
  { field: "tools", value: "WhatsApp" },
  { field: "domain", value: "None yet: we buy mimi.ae before launch" },
  { field: "launch", value: "1 February" },
  { field: "enquiries", value: "WhatsApp, answered by Mariam" },
  { field: "licence", value: "DED trade licence 100200, shown as given" }];
/** Every line of a service's list: those spoken, then the rest. */
const CANONICAL: Record<string, string> = { pieces: "none",
  language: "english", channels: "instagram", package: "12" };
/** A story line wants the whole story (LEDGER 5dq). */
export function inFull(service: MarketingIntakeService, field: string,
  said = `${field} as the client said it`) {
  const line = marketingIntakeLine(service, field);
  // a line a skip rule reads takes only its canonical names
  if (line?.ruled) return CANONICAL[field] ?? "none";
  if (line?.oneOf) return line.oneOf[0]!;
  // a licence has its number
  if (field === "licence") return `${LICENCE}, ${said}`;
  const words = line?.minWords ?? 0;
  const times = 1 + Math.floor(words / said.split(" ").length);
  return Array.from({ length: times }, () => said).join(", ");
}

export function allOf(service: MarketingIntakeService,
  spoken: { field: string; value: string }[]) {
  const said = new Set(spoken.map((f) => f.field));
  const all = MARKETING_INTAKE_FIELDS[service];
  return [...spoken, ...[...all.required, ...all.optional]
    .filter((f) => !said.has(f)).map((field) => ({ field,
      value: field === "notReady" ? "nothing"
        : field === "motion" && service === "website" ? "film"
        : field === "testimonials" ? "none"
        : inFull(service, field) }))];
}
/** Every line of the website list is in hand (LEDGER 5dq). */
export const NEW_FLOOR = allOf("website", SPOKEN);
/** The same, for a client that has the site SITE. */
export const UPGRADE_FLOOR = NEW_FLOOR.map((f) => f.field === "site"
  ? { field: "site", value: SITE } : f);
export const BRIEF = [{ heading: "The business",
  text: "A home bakery selling custom cakes in Dubai." },
{ heading: "Pages wanted", text: "Home, shop, about, contact." }];

/** The guardrails of the set: reference sites, assets, the list. */
export const LIST = ["1 landing page", "English and Arabic",
  "WhatsApp link"];
export const READBACK = `We deliver: ${LIST.join(", ")}.`;
export const GUARD = { benchmarks: [{ url: "https://example.com/cakes",
  like: "calm layout" }], assets: { copy: true, photos: false, logo: false },
deliverables: LIST };

export const BRAND_NONE = { kind: "none" };
export const BRAND_OWN = { kind: "existing",
  logo: { file: "logo.svg", from: "current-site" },
  colours: [{ hex: "C9A227", from: "current-site" }], fonts: [], tone: [],
  confirmedByClient: true };
