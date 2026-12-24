// A hanging badge on a physics rope for a hero or a team section. The
// visitor can grab it, throw it and watch it swing to rest. A page that
// must not move (reduced motion, data saver, low memory)
// gets one posed badge image and no loop. Arrow keys push the badge, so
// the effect needs no pointer.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import type { Env } from "../../capabilities";
import { watchSize } from "../../interact/resize";
import { badgeFace, badgeTransform, fitView, ropePath, stillImage,
  type BadgeText, type View } from "./badge";
import { wireBadge } from "./wire";
import { DEFAULT_RIG, STEP, type Rig, type RigOptions }
  from "./rig-config";

import { createRig } from "./rig";

export * from "./rig";
export * from "./badge";

export type LanyardForm = "live" | "still";
export interface LanyardWant { text: BadgeText; links?: number;
  length?: number }
export interface LanyardPlan { form: LanyardForm; reason: string;
  rig: RigOptions }

/** Pure choice of how a page shows the badge. */
export function planLanyard(env: Env, want: LanyardWant): LanyardPlan {
  const rig: RigOptions = { ...DEFAULT_RIG,
    length: want.length ?? DEFAULT_RIG.length,
    links: want.links ?? (env.coarsePointer ? 4 : DEFAULT_RIG.links) };
  const still = (reason: string): LanyardPlan =>
    ({ form: "still", reason, rig });
  if (env.reducedMotion) return still("reduced motion");
  if (env.saveData) return still("data saver");
  if (env.lowMemory) return still("low memory");
  return { form: "live", reason: "full", rig };
}

export interface Mounted { form: LanyardForm; destroy: () => void;
  rig?: Rig; reason?: string }

const NS = "http://www.w3.org/2000/svg";

function liveDom(host: HTMLElement, want: LanyardWant, view: View,
  rig: RigOptions) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const path = document.createElementNS(NS, "path");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "#1d3b34");
  path.setAttribute("stroke-width", "3");
  svg.append(path);
  const bw = 2 * rig.badgeHalf.w * view.scale;
  const bh = 2 * rig.badgeHalf.h * view.scale;
  const badge = document.createElement("div");
  badge.setAttribute("role", "button");
  badge.tabIndex = 0;
  badge.setAttribute("aria-label", `${want.text.name}, ${want.text.role}. ` +
    "Drag or use the arrow keys to swing the badge.");
  badge.style.cssText = `position:absolute;left:0;top:0;width:${bw}px;` +
    `height:${bh}px;touch-action:none;cursor:grab;will-change:transform;` +
    "transform-style:preserve-3d;outline-offset:6px";
  badge.innerHTML = badgeFace(want.text, Math.round(bw), Math.round(bh));
  host.append(svg, badge);
  return { svg, path, badge };
}

// One hanging for one size of host.
function hang(host: HTMLElement, want: LanyardWant, plan: LanyardPlan) {
  const { w, h } = sizeOf(host);
  const view = fitView(w, h, plan.rig.length, plan.rig.badgeHalf);
  const rig = createRig({ ...plan.rig, bounds: w / 2 / view.scale });
  const dom = liveDom(host, want, view, plan.rig);
  const draw = () => {
    dom.path.setAttribute("d", ropePath(rig.ropePoints(), view));
    dom.badge.style.transform = badgeTransform(rig.pose(), view);
  };
  const unwire = wireBadge(dom.badge, host, view, rig, () => wake());
  let raf = 0, prev = performance.now(), acc = 0, idle = 0;
  const frame = (now: number) => {
    acc += Math.min(0.1, (now - prev) / 1000); prev = now;
    for (; acc >= STEP; acc -= STEP) rig.step();
    draw();
    idle = rig.settled() ? idle + 1 : 0;
    raf = idle > 90 ? 0 : nextFrame(frame);
  };
  const wake = () => {
    if (raf) return;
    prev = performance.now(); idle = 0;
    raf = nextFrame(frame);
  };
  rig.nudge(1.5); wake();
  return { rig, badge: dom.badge, destroy() {
    stopFrame(raf); unwire(); rig.dispose();
    host.innerHTML = "";
  } };
}

const sizeOf = (host: HTMLElement) =>
  ({ w: host.clientWidth || 600, h: host.clientHeight || 700 });

/** Mount the badge in `host`; the host must have a height. */
export async function mountLanyard(host: HTMLElement, want: LanyardWant,
  env: Env): Promise<Mounted> {
  const plan = planLanyard(env, want);
  host.style.position ||= "relative";
  if (plan.form === "still") {
    const pose = () => {
      const { w, h } = sizeOf(host);
      host.innerHTML = stillImage(want.text, w, h, plan.rig.length,
        plan.rig.badgeHalf);
    };
    pose();
    const unwatch = watchSize(host, pose);
    return { form: "still", reason: plan.reason,
      destroy: () => { unwatch(); host.innerHTML = ""; } };
  }
  let live = hang(host, want, plan);
  // the view is worked out from the size: a new size hangs it again
  const unwatch = watchSize(host, () => {
    const held = host.contains(host.ownerDocument.activeElement);
    live.destroy();
    live = hang(host, want, plan);
    if (held) live.badge.focus({ preventScroll: true });
  });
  return { form: "live", get rig() { return live.rig; },
    destroy() { unwatch(); live.destroy(); } };
}
