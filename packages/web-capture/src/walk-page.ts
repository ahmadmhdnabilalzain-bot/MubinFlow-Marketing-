// What a walk reads in the page. These functions run inside the browser:
// each is self-contained (no names from outside).
export type Raw = { n: number; tag: string; role: string; type: string;
  label: string; href: string; inForm: boolean; options: string[];
  x: number; y: number; w: number; h: number };

/** Numbers the controls a person could press in this view. */
export function listControls(limit: number): Raw[] {
  const q = "a[href], button, select, textarea, input, summary, "
    + "[role=button], [role=tab], [role=menuitem], [onclick], label";
  // a card or tab that is the label of a hidden radio or tick box
  const tile = (e: HTMLElement) => {
    const c = (e as HTMLLabelElement).control as HTMLInputElement | null;
    if (!c || !["radio", "checkbox"].includes(c.type) || c.closest("form")) {
      return false;
    }
    const b = c.getBoundingClientRect();
    const s = getComputedStyle(c);
    return b.width < 2 || b.height < 2 || Number(s.opacity) === 0
      || s.visibility === "hidden" || b.right <= 0 || b.bottom <= 0;
  };
  document.querySelectorAll("[data-mfw]")
    .forEach((e) => e.removeAttribute("data-mfw"));
  const out: Raw[] = [];
  for (const e of Array.from(document.querySelectorAll<HTMLElement>(q))) {
    if (out.length >= limit) break;
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.right <= 0
      || r.top >= innerHeight || r.left >= innerWidth
      || s.visibility === "hidden" || s.display === "none"
      || Number(s.opacity) === 0 || (e as HTMLButtonElement).disabled) {
      continue;
    }
    if (e.tagName === "LABEL" && !tile(e)) continue;
    const tag = e.tagName.toLowerCase();
    const input = e as HTMLInputElement;
    const label = (e.getAttribute("aria-label") || e.innerText
      || (tag === "input" ? input.labels?.[0]?.innerText || input.value : "")
      || e.getAttribute("title") || "").replace(/\s+/g, " ").trim()
      .slice(0, 60);
    const n = out.length + 1;
    e.setAttribute("data-mfw", String(n));
    out.push({ n, tag, role: e.getAttribute("role") ?? "",
      type: (e.getAttribute("type") ?? "").toLowerCase(), label,
      href: tag === "a" ? (e as HTMLAnchorElement).href : "",
      inForm: e.closest("form") !== null,
      options: tag === "select" ? Array.from((e as HTMLSelectElement)
        .options).map((o) => o.text.trim().slice(0, 40)).slice(0, 20) : [],
      x: r.x, y: r.y, w: r.width, h: r.height });
  }
  return out;
}

/** Draws each control's number on the page, for one picture. */
export function badge(marks: { n: number; x: number; y: number }[]): void {
  for (const m of marks) {
    const d = document.createElement("div");
    d.className = "mf-badge";
    d.textContent = String(m.n);
    d.style.cssText = "position:fixed;z-index:2147483647;background:#c00;"
      + "color:#fff;font:bold 11px/13px sans-serif;padding:0 2px;"
      + `border-radius:3px;pointer-events:none;left:${m.x}px;top:${m.y}px`;
    document.documentElement.appendChild(d);
    // beside the control, not over its first letter; above it when the
    // screen's edge leaves no room
    const { width, height } = d.getBoundingClientRect();
    if (m.x >= width) d.style.left = `${m.x - width}px`;
    else d.style.top = `${Math.max(0, m.y - height)}px`;
  }
}

export function unbadge(): void {
  document.querySelectorAll(".mf-badge, .mf-cover")
    .forEach((e) => e.remove());
}

/** Whether the page asks to prove a person is there. */
export function botCheck(): string | null {
  const frames = Array.from(document.querySelectorAll("iframe"))
    .map((f) => f.src).join(" ");
  if (/recaptcha|hcaptcha|challenges\.cloudflare|turnstile/i.test(frames)) {
    return "the page shows a bot check";
  }
  const text = `${document.title} ${document.body?.innerText ?? ""}`;
  const words = new RegExp("verify (that )?you('re| are) (a )?human|"
    + "are you a robot|captcha|checking your browser|unusual traffic", "i");
  return words.test(text.slice(0, 3000)) ? "the page shows a bot check"
    : null;
}

export type Box = { x: number; y: number; w: number; h: number };
export type Found = { kind: string; boxes: Box[] };

/** Contact details, identity numbers and money figures in view. */
export function findPersonal(): Found[] {
  const kinds: [string, RegExp][] = [
    ["email address", /[\w.+-]+@[\w-]+\.[\w.-]+/],
    ["phone number", /(\+971|00971|\b05)[\d\s().-]{7,}\d/],
    ["identity number", /\b784[-\s]?\d{4}[-\s]?\d{7}[-\s]?\d\b/],
    ["bank account", /\bAE\d{2}[\s-]?(\d[\s-]?){18,19}\b/],
    ["card number", /\b(?:\d[ -]?){13,19}\b/],
    ["money figure", /(AED|USD|د\.إ|\$|€|£)\s?\d|\d[\d,.]*\s?(AED|د\.إ)/i]];
  const out = new Map<string, Box[]>();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.textContent ?? "";
    for (const [kind, re] of kinds) {
      if (!re.test(text)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of Array.from(range.getClientRects())) {
        if (r.width < 1 || r.bottom <= 0 || r.top >= innerHeight) continue;
        const list = out.get(kind) ?? [];
        list.push({ x: r.x, y: r.y, w: r.width, h: r.height });
        out.set(kind, list);
      }
    }
  }
  return [...out].map(([kind, boxes]) => ({ kind, boxes }));
}

/** Paints over boxes, for a kept picture. */
export function cover(boxes: Box[]): void {
  for (const b of boxes) {
    const d = document.createElement("div");
    d.className = "mf-cover";
    d.style.cssText = "position:fixed;z-index:2147483646;background:#888;"
      + `left:${b.x - 2}px;top:${b.y - 2}px;width:${b.w + 4}px;`
      + `height:${b.h + 4}px`;
    document.documentElement.appendChild(d);
  }
}

/** The smallest text a viewer would have to read, in page pixels. */
export function smallText(): { small: number; all: number } {
  let small = 0; let all = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = (n.textContent ?? "").trim();
    const e = n.parentElement;
    if (!t || !e) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.bottom <= 0 || r.top >= innerHeight) continue;
    all += t.length;
    if (parseFloat(getComputedStyle(e).fontSize) < 10) small += t.length;
  }
  return { small, all };
}
