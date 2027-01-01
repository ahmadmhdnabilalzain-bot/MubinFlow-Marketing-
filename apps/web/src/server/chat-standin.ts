// The recorded stand-in for the intake chat's people, for browser
// walks only (LEDGER 4kg, 4oj): a scripted agent and reviewer, named
// by MARKETING_CHAT_STANDIN=1 and honoured only while the development
// sign-in is on, which a production start refuses (config.ts). No
// model is called and nothing is paid; a real order never reaches it.
import {
  MARKETING_INTAKE_FIELDS, MARKETING_POSITIONING_FIELDS,
  type MarketingIntakeService,
} from "@payroll/contract";
import {
  marketingIntakeLine, marketingIntakeText,
  type MarketingIntakeAgent, type MarketingIntakeReviewer,
} from "@payroll/marketing/marketing";
import { logoColours } from "@payroll/marketing-intake-reader/colours";

type Env = Record<string, string | undefined>;

const ANSWERS: Record<string, string> = { site: "none",
  notReady: "nothing", testimonials: "none",
  licence: "Trade licence 1234567, Dubai" };

/** A line a skip rule reads takes only its canonical names. */
const NAMES: Record<string, string> = { pieces: "none",
  language: "english", channels: "google", package: "12" };

const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const }];

/** A story line wants the whole story (LEDGER 5dq). */
const told = (service: MarketingIntakeService, field: string) => {
  const words = marketingIntakeLine(service, field)?.minWords ?? 0;
  return Array.from({ length: 1 + Math.floor(words / 3) },
    () => `answer for ${field}`).join(", ");
};

const fieldsOf = (service: MarketingIntakeService) => {
  const f = MARKETING_INTAKE_FIELDS[service];
  return [...new Set<string>([...f.required, ...f.optional,
    ...MARKETING_POSITIONING_FIELDS])];
};

/** The questions of the lines that close by consent only. */
const consents = (service: MarketingIntakeService) =>
  fieldsOf(service).flatMap((field) => {
    const line = marketingIntakeLine(service, field);
    if (line?.answer !== "consent") return [];
    const en = line.en as string | string[];
    const text = typeof en === "string" ? en : marketingIntakeText(en);
    // the agent words it as one question: a turn puts one (5dq)
    return [{ field, ask: text.replace(/[?؟](?=[\s\S]*[?؟])/g, ".") }];
  });

type Turn = { from: string; text: string };

/** What we said just before the client's latest messages. */
const lastAsked = (turns: Turn[]) => {
  let i = turns.length - 1;
  while (i >= 0 && turns[i]!.from === "client") i -= 1;
  const ours: string[] = [];
  for (; i >= 0 && turns[i]!.from !== "client"; i -= 1) {
    ours.push(turns[i]!.text);
  }
  return ours.join(" ");
};

/** Each answer. A consent is declared only when we have just asked
 * for it, and is what the client's reply said, never taken for
 * granted. */
const floorOf = (service: MarketingIntakeService, turns: Turn[]) => {
  const asks = new Map(consents(service).map((c) => [c.field, c.ask]));
  const ours = lastAsked(turns);
  const reply = turns.filter((t) => t.from === "client").at(-1)?.text;
  const answer = /\byes\b/i.test(reply ?? "") ? "yes" : "unclear";
  return fieldsOf(service).flatMap((field) => {
    const question = asks.get(field);
    if (question === undefined) {
      return [{ field, value: ANSWERS[field]
        ?? (marketingIntakeLine(service, field)?.ruled
          ? NAMES[field] ?? "none" : undefined)
        ?? (field === "motion" && service === "website"
          ? "film" : told(service, field)) }];
    }
    return ours.includes(question)
      ? [{ field, value: "yes", answer, question }] : [];
  });
};

const DIFFERENCE = "Baked the same day";
const SECTOR = { words: "A home bakery", id: "food-drink" };
const line = (say: string, field: string) =>
  ({ say, source: `client:${field}` });
const POSITIONING = {
  buyer: { who: "Families nearby", decides: "A parent",
    wants: "A fresh cake", source: "client:buyer" },
  today: [line("Supermarket cake", "today")],
  cost: [line("It is dry by evening", "annoys")],
  difference: [line(DIFFERENCE, "whyUs")],
  proof: [line("Regular weekly orders", "proof")], notYet: [] };

