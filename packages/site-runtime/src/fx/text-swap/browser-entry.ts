// The page the browser tests and the lab drive: the module on window.
import type { Env } from "../../capabilities";
import * as ts from "./index";

const env = (reducedMotion: boolean): Env => ({
  reducedMotion, coarsePointer: false, saveData: false, webgl: false,
  lowMemory: false, width: innerWidth, dpr: 1,
});

(window as unknown as { __ts: unknown }).__ts = { ...ts, env };
