// The family brief and the rework, in code (LEDGER 4ih, 4is, 4lc).
// A brief that lists several products is a family brief: the strategy
// statements must say what the family is and give each live product
// its own statement, every live product must have screens, and every
// concept must fit the whole family. On a rework the current site's
// copy is read for facts only: no statement and no concept may quote
// it. Words are the members'; code reads only names, counts and quotes.
import type {
  MarketingCouncilDraft, MarketingCouncilFamily, MarketingCouncilInput,
  MarketingFamilyProduct,
} from "@payroll/contract";

const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,
  " ").trim();
const words = (v: string) => norm(v).split(" ").filter((w) => w !== "");

/** Whether `text` names the product (its name, whole, any case). */
export function names(text: string, p: MarketingFamilyProduct): boolean {
  return ` ${norm(text)} `.includes(` ${norm(p.name)} `);
}
const live = (f: MarketingCouncilFamily) => f.products.filter((p) =>
  p.live);

/** A family brief: more than one live product. */
export function isFamily(i: MarketingCouncilInput): boolean {
  return (i.family?.products.filter((p) => p.live).length ?? 0) > 1;
}

/** Why the statement set does not know the family; [] when it does.
 * S1 names every product of the brief; each live product is the
 * subject of a statement of its own (it names no other live product). */
export function familyStatementProblems(i: MarketingCouncilInput): string[] {
  const f = i.family;
  if (!f || !isFamily(i)) return [];
  const out: string[] = [];
  const s1 = i.statements.find((s) => s.id === "S1");
  const lacks = (p: MarketingFamilyProduct) => !s1 || !names(s1.text, p);
  const missing = f.products.filter(lacks);
  if (missing.length > 0) {
    const said = f.products.filter((p) => !lacks(p));
    out.push(`S1 names ${said.length === 0 ? "no product" : said.map((p) =>
      p.name).join(", ")} while the brief lists ${f.products.length}: `
      + `it must name the family and every product (left out: ${missing
        .map((p) => p.name).join(", ")})`);
  }
  for (const p of live(f)) {
    const own = i.statements.some((s) => s.id !== "S1" && names(s.text, p)
      && live(f).every((o) => o.id === p.id || !names(s.text, o)));
    if (!own) out.push(`live product ${p.name} has no statement of its `
      + "own (its buyer, moment and reason)");
  }
  return out;
}

/** Why the screens do not cover the family: a live product with none. */
export function familyScreenProblems(i: MarketingCouncilInput): string[] {
  const f = i.family;
  if (!f || !isFamily(i)) return [];
  const known = new Set(i.screens.map(norm));
  const owned = (p: MarketingFamilyProduct) => Object.entries(f.screenOf)
    .some(([s, id]) => id === p.id && known.has(norm(s)));
  const out = Object.keys(f.screenOf).filter((s) => !known.has(norm(s)))
    .map((s) => `${s} is mapped to a product but is not a given screen`);
  return [...out, ...live(f).filter((p) => !owned(p)).map((p) =>
    `live product ${p.name} has no screens: the lead supplies them`)];
}

/** A draft that leaves a live product out of its suite. */
export function familyDraftProblems(d: Pick<MarketingCouncilDraft,
  "suite">, i: MarketingCouncilInput): string[] {
  if (!i.family || !isFamily(i)) return [];
  const said = d.suite.live.join(" | ");
  return live(i.family).filter((p) => !names(said, p)).map((p) =>
    `its suite leaves out live product ${p.name}`);
}

const SHINGLE = 5;

/** Names that are facts, not copy: a statement must say them. They are
 * set aside from both sides before the current site is compared. */
const FACTS = ["MubinFlow", "QuotesDone Technologies", "Dubai", "UAE",
  "United Arab Emirates", "trade licence"];

const factsOf = (i: MarketingCouncilInput) => [...FACTS,
  ...(i.family?.products.map((p) => p.name) ?? [])];

/** The words of `v` with the fact names taken out. */
function wordsKept(v: string, keep: readonly string[]): string[] {
  let flat = ` ${norm(v)} `;
  for (let again = true; again;) {
    const was = flat;
    for (const k of keep) flat = flat.split(` ${k} `).join(" ");
    again = flat !== was;
  }
  return flat.split(" ").filter((w) => w !== "");
}

/** The old copy as sentences of four words or more, and their
 * five-word runs. */