/** The first consent still open that this reply did not give. */
const stillToAsk = (service: MarketingIntakeService, missing: string[],
  given: { field: string }[]) => consents(service).find((c) =>
  missing.includes(c.field) && !given.some((g) => g.field === c.field
    && (g as { answer?: string }).answer === "yes"));

/** The agent asks one consent at a time, then reads the brief back
 * with its list. */
function agent(seconds: number, hang: number): MarketingIntakeAgent {
  let left = hang;
  return async (i) => {
    const service = i.state.service;
    const spoke = i.state.turns.some((t) => t.from === "client");
    // or for calls that never come back, to see a hung turn stopped
    if (spoke && left > 0) {
      left -= 1;
      await new Promise(() => undefined);
    }
    // a walk may ask for a slow answer, to see what a wait shows
    if (spoke && seconds > 0) {
      await new Promise((r) => setTimeout(r, seconds * 1000));
    }
    // a second order opens on what was said before (5bz)
    if (!spoke) {
      const open = i.profile?.includes("Earlier talks")
        ? "I have what you told us before. What is new this time?"
        : "Tell me about your business.";
      const first = consents(service)[0];
      return { say: first ? `${open} ${first.ask}` : open,
        asking: first ? [first.field] : [] };
    }
    // the logo line names the file they attached, as the seat does
    const file = i.state.uploads.at(-1)?.ref;
    const floor = floorOf(service, i.state.turns).map((f) =>
      f.field === "logoFiles" && file ? { ...f, file } : f);
    const next = stillToAsk(service, i.floorMissing ?? [], floor);
    if (next) {
      return { say: next.ask, asking: [next.field], floor, sector: SECTOR };
    }
    // as the real agent does, each example is opened first (5dv)
    const page = await i.browse?.open(service === "organic-social"
      ? "https://www.instagram.com/walkcafe" : "https://example.com/");
    const seen = { like: "calm",
      ...(page && !page.text.includes('"refused"')
        ? { saw: "what the page shows", dislikes: "nothing" } : {}) };
    return { say: `Send this? ${DIFFERENCE}. We deliver: Your ${service}, `
      + "as agreed.", ready: true, floor,
      needs: NEEDS, positioning: POSITIONING,
      ...(service === "website" ? { actions: [{ action: "Order a cake",
        target: "WhatsApp 0501234567" }] } : {}),
      sector: SECTOR,
      brief: [{ heading: "Business", text: "A home bakery in Dubai." }],
      // a logo they gave is their brand, as the seat records it: its
      // colours come from the file, or as the client would name one
      brandSource: file ? { kind: "existing", logo: { file,
        from: "client-upload" }, colours: i.state.uploads.at(-1)?.colours
        ? [] : [{ hex: "000000", from: "client-upload" }], fonts: [],
      tone: [], confirmedByClient: true } : { kind: "none" },
      ...(service === "organic-social" ? { benchmarks: [{
        handle: "@walkcafe", platform: "instagram", ...seen }],
      social: { material: ["shop photos"], music: "calm",
        voiceover: "none", nothingElse: true } }
        : { benchmarks: [{ url: "https://example.com/", ...seen }] }),
      assets: { copy: true, photos: false, logo: false },
      deliverables: [`Your ${service}, as agreed`] } as never;
  };
}

const reviewer: MarketingIntakeReviewer = async (i) =>
  ({ enough: true, gaps: [],
    lines: (i.lines ?? []).map((l) => ({ field: l.field, whole: true,
      proven: "yes" as const })) });

/** The stand-in people, or null when the walk is not asked for. */
export function chatStandIn(env: Env = process.env):
  { agent: MarketingIntakeAgent; reviewer: MarketingIntakeReviewer;
    colours: typeof logoColours }
  | null {
  if (env["MARKETING_CHAT_STANDIN"] !== "1"
    || env["MARKETING_DEV_SIGNIN"] !== "1"
    || env["NODE_ENV"] === "production") return null;
  return { colours: logoColours, agent: agent(
    Number(env["MARKETING_CHAT_STANDIN_SECONDS"] ?? 0),
    Number(env["MARKETING_CHAT_STANDIN_HANG"] ?? 0)), reviewer };
}
