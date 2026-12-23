// scene-events and scene-variables: the page's own parameters. A
// parameter is a CSS custom property on the mount (`--mf-<name>`), so
// the client's own CSS, written by the model as plain style, reads
// it: opacity:var(--mf-amount, 1). No script of the model runs.
import {
  nextFrame, stopFrame,
} from "../../governor.mjs";
import { mountEvents } from "@src/scene-events/src/dom";
import { specFromBlock } from "@src/scene-events/src/block-spec";
import { createSceneVariables } from "@src/shader-library/src/variables";
import { bindClock } from "@src/shader-library/src/variables-bind";
import { defsFromBlock, variantsFromBlock }
  from "@src/shader-library/src/variables-block";
import type { Adapter } from "../core";
import { shaderTarget, bindAudioToggle } from "./bind";

const put = (host: HTMLElement, name: string, v: unknown) =>
  host.style.setProperty(`--mf-${name}`,
    typeof v === "string" ? v : String(Number(v)));

export const sceneEvents: Adapter = (host, p, env) => {
  const specs = p.specs.map((s: any) => ({ s, spec: specFromBlock(s) }));
  const scrub = new Map<string, any>(specs.filter((x: any) =>
    x.s.kind === "scrub").map((x: any) => [x.s.param, x.s]));
  const target = { setParam: (n: string, v: number) => {
    const r = scrub.get(n);
    put(host, n, r ? r.from + (r.to - r.from) * v : v);
  } };
  const m = mountEvents(host, target, specs.map((x: any) => x.spec),
    { env: { reducedMotion: env.reducedMotion } });
  return { dispose: () => m.dispose() };
};

/** Inputs and buttons in the mount name a variable or a variant. */
function bind(host: HTMLElement, vars: any): () => void {
  const off: (() => void)[] = [];
  const on = (el: Element, type: string, fn: () => void) => {
    el.addEventListener(type, fn);
    off.push(() => el.removeEventListener(type, fn));
  };
  for (const el of host.querySelectorAll<HTMLInputElement>(
    "input[data-mf-set]")) {
    const name = el.getAttribute("data-mf-set")!;
    on(el, "input", () => { try { vars.set(name, el.type === "checkbox"
      ? el.checked : el.type === "color" ? el.value : Number(el.value));
    } catch { /* not a variable */ } });
  }
  for (const el of host.querySelectorAll("[data-mf-variant]"))
    on(el, "click", () => { try { vars.setVariant(
      el.getAttribute("data-mf-variant")!); } catch { /* unknown */ } });
  return () => off.forEach((f) => f());
}

const raf = (tick: (now: number) => void) => {
  let id = 0;
  const loop = (now: number) => {
    tick(now); id = nextFrame(loop);
  };
  id = nextFrame(loop);
  return () => stopFrame(id);
};

export const sceneVariables: Adapter = (host, p, env) => {
  const vars = createSceneVariables(defsFromBlock(p.variables),
    variantsFromBlock(p.variables, p.variants ?? []));
  const show = (n: string, v: unknown) => put(host, `v-${n}`,
    typeof v === "boolean" ? (v ? 1 : 0) : v);
  Object.entries(vars.values()).forEach(([n, v]) => show(n, v));
  if (p.variant) vars.setVariant(p.variant);
  const offs: (() => void)[] = [vars.onChange("*", (c) => {
    show(c.name, c.value);
    host.dispatchEvent(new CustomEvent("mf:vars", { bubbles: true,
      detail: vars.values() }));
  }), bind(host, vars)];
  if (p.drives) offs.push(shaderTarget(vars, p.drives, p.map ?? []));
  const def = vars.manifest().variables.find(
    (v) => v.name === p.sourceVariable);
  if (p.source === "clock" && def?.kind === "number" && !env.reducedMotion)
    offs.push(bindClock(vars, def.name, (s) => def.min + (def.max - def.min)
      * (0.5 - 0.5 * Math.cos(s * 2 * Math.PI / p.period)), raf));
  if (p.source === "audio") offs.push(bindAudioToggle(host, vars,
    p.sourceVariable, raf, env.reducedMotion));
  return { dispose() { offs.forEach((f) => f()); } };
};