function oldRuns(copy: readonly string[], keep: readonly string[]) {
  const whole: string[] = [];
  const runs = new Set<string>();
  for (const line of copy) {
    for (const sentence of line.split(/(?<=[.!?])\s+/)) {
      const w = wordsKept(sentence, keep);
      if (w.length < 4) continue;
      whole.push(w.join(" "));
      for (let k = 0; k + SHINGLE <= w.length; k += 1) {
        runs.add(w.slice(k, k + SHINGLE).join(" "));
      }
    }
  }
  return { whole, runs };
}

/** The old-site sentence `text` quotes, if any: a whole sentence of
 * four words or more, or a run of five words. `keep`: names that are
 * facts, set aside from both sides. */
export function oldCopyQuoted(text: string, copy: readonly string[],
  keep: readonly string[] = []): string | undefined {
  const k = keep.map(norm).sort((a, b) => b.length - a.length);
  const { whole, runs } = oldRuns(copy, k);
  const w = wordsKept(text, k);
  const flat = ` ${w.join(" ")} `;
  const hit = whole.find((s) => flat.includes(` ${s} `));
  if (hit !== undefined) return hit;
  for (let at = 0; at + SHINGLE <= w.length; at += 1) {
    const run = w.slice(at, at + SHINGLE).join(" ");
    if (runs.has(run)) return run;
  }
  return undefined;
}

/** On a rework, why a statement quotes the current site; [] if none. */
export function reworkStatementProblems(i: MarketingCouncilInput):
  string[] {
  const copy = i.rework?.oldCopy;
  if (!copy) return [];
  return i.statements.flatMap((s) => {
    const q = oldCopyQuoted(s.text, copy, factsOf(i));
    return q === undefined ? [] : [`${s.id} quotes the current site's copy `
      + `("${q.slice(0, 60)}"): a rework reads it for facts only`];
  });
}

/** On a rework, why a concept's words quote the current site. */
export function reworkDraftProblems(d: Pick<MarketingCouncilDraft,
  "headline" | "message" | "leadBelief" | "centralIdea">,
i: MarketingCouncilInput): string[] {
  const copy = i.rework?.oldCopy;
  if (!copy) return [];
  return (["headline", "message", "leadBelief", "centralIdea"] as const)
    .flatMap((k) => {
      const q = oldCopyQuoted(d[k], copy, factsOf(i));
      return q === undefined ? [] : [`the ${k} quotes the current site's `
        + `copy ("${q.slice(0, 60)}"): a rework reads it for facts only`];
    });
}

/** On a rework, why the packet itself carries the current site: the
 * study of it, or the brief's sections that record it. */
export function reworkPacketProblems(i: MarketingCouncilInput): string[] {
  if (!i.rework) return [];
  return [...(i.websiteStudy === undefined ? [] : ["the packet carries the "
    + "study of the current site: a rework reads it for facts only"]),
  ...(/^current website\b/im.test(i.brief) ? ["the packet's brief carries "
    + "the current website sections: a rework reads it for facts only"]
    : [])];
}

const LINE = /^(.+?)\s*\((live|coming soon)\)\s*$/i;
const slug = (v: string) => norm(v).replace(/ /g, "-").slice(0, 40);

/** The family the brief's product lines name. A product line carries
 * its status: `Name (live)` or `Name (coming soon)`; a line without one
 * is a service, not a product. Fewer than two products: no family. */
export function familyOfLines(lines: readonly string[]):
  MarketingFamilyProduct[] {
  const seen = new Set<string>();
  const out: MarketingFamilyProduct[] = [];
  for (const line of lines) {
    const m = LINE.exec(line.trim());
    if (!m) continue;
    const id = slug(m[1] as string);
    if (id === "" || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, name: (m[1] as string).trim().slice(0, 60),
      live: (m[2] as string).toLowerCase() === "live" });
  }
  return out.length > 1 ? out : [];
}

/** The strategist's statements, read from its plain-statements file:
 * every paragraph that opens with `S<n> ` is one; they are numbered
 * S1, S2, ... in order. */
export function statementsOfRead(md: string): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  for (const para of md.split(/\n\s*\n/)) {
    const flat = para.replace(/\s+/g, " ").trim().replace(/^[-*]\s+/, "");
    // ids run S1 to S99; a statement longer than the packet holds is
    // refused by the packet's own schema, never cut
    if (!/^S\d{1,2}\b/.test(flat) || out.length >= 99) continue;
    out.push({ id: `S${out.length + 1}`, text: flat });
  }
  return out;
}
