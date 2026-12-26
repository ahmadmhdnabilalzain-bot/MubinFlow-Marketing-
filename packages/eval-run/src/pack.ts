// Reads a pack's eval files: its scenarios and the rubric for each.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** One thing the judge scores: the level, or one senior tell. */
export type RubricLine = { id: string; text: string };

/** A scenario, its rubric text and the lines the judge scores.
 * `id` is unique per pack: the key alone for `scenarios.md`, else
 * `<set>:<key>` (for `scenarios-stretch.md`, `stretch:S1`). */
export type Scenario = {
  id: string; set: string; key: string; title: string; input: string;
  rubric: string; lines: RubricLine[];
};

type Part = { title: string; body: string };

// `## Scenario 3: t`, `## Scenario B1`, `## SB1: t`, `## CU-O1`, `## 4K-1`
const HEAD = /^## (?:Scenario[ \t]+)?([A-Z0-9]+(?:-[A-Z0-9]+)*)\b:?[ \t]*(.*)$/;

/** Splits markdown into scenario sections, by id as written. */
export function sections(text: string): Map<string, Part> {
  const out = new Map<string, Part>();
  let cur: { k: string; title: string; body: string[] } | undefined;
  const close = () => {
    if (cur) out.set(cur.k, { title: cur.title,
      body: cur.body.join("\n").trim() });
  };
  for (const line of text.split("\n")) {
    const m = HEAD.exec(line);
    if (m && /\d/.test(m[1]!)) {
      close();
      cur = { k: m[1]!, title: (m[2] ?? "").trim(), body: [] };
    } else if (line.startsWith("## ")) {
      close();
      cur = undefined;
    } else cur?.body.push(line);
  }
  close();
  return out;
}

const flat = (s: string) => s.replace(/\s+/g, " ").trim();

/** The lines to score: the overall level, then each senior tell. */
export function rubricLines(rubric: string): RubricLine[] {
  const lines: RubricLine[] = [{ id: "level", text: "The overall level "
    + "0 to 3 against the ladder above, as a senior reviewer would "
    + "score the whole answer." }];
  const at = rubric.search(/^- 3\b/m);
  if (at < 0) return lines;
  const top = flat(rubric.slice(at).replace(/^- 3\s*:?/, ""));
  const tells = /tells[^:]*:|plus:/i.exec(top);
  const list = tells ? top.slice(tells.index + tells[0].length) : top;
  list.split(";").map((s) => s.trim().replace(/\.$/, ""))
    .filter((s) => s.length > 3).slice(0, 14).forEach((s, i) => {
      lines.push({ id: `tell-${i + 1}`, text: s.slice(0, 300) });
    });
  return lines;
}

const setOf = (f: string) => /^scenarios(?:-(.+))?\.md$/.exec(f)?.[1];
const natural = (a: string, b: string) =>
  a.localeCompare(b, "en", { numeric: true });

/** The agent that sits a pack's exam: the holder `org/packs.json` names
 * for a pack an agent took over, else the agent of the pack's name. */
export function holderOf(root: string, pack: string): string {
  const f = path.join(root, "org", "packs.json");
  if (!existsSync(f)) return pack;
  const { packs } = JSON.parse(readFileSync(f, "utf8")) as {
    packs: Record<string, { heldBy?: string }> };
  return packs[pack]?.heldBy ?? pack;
}

/** The sets a pack has: "" for `scenarios.md`, else the suffix. */
export function setsOf(root: string, name: string): string[] {
  const dir = path.join(root, "evals", name);
  if (!existsSync(dir)) throw new Error(`no evals for ${name}`);
  return readdirSync(dir).filter((f) => /^scenarios(-.+)?\.md$/.test(f))
    .map((f) => setOf(f) ?? "").sort(natural);
}

/** Loads `evals/<name>`: every `scenarios[-x].md` paired with its
 * `rubric[-x].md`, in set then natural id order. `only` keeps one set
 * (`""` for the plain file). A scenario with no rubric section is left
 * out and named in `unrated` by id. */
export function loadPack(root: string, name: string, only?: string):
  { scenarios: Scenario[]; unrated: string[] } {
  const dir = path.join(root, "evals", name);
  const read = (f: string) => existsSync(path.join(dir, f))
    ? readFileSync(path.join(dir, f), "utf8") : "";
  const sets = setsOf(root, name);
  if (only !== undefined && !sets.includes(only)) {
    throw new Error(`no set "${only}" for ${name}: has `
      + `${sets.map((s) => s || "(plain)").join(", ")}`);
  }
  const scenarios: Scenario[] = [];
  const unrated: string[] = [];
  for (const set of sets.filter((s) => only === undefined || s === only)) {
    const sfx = set ? `-${set}` : "";
    const all = sections(read(`scenarios${sfx}.md`));
    const rub = sections(read(`rubric${sfx}.md`));
    for (const key of [...all.keys()].sort(natural)) {
      const s = all.get(key)!;
      const id = set ? `${set}:${key}` : key;
      const r = rub.get(key);
      if (!r) { unrated.push(id); continue; }
      scenarios.push({ id, set, key, title: s.title, input: s.body,
        rubric: r.body, lines: rubricLines(r.body) });
    }
  }
  return { scenarios, unrated };
}
