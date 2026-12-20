// Sound that waits to be asked for. Nothing is created, fetched or
// played until the reader presses the visible toggle (a browser needs
// that gesture too). Then cues play on scroll chapters, hover and
// click, and an ambient bed loops under them and ducks while a cue
// sounds. A file that will not load or decode leaves that sound
// silent; it never breaks the page. Every sound is listed in a
// manifest, and only manifest entries are ever fetched or played.
import { clientLine } from "../../../../../org/client-arabic/lines";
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

const STYLE = "position:fixed;inset-block-end:1rem;inset-inline-end:1rem;" +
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

export function mountAudio(o: AudioOptions): AudioHandle {
  const doc = o.doc ?? document, win = doc.defaultView;
  const make = o.createContext ?? (() => new (win as unknown as {
    AudioContext: new () => CtxLike }).AudioContext());
  const items = cleanManifest(o.items);
  const hasAudio = !!o.createContext || (!!win && typeof (win as unknown as {
    AudioContext?: unknown }).AudioContext === "function");
  if (!win || !hasAudio || !items.length) return off();
  const plan = planAudio(o.env);
  const vol = clamp(o.volume ?? 0.6, 0, 1);
  const gate = createGate(o.gapMs ?? 120);
  const roles = new Map(items.map((i) => [i.id, i.role]));
  const bedId = o.bed ?? items.find((i) => i.role === "bed")?.id;
  let ctx: CtxLike | null = null, g: Nodes | null = null, bank: Bank | null =
    null, bedSrc: SourceLike | null = null;
  let on = false, played = 0, voices = 0, epoch = 0;
  let bedState: Report["bed"] = "off";

  const btn = doc.createElement("button");
  btn.type = "button"; btn.className = "mf-audio"; btn.style.cssText = STYLE;
  btn.dir = o.lang === "ar" ? "rtl" : "ltr";
  const sync = (): void => {
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? words(o.lang).on : words(o.lang).off;
  };

  const duck = (cueS: number): void => {
    if (!ctx || !g || !bedSrc) return;
    const p = g.bed.gain, now = ctx.currentTime;
    const [a, b, c, d] = duckPlan(now, p.value, cueS, { ...DUCK,
      low: plan.bedLevel * DUCK.low, rest: plan.bedLevel });
    p.cancelScheduledValues(now);
    p.setValueAtTime(a!.value, a!.at);
    for (const s of [b!, c!, d!]) p.linearRampToValueAtTime(s.value, s.at);
  };
  const play = (id: string): boolean => {
    if (!on || !ctx || !g || !bank || roles.get(id) !== "cue") return false;
    const buf = bank.get(id) as (BufferLike & { duration: number }) | null;
    if (!buf || voices >= MAX_VOICES || !gate(id, ctx.currentTime * 1000))
      return false;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(g.cue); voices++;
    src.onended = () => { voices--; };
    src.start(); played++; duck(buf.duration);
    return true;
  };
  const startBed = (): void => {
    const buf = bedId ? bank?.get(bedId) : null;
    if (!plan.bed || !buf || !ctx || !g) {
      bedState = plan.bed && bedId ? "failed" : "none"; return;
    }
    bedSrc = ctx.createBufferSource();
    bedSrc.buffer = buf; bedSrc.loop = true; bedSrc.connect(g.bed);
    g.bed.gain.setValueAtTime(plan.bedLevel, ctx.currentTime);
    bedSrc.start(); bedState = "playing";
  };
  const open = async (): Promise<void> => {
    const mine = ++epoch;
    ctx ??= make();
    if (!g) {
      const master = ctx.createGain(), bed = ctx.createGain();
      const cue = ctx.createGain();
      master.gain.value = vol; bed.gain.value = 0; cue.gain.value = 1;
      bed.connect(master); cue.connect(master); master.connect(ctx.destination);
      g = { ctx, master, bed, cue };
    }
    await ctx.resume();
    if (!bank) {
      bank = createBank(ctx, items, { fetch: o.fetch ?? fetch.bind(globalThis),
        files: plan.files });
      await bank.load();
    }
    if (on && mine === epoch && !bedSrc) startBed();
  };
  const toggle = async (): Promise<boolean> => {
    on = !on; sync();
    if (on) await open();
    else { epoch++; bedSrc?.stop(); bedSrc = null; bedState = "off";
      void ctx?.suspend(); }
    return on;
  };
  const hide = (): void => { if (doc.hidden) void ctx?.suspend();
    else if (on) void ctx?.resume(); };

  const bindings = o.bindings ?? [];
  const undo = [bindPointer(doc, bindings, play, plan.hover)];
  if (plan.chapters && o.chapters?.length) undo.push(bindChapters(win,
    o.chapters, bindings, play));
  btn.addEventListener("click", () => { void toggle(); });
  doc.addEventListener("visibilitychange", hide);
  sync();
  (o.host ?? doc.body).append(btn);
  return {
    form: plan.form, enabled: () => on, toggle, play, nodes: () => g,
    report: () => ({ form: plan.form, enabled: on,
      loaded: bank?.loaded() ?? [], failed: bank?.failed() ?? [],
      bed: bedState, played }),
    dispose() {
      undo.forEach((f) => f()); btn.remove();
      doc.removeEventListener("visibilitychange", hide);
      epoch++; bedSrc?.stop(); void ctx?.close();
      ctx = null; g = null; bank = null; bedSrc = null; on = false;
    },
  };
}
