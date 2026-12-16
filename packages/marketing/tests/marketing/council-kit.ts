// A scripted council: members that answer each phase from the prompt,
// the way a model would, with nothing paid. Used by the council tests.
import type {
  MarketingCouncilAsk, MarketingCouncilInput, MarketingCouncilMember,
} from "../../src/marketing";

export const REF_MARK = "REFERENCE-ITEM";
const SCREENS = ["home", "plan", "figures", "orders", "invoice", "tiers"];

export const input: MarketingCouncilInput = {
  job: "INT-council-test", brief: "A UAE software suite for businesses.",
  websiteStudy: "The current site is one long page with one product.",
  statements: [1, 2, 3, 4, 5].map((n) => ({ id: `S${n}`,
    text: `Strategy statement number ${n}.` })),
  screens: SCREENS, software: true,
  benchReference: [1, 2, 3, 4, 5].map((n) =>
    `${n}. **${REF_MARK} ${n}.** A bold rival design number ${n}.`)
    .join("\n") + "\n\nNote: guesses.",
};

export type Script = {
  vendor?: string; backs?: (labels: string[]) => string[];
  bench?: "council" | "reference" | "tie"; ms?: number;
  fail?: "draft" | "review"; headline?: (n: number) => string;
  costUsd?: number; hang?: boolean; tick?: () => void;
  text?: (phase: string) => string | undefined;
};

const concept = (id: string, n: number, s: Script) => ({
  headline: s.headline?.(n) ?? `Headline of ${id} ${n}`,
  message: `Message of ${id} ${n}`, idea: `Idea of ${id} ${n}`,
  layout: `Layout of ${id} ${n}`,
  sections: ["hero", "products", "work", "contact"],
  type: `Type ${id}`, colour: `Colour ${id} ${n}`, hero: `Hero ${id} ${n}`,
  productAndWork: "Real screens shown", motion: "Slow scroll",
  statement: `S${((n + id.length) % 5) + 1}`, shows: "product" as const,
  screenIds: [SCREENS[(n + id.length) % 6]], sampleLabelled: true });

/** Five labels with as many different statements as there are. */
function labelsOf(prompt: string): string[] {
  const a = prompt.indexOf("\n[") + 1;
  const b = prompt.lastIndexOf("]\n[END DATA]");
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
  if (a.phase === "brainstorm") return JSON.stringify({
    sector: `sector ${id}`, attractive: `attractive ${id}`,
    extraValue: `value ${id}` });
  if (a.phase === "draft") return JSON.stringify({ concepts:
    [1, 2, 3].map((n) => concept(id, n, s)) });
  if (a.phase === "review") {
    const l = labelsOf(a.prompt);
    return JSON.stringify({ backs: (s.backs ?? ((x) => x.slice(0, 6)))(l),
      comment: "scripted" });
  }
  return benchAnswer(a, s.bench ?? "council");
}

/** A member that answers from its script, and counts its calls. */
export function member(id: string, s: Script = {}): MarketingCouncilMember
  & { calls: MarketingCouncilAsk[] } {
  const calls: MarketingCouncilAsk[] = [];
  return { id, calls, vendor: s.vendor ?? id, model: `${id}-model`,
    async ask(a) {
      calls.push(a);
      s.tick?.();
      if (s.hang) return new Promise(() => undefined);
      if (s.fail === a.phase) throw new Error(`${id} did not answer`);
      return { text: answer(id, s, a), costUsd: s.costUsd ?? 0.01 };
    } };
}

export const three = (s: Script = {}) => [member("alpha", s),
  member("beta", s), member("gamma", { ...s, vendor: "alpha" })];
