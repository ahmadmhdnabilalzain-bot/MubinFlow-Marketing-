// Styles of the brand guide: pages that scale with their width (all
// sizes in cqw, one percent of the page) and print as A4 landscape.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_DIR, fontRecord } from "./fonts";
import { hexOf } from "./svg";
import type { Identity } from "./types";

export type Faces = { head: string; body: string; headAr: string;
  bodyAr: string; css: string };

const b64 = (file: string) =>
  readFileSync(join(FONT_DIR, file)).toString("base64");

/** @font-face rules for the identity's own type, embedded in the guide. */
export function faces(id: Identity): Faces {
  const seen = new Set<string>(), rules: string[] = [];
  const use = (fid: string | undefined, fallback: string): string => {
    if (!fid) return fallback;
    const r = fontRecord(fid);
    if (!seen.has(fid)) {
      seen.add(fid);
      const fmt = r.file.endsWith(".otf") ? "opentype" : "truetype";
      rules.push(`@font-face{font-family:"${fid}";font-weight:700;` +
        `src:url(data:font/${fmt === "opentype" ? "otf" : "ttf"};base64,` +
        `${b64(r.file)}) format("${fmt}")}`);
    }
    return `"${fid}"`;
  };
  const t = id.type, sans = "system-ui,sans-serif";
  const head = use(t?.latin.heading, sans), body = use(t?.latin.body, sans);
  const headAr = use(t?.arabic?.heading, head);
  const bodyAr = use(t?.arabic?.body, body);
  return { head, body, headAr, bodyAr, css: rules.join("") };
}

export function guideCss(id: Identity, f: Faces,
  lang: "en" | "ar" = "en"): string {
  const c = (k: string) => hexOf(id, k);
  const primary = (id.palette.find((p) => p.role === "primary") ??
    id.palette[0]!).hex.toUpperCase();
  const accent = (id.palette.find((p) => p.role === "accent") ??
    id.palette[1] ?? id.palette[0]!).hex.toUpperCase();
  return f.css + `:root{--paper:${c(id.paper)};--ink:${c(id.ink)};` +
    `--primary:${primary};--accent:${accent};` +
    `--h:${lang === "ar" ? f.headAr : f.head};` +
    `--b:${lang === "ar" ? f.bodyAr : f.body};` +
    `--h-ar:${f.headAr}}` + RULES;
}

const RULES = [
  "*{box-sizing:border-box}html{background:#d9d6cf}",
  "body{margin:0;padding:16px;font:700 1.2cqw/1.5 var(--b);color:var(--ink);",
  "display:grid;gap:16px;justify-items:center}",
  ".page{container-type:inline-size;width:min(100%,1280px);",
  "aspect-ratio:297/210;background:var(--paper);position:relative;",
  "overflow:hidden;font-family:var(--b);font-size:1.25cqw;line-height:1.5}",
  ".page>*{position:absolute}.page svg{display:block}",
  ".dev{inset:0;width:100%;height:100%}",
  ".run{left:5cqw;right:5cqw;top:3.4cqw;display:flex;justify-content:",
  "space-between;font-size:.9cqw;letter-spacing:.18em;text-transform:",
  "uppercase;opacity:.7}",
  ".foot{left:5cqw;right:5cqw;bottom:2.6cqw;display:flex;justify-content:",
  "space-between;font-size:.9cqw;letter-spacing:.14em;opacity:.6}",
  ".kick{font-size:1cqw;letter-spacing:.2em;text-transform:uppercase;",
  "color:var(--accent)}",
  "h1,h2,h3,p{margin:0}h1{font:700 7.4cqw/1.02 var(--h);letter-spacing:-.02em}",
  "h2{font:700 3.6cqw/1.08 var(--h);letter-spacing:-.015em}",
  "h3{font:700 1.5cqw/1.2 var(--h)}",
  ".dark{background:var(--primary);color:var(--paper)}",
  ".ink{background:var(--ink);color:var(--paper)}",
  ".dark .kick,.ink .kick{color:var(--paper);opacity:.75}",
  ".lead{font-size:1.7cqw;line-height:1.42;max-width:34cqw}",
  ".body{max-width:34cqw;opacity:.86}",
  ".stage{display:grid;place-items:center;border-radius:.8cqw}",
  ".tile{display:grid;place-items:center;border-radius:.6cqw}",
  ".cap{position:absolute;inset-inline-start:1cqw;bottom:.7cqw;",
  "font-size:1.05cqw;",
  "letter-spacing:.06em;opacity:.7}",
  ".sw{border:.08cqw solid #0002;border-radius:.7cqw;padding:1.3cqw;",
  "display:flex;flex-direction:",
  "column;justify-content:flex-end;font-size:1cqw;line-height:1.45}",
  ".sw b{font:700 1.7cqw/1.1 var(--h);margin-bottom:.5cqw}",
  ".pill{display:inline-block;padding:.15cqw .7cqw;border-radius:2cqw;",
  "font-size:.9cqw;border:1px solid currentColor}",
  ".ok{color:#1b6b3a}.bad{color:#a11}",
  ".no{border:.12cqw solid #c33;border-radius:.6cqw;background:#fff;",
  "padding:1cqw;display:flex;flex-direction:column;gap:.7cqw}",
  ".no svg{width:100%;height:13cqw}.no figcaption{font-size:.9cqw;",
  "color:#a11}figure{margin:0}",
  ".ar{direction:rtl;font-family:var(--h-ar)}",
  "@media print{html{background:none}body{padding:0;gap:0;display:block}",
  ".page{width:297mm;height:210mm;break-after:page;margin:0}}",
  "@page{size:A4 landscape;margin:0}",
].join("");
