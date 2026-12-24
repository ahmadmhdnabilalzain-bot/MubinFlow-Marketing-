// Joins the page, the scene and the address.
import { pixelRatioCap, detectEnv } from "../capabilities";
import { createFlow, slugOfHash, type Flow } from "./flow";
import { createStage, type Stage } from "./stage";
import { listen } from "./input";
import { openPage, closePage } from "./inside";
import type { WalkInSpec } from "./spec";

export interface WalkInFiles {
  glb: ArrayBuffer;
  /** Picture addresses the 3D may read, keyed by the data's file names. */
  pictures: Record<string, string>;
}
export interface WalkInView {
  root: HTMLElement;
  stage: Stage | null;
  flow: Flow;
  destroy(): void;
}

const all = <T extends Element>(s: string): T[] =>
  [...document.querySelectorAll<T>(s)];

async function stageFor(spec: WalkInSpec, files: WalkInFiles,
  root: HTMLElement): Promise<Stage | null> {
  const env = detectEnv();
  if (!env.webgl || env.saveData || env.lowMemory) {
    root.classList.remove("wi-3d");
    return null;
  }
  // the words are painted before the scene's heavy work begins
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
  const narrow = env.width / window.innerHeight < 0.9;
  const slot = root.querySelector<HTMLElement>(".wi-slot")!;
  const plates = all<HTMLElement>(".wi-leaf");
  root.classList.add("wi-3d");
  try {
    return await createStage({
      canvas: root.querySelector("canvas")!, glb: files.glb,
      screens: spec.leaves.map((l) => files.pictures[
        narrow ? l.screen.narrow : l.screen.wide]!),
      colours: spec.colours, pixelRatio: pixelRatioCap(env),
      calm: env.reducedMotion,
      slot: () => {
        const r = slot.getBoundingClientRect();
        const y = r.y - root.querySelector("canvas")!
          .getBoundingClientRect().y;
        return { x: r.x, y, w: r.width, h: r.height };
      },
      plate: (i, x, y) => {
        plates[i]!.style.transform =
          `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ` +
          "translate(-50%, -50%)";
      },
    });
  } catch (error) {
    // the plain page stays; the reason is logged for whoever runs it
    console.error("walk-in: the 3D could not start", error);
    root.classList.remove("wi-3d");
    return null;
  }
}

function mark(leaf: number | null): void {
  all<HTMLElement>(".wi-leaf").forEach((el, i) => {
    el.classList.toggle("on", i === leaf);
    el.classList.toggle("off", leaf !== null && i !== leaf);
  });
}

export async function mountWalkIn(spec: WalkInSpec,
  files: WalkInFiles): Promise<WalkInView> {
  const root = document.querySelector<HTMLElement>("[data-walk-in]")!;
  const stage = await stageFor(spec, files, root);
  history.scrollRestoration = "manual";
  const flow = createFlow(spec.leaves.map((l) => l.id), {
    go: (hash) => {
      history.pushState(null, "", hash);
      flow.route(slugOfHash(hash));
    },
    back: () => history.back(),
    enter: (i, instant) => void openPage(root, stage, i, instant),
    leave: (i) => void closePage(root, stage, i),
    face: (i) => { stage?.face(i); mark(i); },
  });
  mark(0);
  const stop = listen({ root, stage, flow, mark,
    count: spec.leaves.length });
  flow.route(slugOfHash(location.hash), true);
  const destroy = (): void => { stop(); stage?.destroy(); };
  addEventListener("pagehide", (e) => { if (!e.persisted) destroy(); },
    { once: true });
  root.dataset.ready = stage ? "3d" : "plain";
  return { root, stage, flow, destroy };
}
