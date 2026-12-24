// Joins the page, the scene and the way to each product's page.
import { pixelRatioCap, detectEnv } from "../capabilities";
import { listen } from "./input";
import { PAGE_ASPECT } from "./model";
import { targetRect } from "./pose";
import type { WalkInSpec } from "./spec";
import { createStage, type Stage } from "./stage";
import { createWalk, type Walk } from "./walk";

export interface WalkInFiles {
  glb: ArrayBuffer;
  /** Picture addresses the 3D may read, keyed by the data's file names. */
  pictures: Record<string, string>;
}
export interface WalkInView {
  root: HTMLElement;
  stage: Stage | null;
  walk: Walk;
  destroy(): void;
}

const all = <T extends Element>(s: string): T[] =>
  [...document.querySelectorAll<T>(s)];

function placer(root: HTMLElement) {
  const slot = root.querySelector<HTMLElement>(".wi-slot")!;
  const canvas = root.querySelector("canvas")!;
  const plates = all<HTMLElement>(".wi-leaf");
  return {
    canvas,
    slot: () => {
      const r = slot.getBoundingClientRect();
      const y = r.y - canvas.getBoundingClientRect().y;
      return { x: r.x, y, w: r.width, h: r.height };
    },
    plate: (i: number, x: number, y: number, turn: number) => {
      plates[i]!.style.transform =
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ` +
        `translate(-50%, -50%) rotate(${turn.toFixed(4)}rad)`;
    },
  };
}

/** The leaves open once in a visit, not on every way back. */
function firstVisit(): boolean {
  const seen = sessionStorage.getItem("walk-in-opened") !== null;
  sessionStorage.setItem("walk-in-opened", "1");
  return !seen;
}

async function stageFor(spec: WalkInSpec, files: WalkInFiles,
  root: HTMLElement): Promise<Stage | null> {
  const env = detectEnv();
  if (!env.webgl || env.saveData || env.lowMemory) {
    root.classList.remove("wi-3d");
    return null;
  }
  root.classList.add("wi-3d");
  try {
    return await createStage({ ...placer(root), glb: files.glb,
      screens: spec.leaves.map((l) => ({
        url: files.pictures[l.screen.file]!, focus: l.screen.focus })),
      pixelRatio: pixelRatioCap(env), paper: spec.colours.paper,
      folded: firstVisit(),
      calm: env.reducedMotion });
  } catch (error) {
    // the plain page stays; the reason is logged for whoever runs it
    console.error("walk-in: the 3D could not start", error);
    root.classList.remove("wi-3d");
    return null;
  }
}

function mark(leaf: number): void {
  all<HTMLElement>(".wi-leaf").forEach((el, i) =>
    el.classList.toggle("on", i === leaf));
}

function walkOf(spec: WalkInSpec, root: HTMLElement,
  stage: Stage | null): Walk {
  // the page's picture: the window's width, at its top
  const rect = () => targetRect(document.documentElement.clientWidth,
    PAGE_ASPECT);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let turn = 0;
  return createWalk(spec.leaves.length, {
    enter(i) {
      delete root.dataset.leaving;
      if (!stage || calm) return Promise.resolve();
      turn++;
      root.dataset.inside = String(i);
      return stage.enter(i, rect(), false);
    },
    leave(i) {
      const mine = ++turn;
      delete root.dataset.inside;
      root.dataset.leaving = "";
      void Promise.resolve(stage?.leave(i, rect())).then(() => {
        if (mine === turn) delete root.dataset.leaving;
      });
    },
    face: (i) => { stage?.face(i); mark(i); },
    open(i) {
      // so that the browser's back comes back to this panel
      history.replaceState({ walkIn: i }, "");
      location.assign(spec.leaves[i]!.page);
    },
  });
}

/** The panel to come back to, when this visit has been here before. */
function returned(): number | null {
  const at = (history.state as { walkIn?: unknown } | null)?.walkIn;
  return typeof at === "number" ? at : null;
}

function comeBack(walk: Walk, count: number, ids: string[]): void {
  const leaf = returned();
  const named = ids.indexOf(location.hash.slice(1));
  if (leaf !== null && leaf < count) {
    history.replaceState(null, "");
    walk.back(leaf);
  } else if (named > 0) walk.show(named);
}

export async function mountWalkIn(spec: WalkInSpec,
  files: WalkInFiles): Promise<WalkInView> {
  const root = document.querySelector<HTMLElement>("[data-walk-in]")!;
  const stage = await stageFor(spec, files, root);
  history.scrollRestoration = "manual";
  const walk = walkOf(spec, root, stage);
  mark(0);
  root.dataset.ready = stage ? "3d" : "plain";
  const stop = listen({ root, stage, walk, mark,
    count: spec.leaves.length });
  const ids = spec.leaves.map((l) => l.id);
  comeBack(walk, ids.length, ids);
  // a page kept whole by the browser comes back as it was left
  addEventListener("pageshow", (e) => {
    if (e.persisted) comeBack(walk, ids.length, ids);
  });
  const destroy = (): void => { stop(); stage?.destroy(); };
  addEventListener("pagehide", (e) => { if (!e.persisted) destroy(); },
    { once: true });
  return { root, stage, walk, destroy };
}
