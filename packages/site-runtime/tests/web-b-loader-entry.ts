// Page script for the web-b loader browser test. The query string
// picks the run: lang, cap in ms, reduced (env flag) and mount=0 for a
// page with no loader (the LCP baseline). The result lands on
// window.__res; the largest paint on window.__lcp.
import { detectEnv } from "../src/capabilities";
import { mountLoader, type LoaderResult } from "../src/web-b/loader";

const q = new URLSearchParams(location.search);
const MANIFEST = [
  { url: "/m/a.bin", bytes: 600000 },
  { url: "/m/b.bin", bytes: 900000 },
  { url: "/m/c.bin", bytes: 900000 },
];
const w = window as unknown as Record<string, unknown>;
const seen: Record<string, unknown> = {};
new PerformanceObserver((l) => {
  for (const e of l.getEntries() as (PerformanceEntry & {
    element?: Element })[]) {
    seen["time"] = Math.round(e.startTime);
    seen["el"] = e.element?.id || e.element?.tagName;
  }
}).observe({ type: "largest-contentful-paint", buffered: true });
w["__lcp"] = seen;

// when the script ran and what it cost, told when the paint test fails
const at = performance.now();
if (q.get("mount") !== "0") {
  const env = detectEnv();
  const probed = performance.now();
  const cap = q.get("cap");
  const h = mountLoader({
    manifest: MANIFEST, lang: q.get("lang") === "ar" ? "ar" : "en", env,
    ...(cap ? { capMs: Number(cap) } : {}),
    storage: q.get("seen") === "1" ? { getItem: () => "1",
      setItem: () => undefined } : null,
  });
  w["__spent"] = { at: Math.round(at), probe: Math.round(probed - at),
    mount: Math.round(performance.now() - probed) };
  w["__form"] = h.form;
  void h.done.then((r: LoaderResult) => { w["__res"] = r; });
} else {
  w["__spent"] = { at: Math.round(at) };
  w["__form"] = "none";
}
w["__ready"] = true;
