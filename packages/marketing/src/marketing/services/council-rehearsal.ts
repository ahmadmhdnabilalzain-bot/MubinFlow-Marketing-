// A rehearsal of the council (LEDGER 4mq): three scripted seats on two
// vendors that answer every round from the prompt, the way a sound model
// would, with no network and nothing paid. The real run function, every
// gate and the record step run on the real order's input; only the
// words are scripted. A rehearsal that passes shows the order and the
// code can carry a paid run to the end; it cannot show a model's words.
import type {
  MarketingCouncilInput,
} from "@payroll/contract";
import type {
  MarketingCouncilAsk, MarketingCouncilMember,
} from "./council-types";

const grab = (p: string, re: RegExp): string | undefined => re.exec(p)?.[1];
const all = (p: string, re: RegExp): string[] => [...p.matchAll(re)]
  .map((m) => m[1] as string);
const out = (o: unknown) => ({ text: JSON.stringify(o), costUsd: 0 });

/** The labelled drafts of the block named `name` in a prompt. */
function shown(p: string, name: string): { label: string;
  statement: string }[] {
  const from = p.indexOf(`[DATA ${name}`);
  const a = p.indexOf("\n[\n", from) + 1;
  const b = p.indexOf("\n]\n[END DATA]", a) + 2;
  return JSON.parse(p.slice(a, b)) as { label: string; statement: string }[];
}

function concept(id: string, n: number, p: string, statement: string,
  pool: string[] | undefined, input: MarketingCouncilInput) {
  const tag = `${id.replace(/\W/g, "")}${n}x${p.includes("Refill round")
    ? "r" : "d"}${(statement ?? "").replace(/\W/g, "")}`;
  const colours = (grab(p, /colours: ([0-9A-F, ]+)/) ?? "").split(", ")
    .filter((c) => c !== "");
  const live = all(p, /^(.+): live$/gm);
  const sum = [...tag].reduce((a, c) => a + c.charCodeAt(0), 0);
  const hex = (k: number) => ((sum * k) % 16_777_216).toString(16)
    .padStart(6, "0").toUpperCase();
  const shows = pool !== undefined && pool.length > 0;
  return { headline: `Rehearsal concept ${tag}`,
    message: `Message ${tag}a ${tag}b`, leadBelief: `Belief ${tag}a ${tag}b`,
    centralIdea: `Idea ${tag}a ${tag}b`,
    layout: ["hero", `story ${tag}`, "work", "contact"],
    palette: [...colours, hex(7), hex(13)].slice(0, 8),
    logo: grab(p, /logo file: ([^\n]+)/) ?? "", lookAndFeel: `Look ${tag}`,
    type: { families: "Plain", scale: "Large" },
    heroTreatment: `Hero ${tag}`, suite: { live: live.length >= 2 ? live
      : ["Marketing", "Insurance Brokers"], coming: [], how: "As a row" },
    productAndWork: "Real screens shown", motion: "Slow scroll", statement,
    shows: shows ? "product" : "none",
    screenIds: shows ? [pool[0] as string] : [], sampleLabelled: true,
    pagePicturePrompt: `A whole page ${tag}`,
    cites: [(grab(p, /Item ids you may cite: (\S+)/)
      ?? input.core.ruleIds[0]) as string] };
}

function answer(id: string, a: MarketingCouncilAsk,
  input: MarketingCouncilInput) {
  const p = a.prompt;
  if (p.startsWith("Confirm the ruling")) {
    return out({ confirm: true, words: "Agreed: I take the five." });
  }
  if (a.phase === "brainstorm") {
    return out({ sector: `sector ${id}`, attractive: `attractive ${id}`,
      extraValue: `value ${id}`, core: grab(p, /\bid ([0-9a-f]{16})/) });
  }
  if (a.phase === "draft") {
    const mine = (grab(p, /in this\s+order: ([S0-9, ]+)\./) ?? "")
      .split(", ").filter((s) => s !== "");
    const pools = all(p, /^- concept \d+: (.+)$/gm).map((l) =>
      l.split(", "));
    return out({ concepts: mine.map((s, n) => concept(id, n + 1, p, s,
      pools[n], input)) });
  }
  if (a.phase === "review" && p.includes("Refill review")) {
    return out({ verdicts: shown(p, "refill drafts").map((d) => ({
      label: d.label, backs: true, why: "scripted" })) });
  }
  if (a.phase === "review") {
    const rows = shown(p, "drafts");
    const seen = new Set<string>();
    const first = rows.filter((r) => !seen.has(r.statement)
      && seen.add(r.statement)).map((r) => r.label);
    const rest = rows.map((r) => r.label).filter((l) => !first.includes(l));
    return out({ backs: [...first, ...rest].slice(0, 6),
      comment: "scripted" });
  }
  if (a.phase === "distinct") {
    return out({ same: [], why: "scripted", ...(p.includes(
      "[DATA the family]") ? { scope: [1, 2, 3, 4, 5].map((n) => ({ n,
      holds: true, why: "scripted" })) } : {}) });
  }
  const x = p.slice(p.indexOf("Set X"), p.indexOf("Set Y"));
  return out({ better: x.includes("Rehearsal concept") ? "X" : "Y",
    why: "scripted" });
}

/** The three scripted seats for an order's input. Their models are
 * named for what they are, so no gate takes them for a paid seat. */
export function councilRehearsalMembers(input: MarketingCouncilInput):
  MarketingCouncilMember[] {
  const seat = (id: string, vendor: string): MarketingCouncilMember => ({
    id, vendor, model: `rehearsal-${id}`,
    worstAskUsd: () => 0,
    async ask(a) { return answer(id, a, input); } });
  return [seat("alpha", "anthropic"), seat("beta", "anthropic"),
    seat("gamma", "anthropic")];
}
