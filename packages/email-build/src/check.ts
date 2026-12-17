// Checks on the finished HTML, run on the string a mail app receives.
// They find what breaks in mail apps; they do not certify anything.
import { contrast } from "@payroll/marketing-brand-kit";
import type { Rendered } from "./render";

export type Finding = { id: string; ok: boolean; note: string };

const GMAIL_CLIP = 102 * 1024;
const attr = (tag: string, name: string): string | undefined =>
  new RegExp(`${name}="([^"]*)"`, "i").exec(tag)?.[1];

function buttons(html: string): Finding[] {
  const out: Finding[] = [];
  const a = /<a [^>]*background-color:(#[0-9a-f]{6})[^>]*>/gi;
  for (const m of html.matchAll(a)) {
    const fg = /[^-]color:(#[0-9a-f]{6})/i.exec(m[0])?.[1];
    const bg = m[1];
    if (!fg || !bg) continue;
    const r = contrast(fg, bg);
    out.push({ id: "button-contrast", ok: r >= 4.5,
      note: `${fg} on ${bg} is ${r.toFixed(2)}:1` });
  }
  return out;
}

/** The dark set the email declares, read back from its own style
 * block, and whether each text colour holds 4.5:1 on its ground. */
function darkMode(html: string): Finding[] {
  const m = /@media \(prefers-color-scheme:dark\)\{(.*?)\}@media/s
    .exec(html)?.[1];
  if (!m) return [{ id: "dark-mode", ok: false,
    note: "no prefers-color-scheme:dark rules" }];
  const get = (cls: string, prop: string): string | undefined =>
    new RegExp(`\\${cls}\\{(?:[^}]*?;)?${prop}:(#[0-9a-f]{6})`, "i")
      .exec(m)?.[1];
  const pairs: [string, string, string, string][] = [
    [".dm-ink", "color", ".dm-canvas", "background-color"],
    [".dm-muted", "color", ".dm-canvas", "background-color"],
    [".dm-head", "color", ".dm-canvas", "background-color"],
    [".dm-accent", "color", ".dm-panel", "background-color"],
    [".dm-muted", "color", ".dm-panel", "background-color"],
    [".dm-btn", "color", ".dm-btn", "background-color"],
  ];
  return pairs.map(([a, ap, b, bp]) => {
    const [fg, bg] = [get(a, ap), get(b, bp)];
    const r = fg && bg ? contrast(fg, bg) : 0;
    return { id: "dark-contrast", ok: r >= 4.5,
      note: `${a} ${fg} on ${b} ${bg} is ${r.toFixed(2)}:1` };
  });
}

function typeSize(html: string): Finding {
  const sizes = [...html.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)]
    .map((x) => Number(x[1])).filter((n) => n > 1);
  const min = Math.min(...sizes);
  return { id: "type-size", ok: min >= 12,
    note: `smallest type ${min}px; under 12px is unreadable on phones` };
}

export function checkEmail(r: Rendered): Finding[] {
  const { html } = r;
  const f: Finding[] = [];
  const bytes = Buffer.byteLength(html);
  f.push({ id: "size", ok: bytes < GMAIL_CLIP,
    note: `${bytes} bytes; Gmail clips above ${GMAIL_CLIP}` });
  const dir = r.lang === "ar" ? "rtl" : "ltr";
  f.push({ id: "direction",
    ok: html.includes(`<html lang="${r.lang}" dir="${dir}">`),
    note: `html carries lang ${r.lang} and dir ${dir}` });
  const imgs = [...html.matchAll(/<img [^>]*>/gi)].map((m) => m[0]);
  const noAlt = imgs.filter((t) => attr(t, "alt") === undefined);
  f.push({ id: "image-alt", ok: noAlt.length === 0,
    note: `${imgs.length} images, ${noAlt.length} without alt` });
  const plain = imgs.filter((t) => !/src="https:\/\//i.test(t));
  f.push({ id: "image-https", ok: plain.length === 0,
    note: `${plain.length} images not on https` });
  f.push({ id: "no-script", ok: !/<script|javascript:|\son[a-z]+=/i.test(html),
    note: "no script, javascript links or event handlers" });
  const hrefs = [...html.matchAll(/href="([^"]*)"/gi)].map((m) => m[1]!);
  const bad = hrefs.filter((h) => !/^(https:\/\/|mailto:|tel:|\{\{)/.test(h));
  f.push({ id: "links", ok: bad.length === 0,
    note: `${hrefs.length} links, ${bad.length} not https, mailto or tel` });
  f.push({ id: "unsubscribe", ok: /unsubscribe|إلغاء الاشتراك/i.test(html),
    note: "a footer link to unsubscribe is present" });
  f.push({ id: "subject-length", ok: r.subject.length <= 60,
    note: `${r.subject.length} characters; long subjects are cut on phones` });
  f.push(typeSize(html));
  if (/<style/i.test(html) || r.html.includes("dm-")) {
    f.push(...darkMode(html));
  } else f.push({ id: "dark-mode", ok: false, note: "no dark-mode style" });
  return [...f, ...buttons(html)];
}

export const failures = (f: Finding[]): Finding[] => f.filter((x) => !x.ok);
