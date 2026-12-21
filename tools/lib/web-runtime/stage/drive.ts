// scene-events and scene-variables: the page's own parameters. A
// parameter is a CSS custom property on the mount (`--mf-<name>`), so
// the client's own CSS, written by the model as plain style, reads
// it: opacity:var(--mf-amount, 1). No script of the model runs.
import { mountEvents } from "@src/scene-events/src/dom";
import { createSceneVariables } from "@src/shader-library/src/variables";
import type { Adapter } from "../core";

const put = (host: HTMLElement, name: string, v: unknown) =>
  host.style.setProperty(`--mf-${name}`, String(Number(v)));

/** The package takes ranges; the catalogue's spec names one. */
const specOf = (s: any) => ({ kind: s.kind, duration: s.duration,
  params: [{ param: s.param, from: s.from, to: s.to }] });

export const sceneEvents: Adapter = (host, p, env) => {
  const target = { setParam: (n: string, v: number) => put(host, n, v) };
  const m = mountEvents(host, target, p.specs.map(specOf),
    { env: { reducedMotion: env.reducedMotion } });
  return { dispose: () => m.dispose() };
};

const defOf = (v: any) => v.kind === "boolean"
  ? { name: v.name, kind: "boolean" as const, default: v.default !== 0 }
  : { name: v.name, kind: "number" as const, min: v.min, max: v.max,
    default: v.default };

/** Inputs in the mount name a variable: data-mf-set="glow". */
function bind(host: HTMLElement, vars: any): () => void {
  const off: (() => void)[] = [];
  for (const el of host.querySelectorAll<HTMLInputElement>(
    "input[data-mf-set]")) {
    const name = el.getAttribute("data-mf-set")!;
    const fn = () => { try { vars.set(name, el.type === "checkbox"
      ? el.checked : Number(el.value)); } catch { /* not a variable */ } };
    el.addEventListener("input", fn);
    off.push(() => el.removeEventListener("input", fn));
  }
  return () => off.forEach((f) => f());
}

export const sceneVariables: Adapter = (host, p) => {
  const vars = createSceneVariables(p.variables.map(defOf));
  const show = (n: string, v: unknown) => put(host, `v-${n}`,
    typeof v === "boolean" ? (v ? 1 : 0) : v);
  Object.entries(vars.values()).forEach(([n, v]) => show(n, v));
  const off = vars.onChange("*", (c) => {
    show(c.name, c.value);
    host.dispatchEvent(new CustomEvent("mf:vars", { bubbles: true,
      detail: vars.values() }));
  });
  const unbind = bind(host, vars);
  return { dispose() { off(); unbind(); } };
};
