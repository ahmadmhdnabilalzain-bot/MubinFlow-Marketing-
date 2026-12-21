// Probes every `ours` claim, then writes the table, the unit specs, the
// pending rival-gaps rows and probe.txt. Run from the repository root:
//   node lab/cap-map/web-c/build.mjs
import fs from "node:fs";
import path from "node:path";
import { A } from "./techniques-a.mjs";
import { B } from "./techniques-b.mjs";
import { UNITS } from "./units.mjs";

const ALL = [...A, ...B];
const NAMES = { RB: "reactbits", AC: "aceternity", OV: "overrrides",
  OB: "obys" };

function walk(p) {
  if (!fs.existsSync(p)) return [];
  if (fs.statSync(p).isFile()) return [p];
  return fs.readdirSync(p).flatMap((n) => walk(path.join(p, n)));
}
const probe = ({ f, re }) => walk(f).some((x) =>
  re.test(fs.readFileSync(x, "utf8")));

export function wrap(s, n = 74, indent = "") {
  const out = []; let line = "";
  for (const w of String(s).split(" ")) {
    if (line && (indent + line + " " + w).length > n) {
      out.push(indent + line); line = w;
    } else line = line ? line + " " + w : w;
  }
  if (line) out.push(indent + line);
  return out;
}

const bul = (text, lead = "- ") => wrap(text, 76).map((l, i) =>
  (i ? "  " : lead) + l);
const state = (t) => t.out ? "OUT" : t.ours ? "HAVE" : "MISSING";
const probeLog = []; let bad = 0;
for (const t of ALL) {
  if (t.ours) {
    for (const o of t.ours) {
      const ok = probe(o); if (!ok) bad++;
      probeLog.push(`${ok ? "PASS" : "FAIL"} ${t.id} ${o.f} ${o.re}`);
    }
  } else probeLog.push(`${t.out ? "OUT " : "MISS"} ${t.id} ${t.name}`);
}
const count = (s) => ALL.filter((t) => state(t) === s).length;
const sum = `seen ${ALL.length}  have ${count("HAVE")}  missing `
  + `${count("MISSING")}  out ${count("OUT")}  probe failures ${bad}`;
fs.writeFileSync("lab/cap-map/web-c/probe.txt",
  [sum, ...probeLog].join("\n") + "\n");
if (bad) { console.log(probeLog.filter((l) => l.startsWith("FAIL")).join("\n")); }

const md = [];
const P = (...l) => md.push(...l);
P("# Capability map: web-c (reactbits, aceternity, overrrides, obys)", "",
  ...wrap("Read 2026-12-20 with tools/web.mjs and public page source. "
    + "Technique only, never a copy of their work, assets or looks. "
    + "Nothing bought, no sign-up, no bot check bypassed. No price here "
    + "(4ro); UAE only (4fq). Every `ours` line is checked by "
    + "`node lab/cap-map/web-c/build.mjs` (log: lab/cap-map/web-c/"
    + "probe.txt)."), "", `Totals: ${sum}.`, "",
  "Rival codes: RB reactbits.dev (239 components read), AC",
  "ui.aceternity.com (119), OV overrrides.com (71), OB obys.agency",
  "(19 projects, home, about, page source).", "",
  "## Summary", "", "| id | state | technique | unit |", "| --- | --- | --- | --- |");
for (const t of ALL) {
  P(`| ${t.id} | ${state(t)} | ${t.name.slice(0, 32)} | ${
    t.unit ?? (t.out ? "-" : "-")} |`);
}
P("", "## Seen on Obys, what the page source shows", "",
  ...wrap("The page ships `/js/d.js` (about 120 KB) with a WebGL2 context "
    + "(antialias, alpha), one textured-quad program (mat4 m4 and v4, "
    + "uniform z for depth, uniform of for texture offset, mTB and mLR "
    + "edge masks, greyscale mix g, opacity o) and a fixed `#gl` canvas "
    + "behind absolute pages. CSS holds clip-path inset tweens with "
    + "cubic-bezier(.16,1,.3,1), mix-blend-mode difference and a 12-column "
    + "grid on a viewport-width root size. The router uses "
    + "history.pushState. No three, gsap or lenis names were found in the "
    + "file; the code is minified, so that is 'not seen', not 'absent'. "
    + "Not seen: audio, video decode, any bot-protected area."), "",
  "## Technique detail", "");
for (const t of ALL) {
  P(`### ${t.id} ${t.name}`, `- state: ${state(t)}`);
  P(...bul(`rivals: ${t.rivals}`), ...bul(`evidence: ${t.evidence}`),
    ...bul(`tools: ${t.tools}`));
  if (t.ours) {
    P("- ours:");
    t.ours.forEach((o) => P(...bul(o.f, "  - ")));
    P(`- proof: probe.txt, lines for ${t.id}`);
  } else if (t.out) P(...bul(t.out));
  else P("- ours: MISSING", `- unit: ${t.unit}`);
  if (t.note) P(...bul(`note: ${t.note}`));
  P("");
}
P("## Build units", "", ...wrap("Each unit is one worker, 2 to 3 hours, in "
  + "its own new folder under packages/site-runtime/src/fx/. No unit "
  + "edits a shared file; capc-wire registers them all afterwards. Every "
  + "effect has a reduced-motion form (site-runtime capabilities Tier), "
  + "works right to left, and shows a still frame without WebGL. No unit "
  + "judges a picture good (4tr). Model or fal use: none beyond sample "
  + "pictures, at most USD 2 a unit, stand-ins first (4sm).", 78), "");
for (const u of UNITS) {
  P(`### ${u.id}: ${u.title}`, `- closes: ${u.closes.join(", ")}`,
    `- about: ${u.hours} hours`, "- creates:");
  u.creates.forEach((c) => P(...bul(c, "  - ")));
  P(...bul(`changes: ${u.changes}`), ...bul(`tests: ${u.tests}`),
    ...bul(`live proof: ${u.live}`), ...bul(`needs: ${u.needs}`), "");
}
fs.mkdirSync("docs/plan/cap-map", { recursive: true });
fs.writeFileSync("docs/plan/cap-map/web-c.md", md.join("\n") + "\n");

const rows = ALL.filter((t) => !t.ours && !t.out).map((t) => {
  const code = (t.rivals.match(/\b(RB|AC|OV|OB)\b/) || ["RB"])[0];
  return { id: `website.${NAMES[code]}.${t.id.toLowerCase()}`,
    rival: NAMES[code], aspect: "capability",
    theirBest: { url: { RB: "https://reactbits.dev",
      AC: "https://ui.aceternity.com", OV: "https://overrrides.com",
      OB: "https://obys.agency" }[code],
    what: wrap(t.name, 64), evidence: wrap(t.evidence, 64) },
    ours: ["No path a maker can call (cap-map web-c, probe.txt)."],
    gap: wrap(`Build ${t.unit}: ${t.name}.`, 64),
    unit: t.unit, status: "open" };
});
const json = { note: ["Pending rows from cap-map web-c (LEDGER 4vy).",
  "The lead merges them into org/rival-gaps/website.json."],
service: "website", rows };
fs.mkdirSync("org/rival-gaps/pending", { recursive: true });
fs.writeFileSync("org/rival-gaps/pending/web-c.json",
  JSON.stringify(json, null, 1) + "\n");
console.log(sum, "rows", rows.length);
