// Reads the digital card page back: no script or outside fetch, right
// direction, the save button's vCard is the QR's vCard, and the QR
// reads back. A page that fails any of this is never written.
import { plain } from "./plain";
import { type Check, contrast } from "@payroll/marketing-brand-kit";
import { PAIRS } from "./card-style";
import { done } from "./checks";
import { scanBack } from "./qr";
import { parseVcard } from "./vcard";

/** Text pairs read back out of the written sheet, light then dark. */
function contrastBad(name: string, html: string): string[] {
  const css = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? "";
  const m = /@media \(prefers-color-scheme:dark\)\{:root\{([^}]*)\}/
    .exec(css);
  const sets: [string, string][] = [["light",
    /:root\{([^}]*)\}/.exec(css)?.[1] ?? ""], ["dark", m?.[1] ?? ""]];
  const bad: string[] = [];
  for (const [mode, set] of sets) {
    const g = (k: string) => new RegExp(`--${k}:(#[0-9A-F]{6})`)
      .exec(set)?.[1];
    if (!g("tx")) { bad.push(`${name}: no ${mode} colours`); continue; }
    for (const [a, b] of PAIRS) {
      const [x, y] = [g(a), g(b)];
      if (!x || !y) bad.push(`${name}: ${mode} ${a}/${b} missing`);
      else if (contrast(x, y) < 4.5) bad.push(`${name}: ${mode} ${a} on ` +
        `${b} is ${contrast(x, y).toFixed(2)}:1, under 4.5:1`);
    }
  }
  return bad;
}

/** Icon actions, portrait or monogram, motion and sticky save. */
function designBad(name: string, html: string): string[] {
  const bad: string[] = [];
  const rows = /<ul class="rows">([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? "";
  const links = rows.match(/<a [\s\S]*?<\/a>/g) ?? [];
  if (links.length < 2) bad.push(`${name}: fewer than two contact links`);
  for (const l of links) {
    if (!/<span class="ico"><svg/.test(l)) bad.push(`${name}: a contact ` +
      "link has no icon");
    if (!/<small>[^<]+<\/small>/.test(l)) bad.push(`${name}: a contact ` +
      "link has no words");
  }
  if (/<nav class="acts/.test(html)) bad.push(`${name}: an icon row that ` +
    "repeats the contact list");
  const shown = rows.match(/<bdi dir="ltr">[^<]*<\/bdi>/g) ?? [];
  if (new Set(shown).size !== shown.length) bad.push(`${name}: a ` +
    "detail shown twice");
  if (!/<a class="feat[^"]*"[^>]*href="[^"]+"><span class="ico"><svg/
    .test(html)) bad.push(`${name}: no featured action`);
  if (!/<h1 class="dn" aria-label="[^"]+"><svg[^>]*><path fill=/
    .test(html)) bad.push(`${name}: name not set in the kit's face`);
  if (!/<(svg class="(band-)?art"|img (class="big" )?src=)/.test(html)) {
    bad.push(`${name}: no cover art or picture`);
  }
  if (!/<svg class="cut( big-cut)?"/.test(html)) {
    bad.push(`${name}: no cover cut`);
  }
  const person = (html.match(/class="ph( mono)?"/g) ?? []).length +
    (html.match(/<img class="big"/g) ?? []).length;
  if (person !== 1) bad.push(`${name}: not exactly one portrait, large ` +
    "portrait or monogram");
  if (!/prefers-reduced-motion:reduce/.test(html)) {
    bad.push(`${name}: motion ignores reduced motion`);
  }
  if (!/@media \(prefers-color-scheme:dark\)/.test(html)) {
    bad.push(`${name}: no dark scheme`);
  }
  if (/icomoon|fontawesome/i.test(html)) bad.push(`${name}: an icon font`);
  for (const m of html.matchAll(/@font-face\{[^}]*?url\(([^)]{0,30})/g)) {
    if (!m[1]!.startsWith("data:font/")) bad.push(`${name}: a font that ` +
      "is fetched, not embedded");
  }
  if (!/@font-face\{font-family:"Kit Latin";font-weight:100 900/
    .test(html)) bad.push(`${name}: the kit's faces are not embedded`);
  if (/body\{[^}]*font-weight:[6-9]00/.test(html)) {
    bad.push(`${name}: all text bold, no regular weight`);
  }
  if (!/<main class="(sta|cen) (pl|cl)">/.test(html)) {
    bad.push(`${name}: no layout`);
  }
  if (!/<header class="(cover|hero)">/.test(html)) {
    bad.push(`${name}: no header`);
  }
  if (!/<div class="bar"><a class="save" href="data:text\/vcard/
    .test(html)) bad.push(`${name}: no sticky save-contact bar`);
  if (!/<details class="share"><summary aria-label="[^"]+">/.test(html)) {
    bad.push(`${name}: no share control`);
  }
  return bad;
}

export function cardPageCheck(name: string, html: string, lang: string,
  must: string[]): Check {
  const bad: string[] = [];
  for (const [re, what] of [[/<script/i, "a script"],
    [/<iframe/i, "a frame"], [/<link /i, "a linked sheet"],
    [/(src|srcset)="https?:/i, "an image fetched from outside"],
    [/url\(\s*['"]?https?:/i, "a font or image fetched from outside"],
    [/width="1"\s+height="1"/i, "a one-pixel image"]] as
    [RegExp, string][]) if (re.test(html)) bad.push(`${name}: ${what}`);
  if (!new RegExp(`<html lang="${lang}" dir="${lang === "ar" ?
    "rtl" : "ltr"}"`).test(html)) bad.push(`${name}: wrong lang or dir`);
  for (const m of html.matchAll(/href="([^"]*)"/g)) {
    if (!/^(https:|mailto:|tel:\+|data:text\/vcard)/.test(m[1]!)) {
      bad.push(`${name}: link ${m[1]!.slice(0, 40)}`);
    }
  }
  const dl = /href="data:text\/vcard;charset=utf-8,([^"]+)"/.exec(html);
  const vc = dl ? decodeURIComponent(dl[1]!) : "";
  if (!vc) bad.push(`${name}: no save-contact vCard`);
  else {
    if (parseVcard(vc)[1]?.value !== "4.0") bad.push(`${name}: not vCard 4`);
    const svg = /class="qr">(<svg[\s\S]*?<\/svg>)/.exec(html)?.[1] ?? "";
    if (!scanBack(svg, vc).ok) bad.push(`${name}: QR does not read back ` +
      "as the vCard");
  }
  const rows = [...html.matchAll(/<b>([\s\S]*?)<\/b>/g)].map((m) => m[1]!);
  for (const r of rows) if (/[\d@]|https?:/.test(r) &&
    !/^<bdi dir="ltr">/.test(r)) bad.push(`${name}: "${r.slice(0, 30)}" ` +
    "is not a left-to-right island");
  if (lang === "ar" && /[\u0600-\u06FF], /.test(html)) {
    bad.push(`${name}: a Latin comma beside Arabic`);
  }
  if (!/<div class="logo"><svg[^>]*role="img"[\s\S]*?<\/svg>\s*<\/div>/
    .test(html)) bad.push(`${name}: no logo`);
  bad.push(...contrastBad(name, html), ...designBad(name, html));
  const read = plain(html);
  for (const s of must) if (!read.includes(s)) bad.push(`${name}: no "${s}"`);
  return done(`card-page:${name}`, bad, ["offline, QR read back"]);
}
