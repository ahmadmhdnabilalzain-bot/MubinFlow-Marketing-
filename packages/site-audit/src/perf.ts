// The browser numbers turned into findings. Thresholds are the ones
// the web's own vitals use: LCP 2.5 s and 4 s, CLS 0.1 and 0.25,
// INP 200 ms and 500 ms. Frame rate here is software-rendered, so it
// is a comparison, never a verdict.
import { Bag } from "./rules";
import type { Measured } from "./types";

export function perfChecks(bag: Bag, ms: Measured[]): void {
  for (const m of ms) {
    const n = m.numbers;
    const url = m.page;
    const phone = m.kind === "phone-throttled";
    const tag = `${m.kind} ${m.locale}`;
    if (phone && n.lcpMs !== null && n.lcpMs > 2500) bag.add("lcp-slow", {
      url, value: `LCP ${n.lcpMs} ms (${tag})` },
    n.lcpMs > 4000 ? "high" : undefined);
    if (n.cls > 0.1) bag.add("cls-high", { url,
      value: `CLS ${n.cls} (${tag})` }, n.cls > 0.25 ? "high" : undefined);
    const inp = n.inpWorstMs ?? 0;
    if (inp > 200) bag.add("inp-slow", { url,
      value: `INP ${inp} ms (${tag})` }, inp > 500 ? "high" : undefined);
    const mb = n.totalBytes / 1048576;
    if (mb > 3) bag.add("page-heavy", { url,
      value: `${mb.toFixed(1)} MB, ${n.requests} requests (${tag})` },
    mb > 6 ? "high" : undefined);
    if (!phone && n.frames > 20 && n.fpsMean < 30) bag.add("fps-low", {
      url, value: `${n.fpsMean} fps mean, ${n.fpsMin} min` });
    if (phone && m.overflowX) bag.add("phone-overflow", { url,
      element: "document", value: "wider than the 390 px screen" });
    for (const e of n.consoleErrors.slice(0, 2)) bag.add("console-errors",
      { url, value: e });
  }
}
