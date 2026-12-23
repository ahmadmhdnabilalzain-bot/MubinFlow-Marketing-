// Page script for the web-b audio browser test. Before the sound layer
// is mounted it wraps the Web Audio classes so the test can read back
// what was built: contexts made, every connect call, every source
// start, and the bed level sampled every 20 ms. The query picks the
// run: lang, mode=broken (files that will not decode).
import { detectEnv } from "../src/capabilities";
import { mountAudio, type ManifestItem } from "../src/web-b/audio";

const q = new URLSearchParams(location.search);
const w = window as unknown as Record<string, unknown>;
const kind = (n: unknown): string => (n as object).constructor.name;
const edges: string[] = [], starts: Record<string, unknown>[] = [];
let contexts = 0;

const proto = AudioNode.prototype as unknown as {
  connect: (this: AudioNode, ...a: unknown[]) => unknown };
const connect = proto.connect;
proto.connect = function (this: AudioNode, ...a: unknown[]) {
  edges.push(`${kind(this)} > ${kind(a[0])}`);
  return connect.apply(this, a);
};
const sp = AudioBufferSourceNode.prototype;
const start = sp.start;
sp.start = function (this: AudioBufferSourceNode, ...a: [number?]) {
  starts.push({ loop: this.loop, seconds: this.buffer?.duration ?? 0,
    at: this.context.currentTime });
  return start.apply(this, a);
};
const Real = window.AudioContext;
w["AudioContext"] = class extends Real {
  constructor() { super(); contexts++; }
};

const BROKEN = q.get("mode") === "broken";
const ITEMS: ManifestItem[] = [
  { id: "chapter", role: "cue", tone: { freq: 523, ms: 260, wave: "triangle",
    gain: 0.2, slideTo: 784 } },
  { id: "hover", role: "cue", tone: { freq: 880, ms: 70, wave: "sine",
    gain: 0.15 } },
  { id: "click", role: "cue", tone: { freq: 330, ms: 160, wave: "square",
    gain: 0.1, slideTo: 247 } },
  { id: "bed", role: "bed", pad: { freqs: [110, 165, 220], seconds: 4,
    gain: 0.5 } },
  { id: "file", role: "cue", url: BROKEN ? "/s/broken.wav" : "/s/made.wav",
    bytes: 4044 },
];
const h = mountAudio({
  items: ITEMS, env: detectEnv(), lang: q.get("lang") === "ar" ? "ar" : "en",
  chapters: [{ id: "intro", from: 0, to: 0.34 },
    { id: "proof", from: 0.34, to: 0.67 }, { id: "close", from: 0.67, to: 1 }],
  bindings: [
    { cue: "hover", on: "hover", selector: ".card" },
    { cue: "click", on: "click", selector: "button.buy" },
    { cue: "chapter", on: "enter", chapter: "proof" },
    { cue: "file", on: "enter", chapter: "close" },
  ],
});
const gain: [number, number][] = [];
setInterval(() => {
  const g = h.nodes();
  if (g) gain.push([Math.round(performance.now()), g.bed.gain.value]);
}, 20);
w["__h"] = h; w["__edges"] = edges; w["__starts"] = starts;
w["__gain"] = gain; w["__contexts"] = () => contexts;
w["__ready"] = true;
