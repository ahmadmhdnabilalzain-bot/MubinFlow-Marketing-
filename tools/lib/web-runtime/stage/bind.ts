// What scene-variables reaches outside its own mount: the shader block
// it drives (found by block id, whenever that shader has mounted) and
// the visitor's microphone (only after the visitor presses the page's
// own toggle; nothing asks for it before).
import { bindAudio } from "@src/shader-library/src/variables-bind";
import type { SceneVariables } from "@src/shader-library/src/variables";

type Patch = { patch: (s: Record<string, unknown>) => void };
type Map1 = { variable: string; setting: string };

/** Push mapped variables into the shader block `id` now and on each
 * change; waits for the shader if it mounts after this block. */
export function shaderTarget(vars: SceneVariables, id: string,
  map: Map1[]): () => void {
  const push = (): boolean => {
    const host = document.querySelector<any>(`[data-mf-block="${id}"]`);
    const shader: Patch | undefined = host?.__mfShader;
    if (!shader) return false;
    const all = vars.values();
    shader.patch(Object.fromEntries(map.map((m) =>
      [m.setting, all[m.variable]!])));
    return true;
  };
  const offs = map.map((m) => vars.onChange(m.variable, push));
  document.addEventListener("mf:shader-ready", push);
  push();
  return () => { offs.forEach((f) => f());
    document.removeEventListener("mf:shader-ready", push); };
}

/** The toggle `[data-mf-audio]`: first press asks for the microphone
 * and drives `name` from its level; the next press lets go. */
export function bindAudioToggle(host: HTMLElement, vars: SceneVariables,
  name: string, schedule: (t: (n: number) => void) => () => void,
  reduced: boolean): () => void {
  const btn = host.querySelector<HTMLElement>("[data-mf-audio]");
  if (!btn) return () => undefined;
  btn.setAttribute("aria-pressed", "false");
  let stop: (() => void) | null = null;
  let asking = false;
  let gone = false;
  const off = () => { stop?.(); stop = null;
    btn.setAttribute("aria-pressed", "false"); };
  const start = async () => {
    asking = true;
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      // the page let go while the browser was asking: nothing is kept
      const free = () => { mic.getTracks().forEach((t) => t.stop());
        void ctx.close(); };
      if (gone) { free(); return; }
      const an = ctx.createAnalyser();
      ctx.createMediaStreamSource(mic).connect(an);
      let unbind: () => void;
      try { unbind = bindAudio(vars, name, an, schedule); } catch (e) {
        free(); throw e; }
      stop = () => { unbind(); free(); };
      btn.setAttribute("aria-pressed", "true");
    } catch { btn.setAttribute("data-mf-state", "audio-denied"); }
    finally { asking = false; }
  };
  const click = () => {
    if (reduced || asking) return;
    if (stop) off(); else void start();
  };
  if (reduced) btn.setAttribute("disabled", "");
  btn.addEventListener("click", click);
  return () => { gone = true; off();
    btn.removeEventListener("click", click); };
}
