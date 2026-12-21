// Page script for the lab page: mounts each effect on a sample card in
// English and in Arabic, and hands the handles to the page for tests.
import { detectEnv } from "../../capabilities";
import { mountFlip } from "./flip";
import { mountPeel } from "./peel";
import { mountTear } from "./tear";

const env = detectEnv();
const q = (id: string) => document.getElementById(id) as HTMLElement;
const pair = <T>(mount: (el: HTMLElement) => T, kind: string) =>
  ({ en: mount(q(`${kind}-en`)), ar: mount(q(`${kind}-ar`)) });

(window as unknown as { __pfx: unknown }).__pfx = {
  env,
  peel: pair((el) => mountPeel(el, env), "peel"),
  tear: pair((el) => mountTear(el, env, { container: el.parentElement! }),
    "tear"),
  flip: pair((el) => mountFlip(el, env,
    el.dataset.label ? { label: el.dataset.label } : {}), "flip"),
};
