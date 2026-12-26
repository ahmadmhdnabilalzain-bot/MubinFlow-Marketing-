// A small floor for the guidelines tests: three real study files from
// the craft folder (the sector is the file name), and scripted seats
// that answer from the prompt the way a model would, with nothing paid.
import {
  cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  MARKETING_FLOOR_POINTS, type MarketingFloorDraft,
  type MarketingFloorGuideline,
} from "@payroll/contract";
import {
  MARKETING_FLOOR_CHECKER_MODEL, MARKETING_FLOOR_WRITER_MODEL,
  marketingReadFloorStudy, type MarketingCouncilAsk,
  type MarketingCouncilMember,
} from "../../src/marketing";

const CRAFT = path.resolve(__dirname,
  "../../../../skills/web-developer/library/craft");
const REPO = path.resolve(__dirname, "../../../..");
/** The writer's and the checker's models (LEDGER 4mu). */
export const WRITER_MODEL: string = MARKETING_FLOOR_WRITER_MODEL;
export const CHECKER_MODEL: string = MARKETING_FLOOR_CHECKER_MODEL;
export const FLOOR = "skills/web-developer/library/floor";

/** A root holding the floor: type.md, art.md and added/three-d.md. */
export function floorRoot(): string {
  const root = mkdtempSync(path.join(tmpdir(), "floor-guide-"));
  const dir = path.join(root, FLOOR);
  mkdirSync(path.join(dir, "added"), { recursive: true });
  mkdirSync(path.join(root, "org"));
  cpSync(path.join(REPO, "org/runtime.json"),
    path.join(root, "org/runtime.json"));
  cpSync(path.join(CRAFT, "study-set-type.md"), path.join(dir, "type.md"));
  cpSync(path.join(CRAFT, "study-set-art.md"), path.join(dir, "art.md"));
  cpSync(path.join(CRAFT, "study-set-3d.md"),
    path.join(dir, "added", "three-d.md"));
  return root;
}

export const studyOf = (root: string) => marketingReadFloorStudy(root);

const SENTENCES: Record<string, string> = {
  type: "Body text is at least 16 px with a line length under 75 characters.",
  colour: "One ground colour, one text colour and one accent carry the page.",
  layout: "The first screen shows what is offered, to whom, and one action.",
  navigation: "The phone menu opens in one tap and shows the main action.",
  imagery: "Every picture is made for the page and none is a stock photo.",
  motion: "Every moving part has a still version when motion is reduced.",
  interaction: "Each button and link shows a hover, focus and pressed state.",
  content: "A stranger can say what is sold and to whom within five seconds.",
  speed: "The largest paint on a plain phone connection is under 2.5 s.",
  phone: "Every action on the page works with one thumb at 390 px wide.",
};
const CHECKS = ["picture", "page-capture", "film", "measure"] as const;

/** A good draft for these sites: each point has a general guideline on
 * two sites, each sector one extra on its own sites. */
export function goodDraft(sites: { id: string; sector: string }[]):
  MarketingFloorDraft {
  const g = (n: number): MarketingFloorGuideline => ({
    id: `general-${MARKETING_FLOOR_POINTS[n]}`,
    point: MARKETING_FLOOR_POINTS[n] as MarketingFloorGuideline["point"],
    sentence: SENTENCES[MARKETING_FLOOR_POINTS[n] as string] as string,
    sites: [(sites[n % sites.length] as { id: string }).id,
      (sites[(n + 3) % sites.length] as { id: string }).id],
    check: CHECKS[n % 4] as MarketingFloorGuideline["check"] });
  const sectors = [...new Set(sites.map((s) => s.sector))];
  return { general: MARKETING_FLOOR_POINTS.map((_, n) => g(n)),
    sectors: sectors.map((sector) => ({ sector, guidelines: [{
      id: `${sector}-first-screen`, point: "layout",
      sentence: `The ${sector} first screen names the offer in plain words.`,
      sites: [(sites.find((s) => s.sector === sector) as { id: string }).id],
      check: "picture" }] })) };
}

