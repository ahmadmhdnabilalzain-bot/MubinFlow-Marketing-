// Reads a pack's eval files: its scenarios and the rubric for each.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** One thing the judge scores: the level, or one senior tell. */
export type RubricLine = { id: string; text: string };

/** A scenario, its rubric text and the lines the judge scores. */
export type Scenario = {
  number: number; title: string; input: string;
  rubric: string; lines: RubricLine[];
};

const HEAD = /^## Scenario (\d+)\b[:.]?[ \t]*(.*)$/;

/** Splits markdown into `## Scenario N` sections by number. */
export function sections(text: string):
  Map<number, { title: string; body: string }> {
  const out = new Map<number, { title: string; body: string }>();
  let cur: { n: number; title: string; body: string[] } | undefined;
  const close = () => {
    if (cur) out.set(cur.n, { title: cur.title,
      body: cur.body.join("\n").trim() });
  };
  for (const line of text.split("\n")) {
    const m = HEAD.exec(line);
    if (m) {
      close();
      cur = { n: Number(m[1]), title: (m[2] ?? "").trim(), body: [] };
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

/** Loads `evals/<name>`: scenarios in number order, with rubrics.
 * A scenario with no rubric section is left out and named. */
export function loadPack(root: string, name: string):
  { scenarios: Scenario[]; unrated: number[] } {
  const dir = path.join(root, "evals", name);
  if (!existsSync(dir)) throw new Error(`no evals for ${name}`);
  const files = readdirSync(dir).sort();
  const read = (f: string) => readFileSync(path.join(dir, f), "utf8");
  const rubric = sections(files.includes("rubric.md")
    ? read("rubric.md") : "");
  const all = new Map<number, { title: string; body: string }>();
  for (const f of files.filter((x) => /^scenarios.*\.md$/.test(x))) {
    sections(read(f)).forEach((v, k) => all.set(k, v));
  }
  const scenarios: Scenario[] = [];
  const unrated: number[] = [];
  for (const n of [...all.keys()].sort((a, b) => a - b)) {
    const s = all.get(n)!;
    const r = rubric.get(n);
    if (!r) { unrated.push(n); continue; }
    scenarios.push({ number: n, title: s.title, input: s.body,
      rubric: r.body, lines: rubricLines(r.body) });
  }
  return { scenarios, unrated };
}
