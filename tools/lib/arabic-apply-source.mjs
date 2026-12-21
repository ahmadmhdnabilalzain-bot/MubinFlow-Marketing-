// Where the lines of the code-held client groups live (LEDGER 4me): the
// social order lines in org/social-client-lines.json, the ads and
// scheduling messages in the Words functions of two .ts files. The group
// files of org/client-arabic/groups/ are generated from these sources
// (tools/arabic-extract-groups.mjs), so an approved line is set here.
import fs from "node:fs";
import path from "node:path";

export const SOCIAL_SOURCE = "org/social-client-lines.json";
export const TS_SOURCES = {
  "ads-order": "packages/worker-service/src/ads-order-texts.ts",
  "schedule-order": "packages/worker-service/src/schedule-order-texts.ts",
};
export const isCodeGroup = (g) => g === "social" || g in TS_SOURCES;

const len = (s) => [...s].length;

/** Cuts text at spaces into pieces of at most `max` characters. */
function pieces(s, max) {
  const out = []; let cur = "";
  for (const w of s.split(/(?<= )/)) {
    if (len(cur + w) > max && cur) { out.push(cur); cur = ""; }
    cur += w;
  }
  out.push(cur); return out;
}

/** Sets one social line's Arabic; returns true when it changed. */
function setSocial(src, key, ar) {
  const node = key.split(".").reduce((o, k) => o?.[k], src);
  if (!node || !("ar" in node)) throw new Error(`no social line ${key}`);
  if ([].concat(node.ar).join("") === ar) return false;
  node.ar = len(ar) <= 60 ? ar : pieces(ar, 64);
  return true;
}

/** The string literals of the `ar:` expression of a Words function: its
 * span in the source and its tokens ({lit} or {expr}). */
function arExpr(src, key) {
  const at = src.indexOf(`export const ${key} =`);
  if (at < 0) throw new Error(`no function ${key}`);
  // the `ar:` that opens a string (not `{ ar: platform }` of a helper)
  const m = /\bar:\s*(?=["`])/.exec(src.slice(at));
  if (!m) throw new Error(`no ar in ${key}`);
  let p = at + m.index + m[0].length;
  const start = p; const tokens = []; let end = p;
  for (;;) {
    const q = src[p];
    if (q === '"') {
      let e = p + 1;
      while (src[e] !== '"') e += src[e] === "\\" ? 2 : 1;
      tokens.push({ lit: JSON.parse(src.slice(p, e + 1)) }); p = e + 1;
    } else if (q === "`") {
      let e = p + 1; let lit = "";
      while (src[e] !== "`") {
        if (src[e] === "$" && src[e + 1] === "{") {
          let d = 1; let x = e + 2;
          while (d > 0) {
            d += src[x] === "{" ? 1 : src[x] === "}" ? -1 : 0; x++;
          }
          tokens.push({ lit }); lit = "";
          tokens.push({ expr: src.slice(e + 2, x - 1) }); e = x;
        } else {
          const b = src[e] === "\\";
          lit += b ? src[e + 1] : src[e]; e += b ? 2 : 1;
        }
      }
      tokens.push({ lit }); p = e + 1;
    } else throw new Error(`cannot read the ar of ${key}`);
    end = p;
    const next = /^\s*\+\s*/.exec(src.slice(p));
    if (!next) break;
    p += next[0].length;
  }
  const indent = /\n( *)\+/.exec(src.slice(start, end))?.[1] ?? "    ";
  const first = new RegExp(`export const ${key} = \\(\\s*(\\w+)`)
    .exec(src)?.[1];
  return { start, end, tokens, indent, first };
}

/** The slot a source expression stands for (`${total}`, `${g.days}`,
 * `${links.join(..)}`); anything else cannot be mapped and is refused. */
function slotOf(expr, key, first) {
  const m = /^(\w+)$/.exec(expr) ?? /^(\w+)\.join\(/.exec(expr)
    ?? /^(?:g|r)\.(\w+)$/.exec(expr)
    ?? (/^\w+\.(?:ar|en)$/.test(expr) && first ? [0, first] : null);
  if (!m) throw new Error(`${key}: cannot map \${${expr}} to a slot`);
  return m[1];
}

const asText = (tokens, key, first) => tokens.map((t) => "lit" in t
  ? t.lit : `{${slotOf(t.expr, key, first)}}`).join("");

const esc = (s) => s.replace(/\\/g, "\\\\");
const quote = (s) => `"${esc(s).replace(/"/g, '\\"')}"`;

/** Sets one Words function's Arabic in the source text. Every slot of
 * the new text must be one the old expression holds. */
function setTs(src, key, ar) {
  const { start, end, tokens, indent, first } = arExpr(src, key);
  if (asText(tokens, key, first) === ar) return null;
  const exprs = Object.fromEntries(tokens.filter((t) => "expr" in t)
    .map((t) => [slotOf(t.expr, key, first), t.expr]));
  const words = ar.split(/(?<= )/).map((w) => w.split(/(\{\w+\})/)
    .filter(Boolean).map((x) => {
      const s = /^\{(\w+)\}$/.exec(x)?.[1];
      if (s === undefined) return { lit: x };
      if (!exprs[s]) throw new Error(`${key}: no slot {${s}} in the code`);
      return { expr: exprs[s] };
    }));
  const lines = []; let cur = []; let size = 0;
  for (const w of words) {
    const n = w.reduce((a, t) => a + ("lit" in t ? len(t.lit)
      : len(t.expr) + 3), 0);
    if (size + n > 60 && cur.length) { lines.push(cur); cur = []; size = 0; }
    cur.push(...w); size += n;
  }
  lines.push(cur);
  const text = lines.map((l) => l.some((t) => "expr" in t)
    ? `\`${l.map((t) => "lit" in t ? t.lit.replace(/[`\\]/g, "\\$&")
      : `\${${t.expr}}`).join("")}\``
    : quote(l.map((t) => t.lit).join(""))).join(`\n${indent}+ `);
  return src.slice(0, start) + text + src.slice(end);
}

/** Sets the changed lines of a code-held group in its source (under
 * `root`, its group file under `dir`); returns how many changed.
 * Refuses a line that is not of the group, a function the source lacks,
 * or a slot the code does not hold, writing nothing for that line. */
export function applySource(g, lines, root, dir) {
  const prefix = `client.${g}.`;
  for (const l of lines) {
    if (!l.id.startsWith(prefix)) {
      throw new Error(`line ${l.id} is not of group ${g}`);
    }
  }
  const file = path.join(root, g === "social" ? SOCIAL_SOURCE
    : TS_SOURCES[g]);
  let n = 0;
  if (g === "social") {
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const l of lines) {
      if (setSocial(j, l.id.slice(prefix.length), l.ar)) n++;
    }
    if (n > 0) fs.writeFileSync(file, `${JSON.stringify(j, null, 2)}\n`);
    return n;
  }
  // A line already equal to the group file (generated from this source)
  // is left alone: a function that builds its text is not rewritten.
  const gf = JSON.parse(fs.readFileSync(path.join(dir, "groups",
    `${g}.json`), "utf8")).ar;
  let src = fs.readFileSync(file, "utf8");
  for (const l of lines) {
    const key = l.id.slice(prefix.length);
    if ([].concat(gf[key]).join("") === l.ar) continue;
    const next = setTs(src, key, l.ar);
    if (next !== null) { src = next; n++; }
  }
  if (n > 0) fs.writeFileSync(file, src);
  return n;
}
