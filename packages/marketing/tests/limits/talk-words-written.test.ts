// The word rule over the whole tree: no code writes what an agent
// says on a talk, and only the engine's own move confirms one.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const ROOT = new URL("../../../../", import.meta.url).pathname;
type Node = { type: string; [k: string]: any };
const { parse } = createRequire(ROOT + "package.json")("@babel/parser");
const ENGINE = "packages/engine/src/marketing/talks.ts";
/** The argument that carries the words, by move. */
const SAYS: Record<string, number> = { marketingTalkAnswer: 2,
  marketingTalkConfirm: 2, marketingTalkAgain: 2, marketingTalkRule: 2 };

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name === "tests") return [];
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx|mjs)$/.test(name)
      && !/\.test\.|testkit|fixture/.test(name) ? [p] : [];
  });
}
const SOURCES = [join(ROOT, "tools"), ...readdirSync(join(ROOT,
  "packages")).map((p) => join(ROOT, "packages", p, "src"))]
  .filter((d) => { try { return statSync(d).isDirectory(); }
    catch { return false; } }).flatMap(files);

const kids = (n: Node): Node[] => Object.values(n).flat()
  .filter((c): c is Node => typeof c?.type === "string");
const each = (n: Node, f: (x: Node) => void) => {
  f(n);
  kids(n).forEach((c) => each(c, f));
};

/** Each name the file gives to a value or a function. */
function named(src: Node) {
  const out = new Map<string, Node>();
  each(src, (n) => {
    const body = n.type === "VariableDeclarator" ? n["init"]
      : n.type === "FunctionDeclaration" ? n["body"] : null;
    if (body && n["id"]?.name) out.set(n["id"].name, body);
  });
  return out;
}

const worded = (s: string) => /\p{L}{2,}/u.test(s);
/** True where the code itself wrote some of these words. */
function written(n: Node, names: Map<string, Node>,
  seen = new Set<Node>()): boolean {
  if (seen.has(n)) return false;
  seen.add(n);
  if (n.type === "StringLiteral") return worded(n["value"]);
  if (n.type === "TemplateElement") return worded(n["value"].raw);
  return parts(n, names).some((c) => written(c, names, seen));
}

/** What of `n` can end up in the words: not a field's name, not what a
 * test compares, and of a local helper only what it returns. */
function parts(n: Node, names: Map<string, Node>): Node[] {
  const own = (x?: string) => names.has(x ?? "") ? [names.get(x!)!] : [];
  switch (n.type) {
    case "Identifier": return own(n["name"]);
    case "MemberExpression": case "OptionalMemberExpression": return [];
    case "BinaryExpression":
      return /[=!<>]=|^[<>]$/.test(n["operator"]) ? []
        : [n["left"], n["right"]];
    case "ConditionalExpression":
      return [n["consequent"], n["alternate"]];
    case "CallExpression": case "OptionalCallExpression":
      return [...own(n["callee"].name), ...n["arguments"]];
    case "ArrowFunctionExpression": case "FunctionExpression":
      return [n["body"]];
    case "BlockStatement": {
      const out: Node[] = [];
      each(n, (x) => {
        if (x.type === "ReturnStatement" && x["argument"]) {
          out.push(x["argument"]);
        }
      });
      return out;
    }
    default: return kids(n);
  }
}

/** Every place in `file` that says words for an agent, or confirms. */
function faults(file: string, text: string) {
  const src = parse(text, { sourceType: "module", errorRecovery: true,
    plugins: file.endsWith("x") ? ["typescript", "jsx"]
      : ["typescript"] }).program as Node;
  const names = named(src);
  const out: string[] = [];
  const at = (n: Node, what: string) =>
    out.push(`${file}:${n["loc"].start.line} ${what}`);
  const talk = /MarketingTalk|marketingTalk/.test(text);
  each(src, (n) => {
    if (n.type === "CallExpression") {
      const fn = n["callee"].name as string;
      const i = SAYS[fn];
      const a = i === undefined ? undefined : n["arguments"][i];
      if (a && written(a, names)) at(n, fn);
    }
    if (talk && n.type === "ObjectProperty") {
      const key = n["key"].name ?? n["key"].value;
      if (key === "answered" && written(n["value"], names)) {
        at(n, "answered");
      }
      if (key === "state" && file !== ENGINE
        && n["value"].value === "confirmed") at(n, "confirms a talk");
    }
  });
  return out;
}

describe("the word rule over the whole tree", () => {
  it("sees a written word, a fallback and a confirmation", () => {
    const bad = `import { marketingTalkConfirm } from "x";
      const said = (s) => s || "no words";
      marketingTalkConfirm(t, by, said(v), at);
      marketingTalkAnswer(t, by, \`fixed on version \${v}\`, at);
      const x = { state: "confirmed" };`;
    expect(faults("a.ts", bad)).toHaveLength(3);
    const good = `import { marketingTalkConfirm } from "x";
      marketingTalkConfirm(t, by, v.words, at);
      marketingTalkAnswer(t, by, clip(v.words, 600), at);`;
    expect(faults("a.ts", good)).toEqual([]);
  });
  it("finds none in the tree", () => {
    expect(SOURCES.length).toBeGreaterThan(500);
    expect(SOURCES.flatMap((f) => faults(relative(ROOT, f),
      readFileSync(f, "utf8")))).toEqual([]);
  }, 60000);
});
