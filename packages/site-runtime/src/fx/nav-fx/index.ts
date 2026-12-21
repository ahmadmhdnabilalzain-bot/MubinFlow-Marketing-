// Navigation effects: dock magnification, gooey highlight, flowing menu.
export {
  dockScale, dockWanted, mountDock, type Dock, type DockOptions,
} from "./dock";
export {
  filterSupported, gooeyChoice, gooeySvg, mountGooey,
  type GooChoice, type GooMode, type Gooey, type GooeyOptions,
} from "./gooey";
export {
  edgeOffset, entryEdge, flowingMode, marqueeReverse, mountFlowing,
  type Edge, type FlowMode, type Flowing, type FlowingOptions,
} from "./flowing";
export { isRtl, itemsOf, nextIndex } from "./common";
export { detectEnv, type Env } from "../../capabilities";
