// An intro wait that tells the truth. Progress is the real byte share
// of a manifest of files, the wait ends after at most six seconds
// whatever has arrived, a skip button ends it at once, and a visit
// already seen in this session shows nothing. The page is in the HTML
// from the first byte; this strip never hides it.
import {
  nextFrame,
} from "../../../../../tools/lib/governor.mjs";
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import {
  CAP_MS, cleanManifest, runLoader, type LoaderResult, type ManifestItem,
  type Run, type Sample, type Timer,
} from "./progress";
import { mountShell, type Form, type Lang, type Shell } from "./shell";

export * from "./progress";
export * from "./shell";

export interface LoaderPlan {
  form: Form; capMs: number; items: ManifestItem[];
}

// Nothing to show means no plan: a repeat visit, a data saver (the
// manifest is the heavy part) or a manifest with nothing in it.
export function planLoader(env: Env, items: ManifestItem[],
  seen = false): LoaderPlan | null {
  const list = items.length ? cleanManifest(items) : [];
  if (seen || env.saveData || !list.length) return null;
  const form: Form = env.reducedMotion ? "still" :
    tierFor(env) === "phone" ? "phone" : "full";
  return { form, capMs: CAP_MS, items: list };
}

export interface LoaderOptions {
  manifest: ManifestItem[]; lang: Lang; env: Env;
  host?: HTMLElement; arabicDigits?: boolean; capMs?: number;
  fetch?: typeof fetch; timer?: Timer; now?: () => number;
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
  onSample?: (s: Sample) => void;
}
export interface LoaderHandle {
  form: Form | "off"; done: Promise<LoaderResult>;
  skip(): void; dispose(): void;
}

const SEEN = "mf-loader-seen";
const clock: Timer = {
  set: (fn, ms) => setTimeout(fn, ms), clear: (id) =>
    clearTimeout(id as ReturnType<typeof setTimeout>),
};
const safe = <T>(f: () => T): T | null => { try { return f(); } catch {
  return null; } };
// The fetch waits for the first paint, so the page's own first
// picture is never made to share the line with the manifest.
const afterPaint = (): Promise<void> => new Promise((r) =>
  nextFrame(() => nextFrame(() => r())));

export function mountLoader(o: LoaderOptions): LoaderHandle {
  const store = o.storage === undefined ?
    safe(() => window.sessionStorage) : o.storage;
  const seen = safe(() => store?.getItem(SEEN) === "1") ?? false;
  const plan = planLoader(o.env, o.manifest, seen);
  if (!plan) {
    const r: LoaderResult = { reason: "skipped", share: 1, loaded: 0,
      total: 0, elapsedMs: 0, failed: [], samples: [] };
    return { form: "off", done: Promise.resolve(r), skip() {}, dispose() {} };
  }
  const host = o.host ?? document.body;
  let run: Run | null = null, shell: Shell | null = null;
  shell = mountShell(host, { form: plan.form, lang: o.lang,
    arabicDigits: o.arabicDigits, onSkip: () => run?.skip() });
  run = runLoader(plan.items, {
    fetch: (o.fetch ?? fetch.bind(globalThis)) as never,
    timer: o.timer ?? clock, now: o.now ?? (() => performance.now()),
    capMs: Math.min(o.capMs ?? plan.capMs, CAP_MS), ready: afterPaint(),
    onSample: (s) => { shell?.update(s.share); o.onSample?.(s); },
  });
  const done = run.done.then((r) => {
    shell?.close(r.reason === "complete" ? 1 : r.share);
    safe(() => store?.setItem(SEEN, "1"));
    host.ownerDocument.documentElement.dataset["loader"] = r.reason;
    return r;
  });
  return { form: plan.form, done, skip: () => run?.skip(),
    dispose: () => { run?.skip(); shell?.el.remove(); } };
}
