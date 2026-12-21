// Sound that waits to be asked for. Nothing is created, fetched or
// played until the reader presses the visible toggle (a browser needs
// that gesture too). Then cues play on scroll chapters, hover and
// click, and an ambient bed loops under them and ducks while a cue
// sounds. A file that will not load or decode leaves that sound
// silent; it never breaks the page. Every sound is listed in a
// manifest, and only manifest entries are ever fetched or played.
import { clientLine, shownDir }
  from "../../../../../org/client-arabic/lines";
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import {
  cleanManifest, createBank, type Bank, type BankCtx, type BufferLike,
  type Failure, type ManifestItem,
} from "./bank";
import {
  bindChapters, bindPointer, createGate, duckPlan, type Binding, type Chapter,
} from "./cues";

export * from "./bank";
export * from "./cues";

export type Form = "full" | "phone" | "still";
export type Lang = "en" | "ar";
const WORDS: Record<Lang, { on: string; off: string }> = {
  en: { on: clientLine("site-words.sound-on").en,
    off: clientLine("site-words.sound-off").en },
  ar: { on: clientLine("site-words.sound-on").ar,
    off: clientLine("site-words.sound-off").ar },
};
export const words = (lang: Lang) => WORDS[lang];

export interface AudioPlan { form: Form; files: boolean; bed: boolean;
  hover: boolean; chapters: boolean; bedLevel: number }
// Reduced motion keeps the toggle and click cues and drops what plays
// unprompted (bed, hover, scroll). A data saver keeps only sounds made
// in code. A phone has no hover and a quieter bed.
export function planAudio(env: Env): AudioPlan {
  const still = env.reducedMotion;
  const phone = tierFor(env) === "phone";
  return { form: still ? "still" : phone ? "phone" : "full",
    files: !env.saveData, bed: !still, hover: !still && !phone,
    chapters: !still, bedLevel: phone ? 0.12 : 0.22 };
}

// The parts of Web Audio used, so a test can stand in for it.
interface ParamLike { value: number; setValueAtTime(v: number, t: number):
  unknown; linearRampToValueAtTime(v: number, t: number): unknown;
  cancelScheduledValues(t: number): unknown }
interface NodeLike { connect(to: unknown): unknown; disconnect?(): void }
interface GainLike extends NodeLike { gain: ParamLike }
interface SourceLike extends NodeLike { buffer: unknown; loop: boolean;
  start(t?: number): void; stop(t?: number): void; onended: unknown }
export interface CtxLike extends BankCtx {
  currentTime: number; destination: unknown; state?: string;
  createGain(): GainLike; createBufferSource(): SourceLike;
  resume(): Promise<void>; suspend(): Promise<void>;
  close(): Promise<void>;
}

export interface Report {
  form: Form | "off"; enabled: boolean; loaded: string[];
  failed: Failure[]; bed: "off" | "none" | "playing" | "failed";
  played: number;
}
export interface Nodes { ctx: CtxLike; master: GainLike; bed: GainLike;
  cue: GainLike }
export interface AudioHandle {
  form: Form | "off"; enabled(): boolean; toggle(): Promise<boolean>;
  play(id: string): boolean; report(): Report; nodes(): Nodes | null;
  dispose(): void;
}
export interface AudioOptions {
  items: ManifestItem[]; env: Env; lang: Lang;
  bindings?: Binding[]; chapters?: Chapter[]; bed?: string;
  volume?: number; host?: HTMLElement; doc?: Document;
  fetch?: typeof fetch; createContext?: () => CtxLike; gapMs?: number;
}

// Sits above the motion pause control (pause.ts: 16px up, 44px high)
// with the 8px gap, so neither covers the other on a page with both.
const STYLE = "position:fixed;inset-block-end:4.25rem;inset-inline-end:1rem;" +
  "min-inline-size:44px;min-block-size:44px;padding:0 14px;" +
  "z-index:2147482000;border-radius:999px;border:2px solid currentColor;" +
  "background:Canvas;color:CanvasText;font:inherit;cursor:pointer";
const MAX_VOICES = 8;
const DUCK = { low: 0.2, attackS: 0.08, releaseS: 0.5 };
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

const off = (): AudioHandle => ({ form: "off", enabled: () => false,
  toggle: async () => false, play: () => false, nodes: () => null,
  report: () => ({ form: "off", enabled: false, loaded: [], failed: [],
    bed: "off", played: 0 }), dispose() {} });

/** What the mount holds while it lives. */
interface Live {
  ctx: CtxLike | null; g: Nodes | null; bank: Bank | null;
  bedSrc: SourceLike | null; on: boolean; played: number;
  voices: number; epoch: number; bedState: Report["bed"];
}
/** What the mount is given and works out once. */
interface Setup {
  o: AudioOptions; doc: Document; plan: AudioPlan;
  items: ManifestItem[]; vol: number; gate: ReturnType<typeof createGate>;
  roles: Map<string, ManifestItem["role"]>; bedId: string | undefined;
  make: () => CtxLike;
}

function makeButton(s: Setup, st: Live) {
  const { o, doc } = s;
  const btn = doc.createElement("button");
  btn.type = "button"; btn.className = "mf-audio"; btn.style.cssText = STYLE;
  btn.dir = shownDir(o.lang, "site-words.sound-on");
  const sync = (): void => {
    btn.setAttribute("aria-pressed", String(st.on));
    btn.textContent = st.on ? words(o.lang).on : words(o.lang).off;
  };
  return { btn, sync };
}

