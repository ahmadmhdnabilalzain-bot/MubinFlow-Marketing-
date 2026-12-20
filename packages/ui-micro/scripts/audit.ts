// Runs inside the page: measured checks every control must pass.
export type Issue = { spec: string; rule: string; detail: string };

/** Interactive controls smaller than 44 by 44 CSS pixels. */
export function targets(): Issue[] {
  const bad: Issue[] = [];
  const sel = "button,a[href],input,select,[role=switch],[role=spinbutton]";
  document.querySelectorAll("[data-spec]").forEach((s) => {
    s.querySelectorAll(sel).forEach((e) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || (e as HTMLButtonElement).disabled
        || e.closest("[hidden]") || e.closest("dialog:not([open])")) return;
      if (r.width < 43.5 || r.height < 43.5) bad.push({
        spec: s.getAttribute("data-spec")!, rule: "target-44",
        detail: `${e.tagName.toLowerCase()} ${r.width.toFixed(1)}x`
          + r.height.toFixed(1) });
    });
  });
  return bad;
}

/** Controls with no accessible name. */
export function names(): Issue[] {
  const bad: Issue[] = [];
  const sel = "button,a[href],input,select,[role=switch],[role=spinbutton],"
    + "dialog,[role=group],nav";
  document.querySelectorAll("[data-spec]").forEach((s) => {
    s.querySelectorAll(sel).forEach((e) => {
      const el = e as HTMLInputElement;
      const ids = (el.getAttribute("aria-labelledby") ?? "").split(" ")
        .map((i) => document.getElementById(i)?.textContent ?? "").join("");
      const name = el.getAttribute("aria-label") || ids
        || (el.labels && el.labels[0]?.textContent) || el.textContent;
      if (!name || !name.trim()) bad.push({ spec: s.getAttribute(
        "data-spec")!, rule: "name", detail: e.tagName.toLowerCase() });
    });
  });
  return bad;
}

type RGB = [number, number, number, number];
const parse = (c: string): RGB => {
  const m = c.match(/[\d.]+/g)!.map(Number);
  return [m[0]!, m[1]!, m[2]!, m[3] ?? 1];
};
const lum = ([r, g, b]: RGB) => [r, g, b].map((v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i]!, 0);

function backdrop(e: Element): RGB {
  for (let n: Element | null = e; n; n = n.parentElement) {
    const c = parse(getComputedStyle(n).backgroundColor);
    if (c[3] > 0.9) return c;
  }
  return [255, 255, 255, 1];
}

/** Text lighter than 4.5:1 against its background, hidden text skipped. */
export function contrast(): Issue[] {
  const bad: Issue[] = [];
  document.querySelectorAll("[data-spec] *").forEach((e) => {
    const own = [...e.childNodes].some((n) => n.nodeType === 3
      && n.textContent!.trim());
    const r = e.getBoundingClientRect();
    const st = getComputedStyle(e);
    if (!own || !r.width || st.visibility === "hidden"
      || +st.opacity === 0 || (e as HTMLButtonElement).disabled) return;
    const a = lum(parse(st.color)), b = lum(backdrop(e));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) bad.push({ spec: e.closest("[data-spec]")!
      .getAttribute("data-spec")!, rule: "contrast",
    detail: `${ratio.toFixed(2)} on <${e.tagName.toLowerCase()}>` });
  });
  return bad;
}

/** Anything sticking out past the window, or a sideways page scroll. */
export function overflow(): Issue[] {
  const bad: Issue[] = [];
  document.querySelectorAll("[data-sample] *").forEach((e) => {
    const r = e.getBoundingClientRect();
    if (e.closest("svg") || !r.width) return;
    if (r.right > innerWidth + 1 || r.left < -1) bad.push({
      spec: e.closest("[data-spec]")!.getAttribute("data-spec")!,
      rule: "overflow", detail: `<${e.tagName.toLowerCase()}>` });
  });
  if (document.documentElement.scrollWidth > innerWidth) bad.push({
    spec: "PAGE", rule: "overflow", detail: "page scrolls sideways" });
  return bad;
}

export type Measure = { spec: string; minTarget: number;
  minContrast: number; controls: number };

/** Smallest control side and weakest text contrast, per control. */
export function measure(): Measure[] {
  const sel = "button,a[href],input,select,[role=switch]";
  return [...document.querySelectorAll("[data-spec]")].map((spec) => {
    const s = spec.querySelector("[data-sample]")!;
    const sides = [...s.querySelectorAll(sel)].map((e) =>
      e.getBoundingClientRect()).filter((r) => r.width && r.height)
      .map((r) => Math.min(r.width, r.height));
    const ratios = [...s.querySelectorAll("*")].flatMap((e) => {
      const own = [...e.childNodes].some((n) => n.nodeType === 3
        && n.textContent!.trim());
      const st = getComputedStyle(e);
      if (!own || !e.getBoundingClientRect().width
        || st.visibility === "hidden" || (e as HTMLButtonElement).disabled)
        return [];
      const a = lum(parse(st.color)), b = lum(backdrop(e));
      return [(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
    return { spec: spec.getAttribute("data-spec")!, controls: sides.length,
      minTarget: Math.min(...sides), minContrast: Math.min(...ratios) };
  });
}
