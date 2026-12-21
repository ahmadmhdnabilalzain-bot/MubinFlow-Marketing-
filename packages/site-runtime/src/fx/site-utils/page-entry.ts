// Page script for the site-utils lab page and its browser test. It
// mounts all five behaviours (and the exit prompt) on one long page.
// Results: window.__su = { shares, keysHit, exits, ... } for the test.
import { detectEnv } from "../../capabilities";
import { createStore, decide } from "../../consent";
import {
  mountExit, mountHide, mountProgress, mountShare, mountShortcuts,
  mountSquircle,
} from "./index";

const doc = document, env = detectEnv(window);
const $ = <T extends HTMLElement>(s: string): T =>
  doc.querySelector<T>(s)!;
const su = { shares: [] as string[], keysHit: [] as string[], exits: 0,
  env };
(window as unknown as { __su: typeof su }).__su = su;

const store = createStore(doc);
const q = new URLSearchParams(location.search);
// ?nonative=1 removes the share sheet so the copy-link path runs.
if (q.get("nonative") === "1") {
  Object.defineProperty(navigator, "share", { value: undefined });
}

mountProgress(doc, env, { colour: "#1b6f6a", height: 4 });
mountHide($("header"), env);
mountShare($("#share"), () => ({ title: doc.title, url: location.href }),
  (r) => { su.shares.push(r); $("#share-note").textContent = r; });
mountShortcuts(doc, {
  j: () => { su.keysHit.push("j"); scrollBy(0, innerHeight * 0.8); },
  "/": () => { su.keysHit.push("/"); $("#search").focus(); },
});
for (const c of doc.querySelectorAll<HTMLElement>(".card")) {
  mountSquircle(c, { radius: 36 });
}
mountExit(doc, store, { show: () => {
  su.exits++; $("#exit").hidden = false;
} });
$("#accept").addEventListener("click", () => store.set(decide({})));
