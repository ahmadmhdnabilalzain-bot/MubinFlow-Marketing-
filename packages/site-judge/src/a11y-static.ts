import type { Page } from "playwright-core";
import type { A11yCheck, Found } from "./a11y-types";

const IMAGES = `(() => { const A = window.__a; const bad = [];
  const q = 'img,[role="img"],input[type="image"],area';
  const all = [...document.querySelectorAll(q)];
  for (const e of all) {
    const hid = e.getAttribute("aria-hidden") === "true"
      || ["presentation", "none"].includes(e.getAttribute("role"));
    const alt = e.getAttribute("alt");
    const named = e.getAttribute("aria-label")
      || e.getAttribute("aria-labelledby") || e.querySelector("title");
    const needs = e.tagName === "INPUT" || e.tagName === "AREA";
    if (hid) continue;
    if (alt && /\\.(png|jpe?g|webp|svg|gif)$|^img_?\\d+/i.test(alt.trim()))
      bad.push({ element: A.desc(e), note: "alt text is a file name" });
    else if (e.tagName === "IMG" && alt === null && !named)
      bad.push({ element: A.desc(e), note: "image has no alt attribute" });
    else if (needs && !(alt && alt.trim()) && !named)
      bad.push({ element: A.desc(e), note: "no text alternative" });
    else if (e.getAttribute("role") === "img" && e.tagName !== "IMG"
      && !named) bad.push({ element: A.desc(e),
        note: "role=img with no name" });
  }
  return { total: all.length, bad }; })()`;

const LABELS = `(() => { const A = window.__a; const bad = [];
  const q = 'input:not([type=hidden]):not([type=submit]):not([type=button])'
    + ':not([type=reset]):not([type=image]),select,textarea';
  const all = [...document.querySelectorAll(q)];
  const text = (e) => (e.textContent || "").trim();
  for (const e of all) {
    const ref = e.getAttribute("aria-labelledby");
    const byRef = ref && ref.split(/\\s+/).some((id) => {
      const t = document.getElementById(id); return t && text(t); });
    const lab = [...(e.labels || [])].some((l) => text(l));
    const aria = (e.getAttribute("aria-label") || "").trim();
    if (aria || byRef || lab || (e.title || "").trim()) continue;
    bad.push({ element: A.desc(e), note: e.placeholder
      ? "only a placeholder, no label" : "form field has no label" });
  }
  return { total: all.length, bad }; })()`;

const HEADINGS = `(() => { const A = window.__a; const bad = [];
  const all = [...document.querySelectorAll(
    'h1,h2,h3,h4,h5,h6,[role="heading"]')]
    .filter((e) => e.getAttribute("aria-hidden") !== "true");
  const lvl = (e) => /^H\\d$/.test(e.tagName) ? +e.tagName[1]
    : +(e.getAttribute("aria-level") || 2);
  let prev = 0;
  if (all.length && !all.some((e) => lvl(e) === 1))
    bad.push({ element: "(page)", note: "no h1 on the page" });
  for (const e of all) {
    const l = lvl(e);
    if (!(e.textContent || "").trim())
      bad.push({ element: A.desc(e), note: "empty heading" });
    if (prev && l > prev + 1) bad.push({ element: A.desc(e),
      note: "level skips from h" + prev + " to h" + l });
    prev = l;
  }
  return { total: all.length, bad }; })()`;

const LANG = `(() => { const l = document.documentElement.lang;
  const ok = /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test((l || "").trim());
  return { total: 1, bad: ok ? [] : [{ element: "html",
    note: l ? "lang is not a language code: " + l : "lang is not set" }] };
})()`;

const MOTION = `(() => { const A = window.__a; const bad = [];
  for (const a of document.getAnimations()) {
    if (a.playState !== "running") continue;
    if (a.effect.getComputedTiming().iterations !== Infinity) continue;
    bad.push({ element: A.desc(a.effect.target),
      note: "endless animation runs under reduced motion" });
  }
  for (const v of document.querySelectorAll("video[autoplay]"))
    if (!v.paused) bad.push({ element: A.desc(v),
      note: "video autoplays under reduced motion" });
  return { total: 1, bad }; })()`;

const KINDS: [string, string][] = [["images", IMAGES], ["labels", LABELS],
  ["headings", HEADINGS], ["lang", LANG]];

/** Turn a finding into one pass, or one fail per element. */
export function toChecks(id: string, f: Found, page: string,
  pass: string): A11yCheck[] {
  if (f.bad.length === 0) return [{ id, ok: true, element: "(all)", page,
    note: `${f.total} checked, ${pass}` }];
  return f.bad.map((b) => ({ id, ok: false, element: b.element,
    note: b.note, page }));
}

/** Images, labels, headings and language of the page as it stands. */
export async function staticChecks(page: Page): Promise<A11yCheck[]> {
  const url = page.url();
  const out: A11yCheck[] = [];
  for (const [id, src] of KINDS)
    out.push(...toChecks(id, await page.evaluate(src) as Found, url,
      "none at fault"));
  return out;
}

/** Run in a context that asks for reduced motion. */
export async function motionChecks(page: Page): Promise<A11yCheck[]> {
  await page.waitForTimeout(800);
  return toChecks("reduced-motion", await page.evaluate(MOTION) as Found,
    page.url(), "nothing endless runs");
}
