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
  return [...f, ...buttons(html)];
}

export const failures = (f: Finding[]): Finding[] => f.filter((x) => !x.ok);
