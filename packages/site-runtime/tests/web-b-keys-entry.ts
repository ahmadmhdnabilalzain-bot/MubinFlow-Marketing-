// Page script for the web-b keys browser test. The query picks the
// run: force=native|motion and bad=1 (a group that breaks a rule).
// Results: window.__keys = { keys, ids, differ }.
import { detectEnv } from "../src/capabilities";
import { mountKeys, type KeysSpec } from "../src/web-b/keys";

const q = new URLSearchParams(location.search);
const force = q.get("force") as "native" | "motion" | null;
const bad = q.get("bad") === "1";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;

// One section, five elements, four named anchors shared by all five.
const ANCHORS = { in: 0, show: 0.25, hold: 0.6, out: 0.9 };
const T = (y: number, s: number) => `translateY(${y}px) scale(${s})`;
export const IDS = ["head", "card", "note", "bar", "badge"];
const spec: KeysSpec = { anchors: ANCHORS, tracks: [
  { target: "#head", stops: [
    { at: "in", look: { opacity: 0, transform: T(60, 1) } },
    { at: "show", look: { opacity: 1, transform: T(0, 1) } },
    { at: "hold", look: { opacity: 1, transform: T(0, 1) } },
    { at: "out", look: { opacity: 0, transform: T(-60, 1) } }] },
  { target: "#card", stops: [
    { at: "in", look: { opacity: 0, transform: T(80, 0.8) } },
    { at: "show", look: { opacity: 1, transform: T(0, 1) } },
    { at: "out", look: { opacity: 0.3, transform: T(-40, 1.1) } }] },
  { target: "#note", stops: [
    { at: "show", look: { opacity: 0, transform: T(30, 1) } },
    { at: "hold", look: { opacity: 1, transform: T(0, 1) } },
    { at: "out", look: { opacity: 1, transform: T(0, 1) } }] },
  { target: "#bar", stops: [
    { at: "in", look: { opacity: 1, transform: "scaleX(0)" } },
    { at: "hold", look: { opacity: 1, transform: "scaleX(0.6)" } },
    { at: "out", look: { opacity: 1, transform: "scaleX(1)" } }] },
  { target: "#badge", stops: [
    { at: "in", look: { opacity: 0, transform: T(0, 0.5) } },
    { at: "hold", look: { opacity: 0, transform: T(0, 0.5) } },
    { at: "out", look: { opacity: 1, transform: T(0, 1) } }] },
] };
if (bad) spec.tracks[2]!.stops.pop();

const keys = mountKeys($("#sec"), detectEnv(), spec,
  { range: "contain", ...(force ? { force } : {}) });

async function differ(a: string, b: string): Promise<number> {
  const px = async (s: string) => {
    const blob = await (await fetch(`data:image/png;base64,${s}`)).blob();
    const bmp = await createImageBitmap(blob);
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext("2d")!;
    g.drawImage(bmp, 0, 0);
    return g.getImageData(0, 0, bmp.width, bmp.height).data;
  };
  const [x, y] = [await px(a), await px(b)];
  let n = 0;
  for (let i = 0; i < x.length; i += 4) {
    if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2]) n++;
  }
  return n;
}
(window as never as Record<string, unknown>)["__keys"] =
  { keys, ids: IDS, differ };