export type Call = { phase: string; system: string; prompt: string };
export type Seat = MarketingCouncilMember & { calls: Call[] };

/** A seat that answers from `say(n, call)`, n counting its calls. */
export function seat(vendor: string, model: string,
  say: (n: number, c: Call) => string | Error, costUsd = 0.5): Seat {
  const calls: Call[] = [];
  return { id: `${vendor}-seat`, vendor, model, calls,
    async ask(a: MarketingCouncilAsk) {
      const c = { phase: a.phase, system: a.system, prompt: a.prompt };
      calls.push(c);
      // a scripted seat confirms a ruling the way a model must
      const r = c.prompt.startsWith("RULINGS:") ? haveAll(c.prompt)
        : withWords(c.prompt, say(calls.length - 1, c));
      if (r instanceof Error) throw r;
      return { text: r, costUsd };
    } };
}

/** What a scripted writer says of the revision it hands back. */
export const WRITER_SAYS = "I named the number the gate reads.";
/** A round back is answered with the writer's own words, as a model
 * must; an answer that already carries `words` is left as it is. */
function withWords(prompt: string, r: string | Error): string | Error {
  if (r instanceof Error || !/\nRound 2: /.test(prompt)) return r;
  let j: Record<string, unknown>;
  try { j = JSON.parse(r) as Record<string, unknown>; } catch { return r; }
  return ["general", "sectors", "drop"].some((k) => k in j) && !("words" in j)
    ? JSON.stringify({ ...j, words: WRITER_SAYS }) : r;
}

export const writerOn = (say: Parameters<typeof seat>[2]) =>
  seat("anthropic", WRITER_MODEL, say);
export const checkerOn = (say: Parameters<typeof seat>[2]) =>
  seat("anthropic", CHECKER_MODEL, say);

/** The ids a talk's cases or rulings name. */
export const talkIds = (prompt: string): string[] => (JSON.parse(
  /^(?:TALKS|RULINGS):\n(.*)\n/.exec(prompt)?.[1] ?? "[]") as
  { id: string }[]).map((t) => t.id);
/** A seat's confirmation that it has each ruling. */
export const haveAll = (prompt: string): string =>
  JSON.stringify({ have: talkIds(prompt).map((id) => ({ id,
    confirmed: true, words: `I have the ruling on ${id}.` })) });
/** The managing director: keeps, or drops when `keep` says so. */
export const rulerOn = (keep: (id: string) => boolean = () => true) =>
  seat("anthropic", CHECKER_MODEL, (_n, c) => JSON.stringify({ rulings:
    talkIds(c.prompt).map((id) => ({ id, keep: keep(id), why: "as shown" }))
  }));

/** Verdicts for every id in the guidelines the prompt carries: all ok,
 * except those named in `refuse` (id to reason). */
export function verdicts(prompt: string, refuse: Record<string, string> = {}):
  string {
  const json = /GUIDELINES:\n(\{.*\})\n/.exec(prompt)?.[1] ?? "{}";
  const ids = ((JSON.parse(json) as { guidelines?: { id: string }[] })
    .guidelines ?? []).map((g) => g.id);
  const bad = (id: string) => refuse[id.split("@")[0] as string];
  return JSON.stringify({ verdicts: ids.map((id) => bad(id) === undefined
    ? { id, ok: true, why: "backed" }
    : { id, ok: false, why: bad(id) }) });
}

/** A checker's answer that refuses each id of `refuse` the first time it
 * sees it, whichever batch carries it, and passes it after. */
export function onceRefusing(refuse: Record<string, string>) {
  const seen = new Set<string>();
  return (_n: number, k: { prompt: string }) => {
    const now = Object.fromEntries(Object.entries(refuse).filter(
      ([id]) => !seen.has(id) && k.prompt.includes(`"id":"${id}@`)));
    Object.keys(now).forEach((id) => seen.add(id));
    return verdicts(k.prompt, now);
  };
}

export const edit = (root: string, rel: string, f: (t: string) => string) => {
  const p = path.join(root, FLOOR, rel);
  writeFileSync(p, f(readFileSync(p, "utf8")));
};
