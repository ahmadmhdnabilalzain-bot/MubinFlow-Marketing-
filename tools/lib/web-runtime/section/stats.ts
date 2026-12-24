// stat-count: each [data-count] counts up once when it is seen and ends
// exactly as written. Latin and Arabic-Indic digits keep their form; the
// width is held so nothing jitters.
import {
  nextFrame, stopFrame,
} from "../../governor.mjs";
import type { Adapter } from "../core";

const AR = "٠١٢٣٤٥٦٧٨٩";
const NUMBER = /[0-9٠-٩]+(?:[,٬][0-9٠-٩]{3})*(?:[.٫][0-9٠-٩]+)?/;

function formatter(found: string): (k: number) => string {
  const arabic = /[٠-٩]/.test(found);
  const latin = found.replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[,٬]/g, "").replace("٫", ".");
  const places = latin.split(".")[1]?.length ?? 0;
  const grouped = /[,٬]/.test(found);
  return (k) => {
    const out = (Number(latin) * k).toLocaleString("en-US",
      { minimumFractionDigits: places, maximumFractionDigits: places,
        useGrouping: grouped });
    return arabic ? out.replace(/\d/g, (d) => AR[Number(d)]!)
      .replace(/,/g, "٬").replace(".", "٫") : out;
  };
}

function count(el: HTMLElement, frames: Set<number>): void {
  const written = el.textContent ?? "";
  const found = NUMBER.exec(written)?.[0];
  if (!found) return;
  const at = formatter(found);
  el.style.display = "inline-block";
  el.style.minInlineSize = `${el.getBoundingClientRect().width}px`;
  el.style.fontVariantNumeric = "tabular-nums";
  el.setAttribute("data-mf-up", "");
  el.setAttribute("aria-label", written);
  let from = 0;
  const tick = (now: number): void => {
    from ||= now;
    const k = Math.min(1, (now - from) / 1200);
    el.textContent = k < 1
      ? written.replace(found, at(1 - (1 - k) ** 3)) : written;
    if (k < 1) frames.add(nextFrame(tick));
    else { el.removeAttribute("data-mf-up");
      el.removeAttribute("aria-label"); }
  };
  frames.add(nextFrame(tick));
}

export const statCount: Adapter = (host, _p, env) => {
  const items = [...host.querySelectorAll<HTMLElement>("[data-count]")];
  if (env.reducedMotion || !("IntersectionObserver" in window)) return;
  const frames = new Set<number>();
  const io = new IntersectionObserver((hits) => hits.forEach((h) => {
    if (!h.isIntersecting) return;
    io.unobserve(h.target);
    count(h.target as HTMLElement, frames);
  }), { threshold: 0.6 });
  items.forEach((i) => io.observe(i));
  return { dispose: () => { io.disconnect();
    frames.forEach((f) => stopFrame(f)); } };
};
