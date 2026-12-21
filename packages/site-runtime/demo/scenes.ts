// Mounts every 3D block on the scenes demo page.
import {
  detectEnv, mountCameraPath, mountGlass, mountGrid, mountParticles,
  mountTurntable, type Block,
} from "../src/index";
import { setThree } from "../src/three-kit";
import * as FULL from "three";

// the demo draws a glass knot and a ring: it hands in the whole library
setThree(FULL);

const env = detectEnv();
const q = new URLSearchParams(location.search);
if (q.get("dpr")) env.dpr = Number(q.get("dpr"));
const el = (id: string) => document.getElementById(id)!;
const blocks: Record<string, Block> = {
  turntable: mountTurntable(el("b-turntable"), env,
    { glbUrl: "/hero.glb" }),
  particles: mountParticles(el("b-particles"), env,
    { section: el("s-particles") }),
  glass: mountGlass(el("b-glass"), env),
  "camera-path": mountCameraPath(el("b-camera-path"), env,
    { section: el("s-camera-path") }),
  grid: mountGrid(el("b-grid"), env),
};
(window as unknown as { __scenes: unknown }).__scenes = blocks;