function makeDuck(s: Setup, st: Live): (cueS: number) => void {
  return (cueS) => {
    if (!st.ctx || !st.g || !st.bedSrc) return;
    const p = st.g.bed.gain, now = st.ctx.currentTime;
    const [a, b, c, d] = duckPlan(now, p.value, cueS, { ...DUCK,
      low: s.plan.bedLevel * DUCK.low, rest: s.plan.bedLevel });
    p.cancelScheduledValues(now);
    p.setValueAtTime(a!.value, a!.at);
    for (const x of [b!, c!, d!]) p.linearRampToValueAtTime(x.value, x.at);
  };
}

function makePlay(s: Setup, st: Live): (id: string) => boolean {
  const duck = makeDuck(s, st);
  return (id) => {
    const { ctx, g, bank } = st;
    if (!st.on || !ctx || !g || !bank || s.roles.get(id) !== "cue") {
      return false;
    }
    const buf = bank.get(id) as (BufferLike & { duration: number }) | null;
    if (!buf || st.voices >= MAX_VOICES
      || !s.gate(id, ctx.currentTime * 1000)) return false;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(g.cue); st.voices++;
    src.onended = () => { st.voices--; };
    src.start(); st.played++; duck(buf.duration);
    return true;
  };
}

function startBed(s: Setup, st: Live): void {
  const { ctx, g, bank } = st;
  const buf = s.bedId ? bank?.get(s.bedId) : null;
  if (!s.plan.bed || !buf || !ctx || !g) {
    st.bedState = s.plan.bed && s.bedId ? "failed" : "none"; return;
  }
  const src = ctx.createBufferSource();
  st.bedSrc = src;
  src.buffer = buf; src.loop = true; src.connect(g.bed);
  g.bed.gain.setValueAtTime(s.plan.bedLevel, ctx.currentTime);
  src.start(); st.bedState = "playing";
}

function makeNodes(ctx: CtxLike, vol: number): Nodes {
  const master = ctx.createGain(), bed = ctx.createGain();
  const cue = ctx.createGain();
  master.gain.value = vol; bed.gain.value = 0; cue.gain.value = 1;
  bed.connect(master); cue.connect(master); master.connect(ctx.destination);
  return { ctx, master, bed, cue };
}

async function openAudio(s: Setup, st: Live): Promise<void> {
  const mine = ++st.epoch;
  const ctx = st.ctx ??= s.make();
  st.g ??= makeNodes(ctx, s.vol);
  await ctx.resume();
  if (!st.bank) {
    st.bank = createBank(ctx, s.items, {
      fetch: s.o.fetch ?? fetch.bind(globalThis), files: s.plan.files });
    await st.bank.load();
  }
  if (st.on && mine === st.epoch && !st.bedSrc) startBed(s, st);
}

function makeToggle(s: Setup, st: Live, sync: () => void) {
  return async (): Promise<boolean> => {
    st.on = !st.on; sync();
    if (st.on) await openAudio(s, st);
    else {
      st.epoch++; st.bedSrc?.stop(); st.bedSrc = null;
      st.bedState = "off"; void st.ctx?.suspend();
    }
    return st.on;
  };
}

function setupOf(o: AudioOptions, doc: Document, win: Window,
  items: ManifestItem[]): Setup {
  return { o, doc, items, plan: planAudio(o.env),
    vol: clamp(o.volume ?? 0.6, 0, 1), gate: createGate(o.gapMs ?? 120),
    roles: new Map(items.map((i) => [i.id, i.role])),
    bedId: o.bed ?? items.find((i) => i.role === "bed")?.id,
    make: o.createContext ?? (() => new (win as unknown as {
      AudioContext: new () => CtxLike }).AudioContext()) };
}

export function mountAudio(o: AudioOptions): AudioHandle {
  const doc = o.doc ?? document, win = doc.defaultView;
  const items = cleanManifest(o.items);
  const hasAudio = !!o.createContext || (!!win && typeof (win as unknown as {
    AudioContext?: unknown }).AudioContext === "function");
  if (!win || !hasAudio || !items.length) return off();
  const s = setupOf(o, doc, win, items);
  const st: Live = { ctx: null, g: null, bank: null, bedSrc: null,
    on: false, played: 0, voices: 0, epoch: 0, bedState: "off" };
  const { btn, sync } = makeButton(s, st);
  const play = makePlay(s, st), toggle = makeToggle(s, st, sync);
  const hide = (): void => { if (doc.hidden) void st.ctx?.suspend();
    else if (st.on) void st.ctx?.resume(); };
  const undo = [bindPointer(doc, o.bindings ?? [], play, s.plan.hover)];
  if (s.plan.chapters && o.chapters?.length) undo.push(bindChapters(win,
    o.chapters, o.bindings ?? [], play));
  btn.addEventListener("click", () => { void toggle(); });
  doc.addEventListener("visibilitychange", hide);
  sync();
  (o.host ?? doc.body).append(btn);
  return handleOf(s, st, play, toggle, () => {
    undo.forEach((f) => f()); btn.remove();
    doc.removeEventListener("visibilitychange", hide);
  });
}

function handleOf(s: Setup, st: Live, play: (id: string) => boolean,
  toggle: () => Promise<boolean>, unbind: () => void): AudioHandle {
  return {
    form: s.plan.form, enabled: () => st.on, toggle, play,
    nodes: () => st.g,
    report: () => ({ form: s.plan.form, enabled: st.on,
      loaded: st.bank?.loaded() ?? [], failed: st.bank?.failed() ?? [],
      bed: st.bedState, played: st.played }),
    dispose() {
      unbind(); st.epoch++; st.bedSrc?.stop(); void st.ctx?.close();
      st.ctx = null; st.g = null; st.bank = null; st.bedSrc = null;
      st.on = false;
    },
  };
}
