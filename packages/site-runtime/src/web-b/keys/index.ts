// Multi-stop scroll keyframe groups: many elements, each with three or
// more stops, on one scroll timeline, with named anchors shared by all
// of them. Native `animation-timeline` where the browser has it,
// Motion otherwise, the last stop under reduced motion. A group that
// breaks a rule is refused with a reason and touches nothing, so the
// page stays as its CSS draws it.
import type { Env } from "../../capabilities";
import { chooseForm, type Block } from "../../scroll/form";
import { chooseMode, type Mode } from "../../scroll-timeline/spec";
import { supportsScrollTimeline } from "../../scroll-timeline/support";
import type { RangeName } from "../../scroll-timeline/track";
import { mountMotion, mountNative, mountStill, type Bound } from "./group";
import { resolveKeys, type KeysSpec } from "./spec";

export * from "./spec";

export type KeysMode = Mode | "refused";
export interface Keys extends Block { mode: KeysMode; reason?: string;
  tracks: number }
export interface KeysOptions {
  /** cover: while the group crosses the view. contain: while a tall
   *  pinned group fills it. Default cover. */
  range?: RangeName;
  force?: "native" | "motion";
}
type Target = string | HTMLElement;

const none = (form: Block["form"], reason: string): Keys =>
  ({ form, mode: "refused", reason, tracks: 0, dispose: () => undefined });

function bind(group: HTMLElement, t: Target): HTMLElement | null {
  const el = typeof t === "string" ? group.querySelector<HTMLElement>(t) : t;
  return el && group.contains(el) ? el : null;
}

export function mountKeys(group: HTMLElement, env: Env,
  spec: KeysSpec<Target>, o: KeysOptions = {}): Keys {
  const form = chooseForm(env);
  const checked = resolveKeys(spec);
  if (!checked.ok) return none(form, checked.reason);
  const bound: Bound[] = [];
  for (const [i, t] of checked.tracks.entries()) {
    const el = bind(group, t.target);
    if (!el) return none(form, `track ${i}: target is not in the group`);
    bound.push({ el, keys: t.keys });
  }
  const win = group.ownerDocument.defaultView!;
  const mode = chooseMode(form === "still", {
    native: supportsScrollTimeline(win),
    ...(o.force ? { force: o.force } : {}),
  });
  const range = o.range ?? "cover";
  const run = mode === "still" ? mountStill(bound)
    : mode === "native" ? mountNative(group, bound, range)
      : mountMotion(group, bound, range);
  return { form, mode, tracks: bound.length, dispose: run.dispose };
}
