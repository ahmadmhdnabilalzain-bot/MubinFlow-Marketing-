// Lab page script: mounts the trail and the burn-through exactly as a
// site would, from the package's own module. Bundled by prove.mjs.
import { detectEnv } from "../../../../packages/site-runtime/src/capabilities";
import {
  mountBurnThrough, mountImageTrail,
} from "../../../../packages/site-runtime/src/fx/cursor-image";

const env = detectEnv();
const own = ["oud", "dallah", "dates", "abaya"].map((n) =>
  `pictures/${n}.png`);
const trail = document.getElementById("trail")!;
const burn = document.getElementById("burn")!;
const w = window as unknown as Record<string, unknown>;
w.__trail = mountImageTrail(trail, own, env, { cap: 8, gap: 70, size: 140 });
mountBurnThrough(burn, own[0]!, env, { mode: "halftone", cell: 6,
  radius: 70 }).then((b) => { w.__burn = b; document.body.dataset.ready = "1"; });
