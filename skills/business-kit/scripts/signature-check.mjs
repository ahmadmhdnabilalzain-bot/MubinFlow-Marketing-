// Checks an email signature HTML file against the pack's rules: at
// most 10,000 characters (the Gmail limit, read 14 Dec 2026 [S10651]),
// about 10 KB of HTML [judgment], width at most 600 px, real text, every
// image with alt, width and height, and dir="rtl" as an attribute on
// any block with Arabic. Usage: node signature-check.mjs <file.html>.
// Exit 0 pass, 1 fail, 2 bad input.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ARABIC = /[؀-ۿ]/;

export function checkSignature(html) {
  const problems = [];
  if (html.length > 10000) problems.push("above 10,000 characters");
  if (Buffer.byteLength(html) > 10240) problems.push("above 10 KB");
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length < 10) problems.push("no real text, image only");
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const t = m[0];
    if (!/\balt=/i.test(t)) problems.push("image without alt");
    if (!/\bwidth=/i.test(t) || !/\bheight=/i.test(t)) {
      problems.push("image without width and height");
    }
  }
  for (const m of html.matchAll(/(?:max-)?width:\s*(\d+)px|width="(\d+)"/gi)) {
    const w = Number(m[1] ?? m[2]);
    if (w > 600) problems.push(`width ${w} px above 600`);
  }
  if (ARABIC.test(text) && !/\bdir="rtl"/i.test(html)) {
    problems.push('Arabic with no dir="rtl" attribute');
  }
  return { ok: problems.length === 0, problems: [...new Set(problems)] };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const r = checkSignature(readFileSync(process.argv[2], "utf8"));
    console.log(r.ok ? "pass" : `FAIL ${r.problems.join("; ")}`);
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(`bad input: ${e.message}`);
    process.exit(2);
  }
}
