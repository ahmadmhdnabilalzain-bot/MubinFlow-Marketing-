// A scripted council: members that answer each phase from the prompt,
// the way a model would, with nothing paid. Used by the council tests.
import type { MarketingCouncilInput } from "@payroll/contract";
import {
  marketingBuildCouncilCore, marketingBuildCouncilFloor,
  type MarketingCouncilAsk,
  type MarketingCouncilMember,
} from "../../src/marketing";

let distinctCalls = 0;
/** Starts the count of the judge's calls again, for a test. */
export const resetJudge = () => { distinctCalls = 0; refillCalls = 0; };
let refillCalls = 0;

export const REF_MARK = "REFERENCE-ITEM";
const SCREENS = ["home", "plan", "figures", "orders", "invoice", "tiers"];

const guide = (name: string, ids: string, extra = "") => ({
  path: `skills/website-guide/${name}`,
  text: `# ${name}\n${ids.split(" ").map((i) => `### ${i}. Item ${i}\n`)
    .join("")}${extra}` });

export const FILES = [guide("anti-patterns.md", "L1 L2 S1"),
  guide("anti-patterns-2.md", "M1 C1 T1"), guide("minimum-bar.md", ""),
  guide("master-guide.md", "", "## Colour\n### G1. Balance\n"
    + "## Spacing\n### G11. Scale\n## Typography\n### G18. Scale\n"),
  guide("premium-brand-site.md", "", "## Concept\n- [ ] one\n"
    + "## Performance gates\n- [ ] two\n")];

export const core = marketingBuildCouncilCore(FILES,
  { sector: "software", stage: "concept" });

export const BRAND = {
  kind: "existing" as const,
  logo: { file: "logo.svg", from: "client-upload" as const },
  colours: [{ hex: "0A0A0A", from: "client-upload" as const }],
  fonts: [], tone: [{ note: "Calm and exact",
    from: "current-site" as const }], confirmedByClient: true };

export const input: MarketingCouncilInput = {
  core, brandSource: BRAND,
  floor: marketingBuildCouncilFloor("software", []),
  job: "INT-council-test", brief: "A UAE software suite for businesses.",
  websiteStudy: "The current site is one long page with one product.",
  statements: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `S${n}`,
    text: `Strategy statement number ${n}.` })),
  screens: SCREENS,
  benchReference: [1, 2, 3, 4, 5].map((n) =>
    `${n}. **${REF_MARK} ${n}.** A bold rival design number ${n}.`)
    .join("\n") + "\n\nNote: guesses.",
};

export type Script = {
  vendor?: string; model?: string; backs?: (labels: string[]) => string[];
  bench?: "council" | "reference" | "tie"; ms?: number;
  fail?: "draft" | "review"; headline?: (n: number) => string | undefined;
  costUsd?: number; hang?: boolean; tick?: () => void;
  same?: (call: number) => number[][];
  /** On a family brief: the concepts (1 to 5) the judge says are out
   * of scope, by call. */
  outOfScope?: (call: number) => number[];
  /** The refill drafts (R1, R2...) this member backs; the rest it rejects. */
  refillBacks?: (labels: string[]) => string[];
  noCore?: boolean; logo?: string; palette?: string[]; screens?: string[];
  reads?: boolean; files?: string[]; cites?: string[];
  text?: (phase: string) => string | undefined;
};

/** The statements dealt to the member, from its prompt. */
const given = (p: string): string[] =>
  /in this\s+order: ([S0-9, ]+)\./.exec(p)?.[1]?.split(", ") ?? [];

/** The screens dealt to each of the member's concepts, from its prompt. */
const dealtScreens = (p: string): string[][] =>
  [...p.matchAll(/^- concept \d: (.+)$/gm)].map((m) => m[1]!.split(", "));

const IDX: Record<string, number> = { alpha: 0, beta: 1, gamma: 2 };

const slot = (id: string) => IDX[id] ?? id.length;

const concept = (id: string, n: number, s: Script,
  mine: string[] = [], pools: string[][] = [], at = n) => ({
  headline: s.headline?.(n) ?? `Headline of ${id} ${n}`,
  message: `Message ${id}${n}a ${id}${n}b`,
  leadBelief: `Belief ${id}${n}a ${id}${n}b`,
  centralIdea: `Idea ${id}${n}a ${id}${n}b`,
  layout: ["hero", `story ${id} ${n}`, "work", "contact"],
  logo: s.logo ?? "logo.svg",
  palette: s.palette ?? ["0A0A0A", `${((n * 17 + id.length * 31) % 256)
    .toString(16).padStart(2, "0").toUpperCase()}8844`],
  lookAndFeel: `Look ${id} ${n}`, type: { families: `Type ${id}`,
    scale: "Large" },
  heroTreatment: `Hero ${id} ${n}`,
  suite: { live: ["Marketing", "Insurance Brokers"], coming: ["Legal"],
    how: "As a row" },
  productAndWork: "Real screens shown", motion: "Slow scroll",
  statement: mine[at - 1] ?? `S${((slot(id) * 2 + n) % 5) + 1}`,
  shows: "product" as const,
  screenIds: s.screens ?? pools[at - 1]?.slice(0, 1)
    ?? [SCREENS[(slot(id) * 2 + n) % 6]!], sampleLabelled: true,
  pagePicturePrompt: `A whole page ${id} ${n}`,
  cites: s.cites ?? ["L1", "G1"] });

/** Five labels with as many different statements as there are. */
function labelsOf(prompt: string): string[] {
  const from = prompt.indexOf("[DATA drafts");
  const a = prompt.indexOf("\n[\n", from) + 1;
  const b = prompt.indexOf("\n]\n[END DATA]", a) + 2;
  const rows = JSON.parse(prompt.slice(a, b + 1)) as
    { label: string; statement: string }[];
  const first = new Map<string, string>();
  for (const r of rows) if (!first.has(r.statement)) first.set(r.statement,
    r.label);
  const out = [...first.values()];
  for (const r of rows) if (!out.includes(r.label)) out.push(r.label);
  return out;
}

function benchAnswer(a: MarketingCouncilAsk, pick: string): string {
  const x = a.prompt.slice(a.prompt.indexOf("Set X"),
    a.prompt.indexOf("Set Y"));
  const councilIsX = !x.includes(REF_MARK);
  const better = pick === "tie" ? "tie"
    : (pick === "council") === councilIsX ? "X" : "Y";
  return JSON.stringify({ better, why: "scripted" });
}

function answer(id: string, s: Script, a: MarketingCouncilAsk): string {
  if (s.text?.(a.phase) !== undefined) return s.text(a.phase)!;
  if (a.prompt.startsWith("Confirm the ruling")) return JSON.stringify({
    confirm: true, words: "Agreed: I take the five." });
  if (a.system.includes("managing director")) {
    if (a.prompt.includes("FIELD REPAIR")) return JSON.stringify({
      "concepts.0.layout.1": "Short line" });
    if (a.system.includes("Answer its question")) return JSON.stringify({
      answer: "Here is the whole reason." });
    if (a.prompt.includes("every draft")) return JSON.stringify({
      why: "scripted", keep: [...a.prompt.matchAll(/"id": "([^"]+)"/g)]
        .map((m) => m[1]!).slice(0, 1),
      orders: [1, 2, 3, 4].map(() => ({ maker: "alpha",
        change: "A different headline and idea." })) });
  }
  if (a.system.includes("managing director")) return JSON.stringify({
    why: "scripted", picks: [...new Set([...a.prompt.matchAll(
      /"id": "([^"]+)"/g)].map((m) => m[1]!))].slice(0, 5) });
  if (a.prompt.startsWith("A seat objects")) return JSON.stringify({
    answer: "Not taken: the five stand." });
  if (a.prompt.startsWith("Rule on the ruling")) return JSON.stringify({
    ruling: "The five stand." });
  if (a.phase === "brainstorm") return JSON.stringify({
    sector: `sector ${id}`, attractive: `attractive ${id}`,
    extraValue: `value ${id}`,
    core: s.noCore ? "none" : /\bid ([0-9a-f]{16})/.exec(a.prompt)?.[1]
      ?? core.hash.slice(0, 16) });
  if (a.phase === "draft" && a.prompt.includes("managing director orders")) {
    return JSON.stringify({ concepts: given(a.prompt).map((_, k) =>
      concept(id, 91 + k, s, given(a.prompt), dealtScreens(a.prompt),
        k + 1)) });
  }
  if (a.phase === "draft" && a.prompt.includes("Refill round")) {
    const no = 11 + 10 * refillCalls++;
    return JSON.stringify({ concepts: given(a.prompt).map((_, k) =>
      concept(id, no + k, s, given(a.prompt), dealtScreens(a.prompt),
        k + 1)) });
  }
  if (a.phase === "draft") return JSON.stringify({ concepts:
    [1, 2].map((n) => concept(id, n, s, given(a.prompt),
      dealtScreens(a.prompt))) });
  if (a.phase === "review" && a.prompt.includes("Refill review")) {
    const from = a.prompt.indexOf("[DATA refill drafts");
    const all = [...new Set([...a.prompt.slice(from, a.prompt.indexOf(
      "[END DATA]", from)).matchAll(/"label": "(R\d+)"/g)]
      .map((m) => m[1]!))];
    const yes = (s.refillBacks ?? ((x) => x))(all);
    return JSON.stringify({ verdicts: all.map((label) => ({ label,
      backs: yes.includes(label), why: "scripted" })) });
  }
  if (a.phase === "review") {
    const l = labelsOf(a.prompt);
    return JSON.stringify({ backs: (s.backs ?? ((x) => x.slice(0, 6)))(l),
      comment: "scripted" });
  }
  if (a.phase === "distinct") {
    const call = distinctCalls++;
    const off = s.outOfScope?.(call) ?? [];
    const scope = a.prompt.includes("[DATA the family]")
      ? { scope: [1, 2, 3, 4, 5].map((n) => ({ n, holds: !off.includes(n),
        why: "scripted" })) } : {};
    return JSON.stringify({ same: s.same?.(call) ?? [], why: "scripted",
      ...scope });
  }
  return benchAnswer(a, s.bench ?? "council");
}

/** A member that answers from its script, and counts its calls. */
export function member(id: string, s: Script = {}): MarketingCouncilMember
  & { calls: MarketingCouncilAsk[] } {
  const calls: MarketingCouncilAsk[] = [];
  return { id, calls, vendor: s.vendor ?? id, model: s.model ?? `${id}-model`,
    ...(s.reads === undefined ? {} : { readsPacks: s.reads }),
    async ask(a) {
      calls.push(a);
      s.tick?.();
      if (s.hang) return new Promise(() => undefined);
      if (s.fail === a.phase) throw new Error(`${id} did not answer`);
      return { text: answer(id, s, a), costUsd: s.costUsd ?? 0.01,
        ...(s.files === undefined ? {} : { filesRead: s.files }) };
    } };
}

export const three = (s: Script = {}) => [
  member("alpha", { ...s, vendor: "anthropic", model: "claude-opus-5-5" }),
  member("beta", { ...s, vendor: "anthropic", model: "claude-sonnet-5-5" }),
  member("gamma", { ...s, vendor: "anthropic",
    model: "claude-sonnet-5-5" })];

/** One scripted draft, as JSON text, for a test to change. */
export const draftOf = (id: string, n: number): string =>
  JSON.stringify(concept(id, n, {}));
