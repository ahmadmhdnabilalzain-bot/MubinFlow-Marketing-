import { gzipBytes, sizeGate, RUNTIME_GZIP_BUDGET, type SizeGate }
  from "./gate";
import { normaliseOptions } from "./options";
import { RUNTIME_SOURCE } from "./runtime";
import { validateScene } from "./scene";
import { htmlTarget, jsonTarget, webflowTarget } from "./targets-web";
import { framerTarget, reactTarget, svelteTarget, vueTarget }
  from "./targets-js";
import type { EmbedOptions, EmbedOutput, EmbedScene, EmbedTarget }
  from "./types";

export const EMBED_TARGETS: EmbedTarget[] = ["html", "react", "next", "vue",
  "svelte", "framer", "webflow", "json"];

/** Builds one target for a scene and options. */
export function embedTarget(target: EmbedTarget, scene: EmbedScene,
  options: Partial<EmbedOptions> = {}): EmbedOutput {
  const s = validateScene(scene), o = normaliseOptions(options);
  const make = {
    html: () => htmlTarget(s, o), react: () => reactTarget(s, o),
    next: () => reactTarget(s, o, true), vue: () => vueTarget(s),
    svelte: () => svelteTarget(s), framer: () => framerTarget(s, o),
    webflow: () => webflowTarget(s, o), json: () => jsonTarget(s, o),
  }[target];
  if (!make) throw new Error(`unknown target ${String(target)}`);
  const files = make();
  const all = files.map((f) => f.code).join("\n");
  return { target, files, bytes: Buffer.byteLength(all),
    gzip: gzipBytes(all) };
}

const TINY: EmbedScene = { name: "Tiny", fs: "#version 300 es\nvoid main(){}",
  fallback: "#000", loop: 1, speed: 1, still: 0, u: {} };

/** The gate: the runtime and every target around a tiny scene against
 * the budget. */
export function embedSizeGate(budget = RUNTIME_GZIP_BUDGET): SizeGate[] {
  return [sizeGate("runtime", RUNTIME_SOURCE, budget),
    ...EMBED_TARGETS.map((t) => sizeGate(t, embedTarget(t, TINY).files
      .map((f) => f.code).join("\n"), budget))];
}

export { RUNTIME_SOURCE } from "./runtime";
export { DUNE_SCENE, validateScene } from "./scene";
export { DEFAULT_OPTIONS, normaliseOptions } from "./options";
export { RUNTIME_GZIP_BUDGET, gzipBytes, sizeGate } from "./gate";
export type * from "./types";
export type { SizeGate } from "./gate";
export { WEB_BLOCKS } from "./web-blocks";
