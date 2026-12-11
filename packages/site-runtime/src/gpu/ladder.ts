// Which rungs to try, in order. WebGPU first, then WebGL2, then the
// poster, which is already in the HTML and so is always the floor.
import type { Disable, Rung } from "./types";

export interface Policy {
  reducedMotion: boolean;
  saveData: boolean;
  hasGpuApi: boolean;
  disable: Disable;
}
export interface Plan { order: Rung[]; skipped: Array<[Rung, string]> }

export function plan(p: Policy): Plan {
  const skipped: Array<[Rung, string]> = [];
  if (p.reducedMotion || p.saveData) {
    const why = p.reducedMotion ? "reduced motion" : "data saver";
    skipped.push(["webgpu", why], ["webgl2", why]);
    return { order: ["poster"], skipped };
  }
  const order: Rung[] = [];
  if (p.disable.webgpu) skipped.push(["webgpu", "switched off"]);
  else if (!p.hasGpuApi) skipped.push(["webgpu", "no navigator.gpu"]);
  else order.push("webgpu");
  if (p.disable.webgl) skipped.push(["webgl2", "switched off"]);
  else order.push("webgl2");
  order.push("poster");
  return { order, skipped };
}

// ?gpu=off turns WebGPU off; ?webgl=off turns WebGL off. For tests
// and for tuning, never needed by a visitor.
export function disableFromSearch(search: string): Disable {
  const q = new URLSearchParams(search);
  return {
    webgpu: q.get("gpu") === "off",
    webgl: q.get("webgl") === "off",
  };
}
