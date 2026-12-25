// Page breaks by code: a part's lines are on one page, or at least three
// on each side. Usage: node lab/w-make-hosting/check-pages.mjs <dir> ...
// Reads hosting-en.pdf (pdftotext) and hosting-en.lines.json beside it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const flat = (s) => s.replace(/\s+/g, "");
let bad = 0;
for (const dir of process.argv.slice(2)) {
  const pages = execFileSync("pdftotext", [`${dir}/hosting-en.pdf`, "-"])
    .toString().split("\f").filter((p) => p.trim()).map(flat);
  const parts = JSON.parse(readFileSync(`${dir}/parts.json`, "utf8"));
  let from = 0;
  const report = [];
  for (const { title, lines } of parts) {
    const at = [title, ...lines].map((l) => {
      const key = flat(l).slice(0, 24);
      let p = pages.findIndex((t, i) => i >= from && t.includes(key));
      if (p < 0) throw new Error(`${dir}: not found: ${l}`);
      from = p;
      return p + 1;
    });
    const [head, ...body] = at;
    const counts = new Map();
    for (const p of body) counts.set(p, (counts.get(p) ?? 0) + 1);
    const fine = head === body[0]
      && (counts.size === 1 || [...counts.values()].every((n) => n >= 3));
    if (!fine) bad += 1;
    report.push(`${fine ? "ok " : "BAD"} ${title}: `
      + [...counts].map(([p, n]) => `p${p}:${n}`).join(" "));
  }
  console.log(`== ${dir} (${pages.length} pages)\n${report.join("\n")}`);
}
console.log(bad ? `${bad} part(s) broken badly` : "all parts hold");
process.exit(bad ? 1 : 0);
