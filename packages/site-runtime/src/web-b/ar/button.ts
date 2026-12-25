// The pure part of the AR block: which AR paths a device has, the
// attributes a <model-viewer> gets, the words in English and Arabic,
// and the two native links used when the viewer is not loaded. Nothing
// here touches the page, so every decision can be tested on its own.
import { clientLine } from "../../../../../org/client-arabic/lines";
import { claimsAr } from "./claims";
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";

export type Lang = "en" | "ar";
export type Form = "full" | "phone" | "still";
export type ArMode = "webxr" | "scene-viewer" | "quick-look";

// What the device says it can do. `quickLook` is the browser's own
// answer to a.relList.supports("ar"), never a guess from the name.
export interface ArEnv {
  ios: boolean; android: boolean; quickLook: boolean; webxr: boolean;
}
export interface ArPlan { modes: ArMode[]; button: boolean; reason: string }

// iPhone and iPad: Quick Look only, and only where Safari says so.
// Android: Scene Viewer, with WebXR first where the browser has it.
// Anything else with a WebXR AR session (a headset) gets that alone.
export function planAr(e: ArEnv): ArPlan {
  const none = (reason: string): ArPlan => ({ modes: [], button: false,
    reason });
  if (e.ios) return e.quickLook ? { modes: ["quick-look"], button: true,
    reason: "Quick Look is supported" } : none("Quick Look is missing");
  if (e.android) return { modes: e.webxr ? ["webxr", "scene-viewer"] :
    ["scene-viewer"], button: true, reason: "Android Scene Viewer" };
  if (e.webxr) return { modes: ["webxr"], button: true,
    reason: "a WebXR AR session is supported" };
  return none("no AR path on this device");
}

export async function detectArEnv(win: Window = window): Promise<ArEnv> {
  const nav = win.navigator;
  const ua = nav.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) ||
    (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  let quickLook = false, webxr = false;
  try {
    const a = win.document.createElement("a");
    quickLook = a.relList?.supports?.("ar") === true;
  } catch { quickLook = false; }
  try {
    const xr = (nav as Navigator & { xr?: { isSessionSupported(m: string):
      Promise<boolean> } }).xr;
    webxr = xr ? await xr.isSessionSupported("immersive-ar") : false;
  } catch { webxr = false; }
  return { ios, android: /Android/.test(ua), quickLook, webxr };
}

// Still when the person asked for less motion, the browser has no
// WebGL or data is being saved; a phone gets a lighter viewer.
export function formFor(env: Env): Form {
  if (env.reducedMotion || !env.webgl || env.saveData) return "still";
  return tierFor(env) === "phone" ? "phone" : "full";
}

export interface Words {
  button: string; hint: string; loading: string; failed: string;
}
const KEYS = ["button", "hint", "loading", "failed"] as const;
const read = (l: Lang): Words => Object.fromEntries(KEYS.map((k) =>
  [k, clientLine(`site-words.ar-${k}`)[l]])) as unknown as Words;
const WORDS: Record<Lang, Words> = { en: read("en"), ar: read("ar") };
export const words = (lang: Lang): Words => WORDS[lang];

export interface ViewerSpec {
  src: string; poster: string; alt: string; form: Form; plan: ArPlan;
  iosSrc?: string | undefined; scale?: "auto" | "fixed";
  placement?: "floor" | "wall";
}

// The attributes of the element. Where no AR path exists the `ar`
// attributes are left out, so the viewer cannot offer AR by itself.
export function viewerAttrs(s: ViewerSpec): Record<string, string> {
  const a: Record<string, string> = { src: s.src, poster: s.poster,
    alt: s.alt, loading: "lazy", reveal: "auto", "camera-controls": "",
    "shadow-intensity": "1" };
  if (s.form === "phone") a["interaction-prompt"] = "none";
  else a["auto-rotate"] = "";
  if (!s.plan.modes.length) return a;
  a["ar"] = ""; a["ar-modes"] = s.plan.modes.join(" ");
  a["ar-scale"] = s.scale ?? "fixed";
  a["ar-placement"] = s.placement ?? "floor";
  if (s.iosSrc) a["ios-src"] = s.iosSrc;
  return a;
}

// Google's documented intent link for Scene Viewer. The file must be an
// absolute address; the page itself is the fallback when no app opens.
export function sceneViewerUrl(file: string, title: string,
  fallback: string, base = "https://example.invalid/"): string {
  const abs = new URL(file, base).href;
  const q = `file=${encodeURIComponent(abs)}&mode=ar_preferred` +
    `&title=${encodeURIComponent(title)}`;
  return `intent://arvr.google.com/scene-viewer/1.0?${q}#Intent;` +
    "scheme=https;package=com.google.android.googlequicksearchbox;" +
    "action=android.intent.action.VIEW;" +
    `S.browser_fallback_url=${encodeURIComponent(fallback)};end;`;
}

export const arCss = (): string => `
.mf-ar{position:relative;display:block;box-sizing:border-box;
max-width:100%}
.mf-ar__still,.mf-ar__floor{display:block;width:100%;min-height:240px}
.mf-ar__still img,.mf-ar__floor{object-fit:contain}
.mf-ar__still img{display:block;width:100%;height:100%}
.mf-ar model-viewer{position:absolute;inset:0;width:100%;height:100%}
.mf-ar__btn{position:absolute;inset-block-end:12px;inset-inline-end:12px;
z-index:2;padding:10px 16px;border:0;border-radius:6px;cursor:pointer;
background:var(--mf-ar-bg,#10141c);color:var(--mf-ar-fg,#f3f1ec);
font:600 14px/1.2 system-ui,sans-serif;text-decoration:none}
.mf-ar__btn[hidden]{display:none}
.mf-ar__btn:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.mf-ar__note{margin:8px 0 0;font:500 13px/1.3 system-ui,sans-serif}
.mf-ar model-viewer~.mf-ar__note{position:absolute;z-index:1;margin:0;
inset-block-start:8px;inset-inline-start:12px;padding:4px 8px;
background:var(--mf-ar-bg,#10141c);color:var(--mf-ar-fg,#f3f1ec)}
.mf-ar__note:empty{display:none}`;

export { claimsAr };
