// A live run of the runtime as a client's site uses it: a built page
// served by the relay's own server, in Chromium, with two visitors.
//   npx tsx scripts/proof-audit-live.ts
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
// @ts-expect-error plain module without types
import { serve } from "../relay/node-server.mjs";
import { launch } from "../tests/serve";

const src = fileURLToPath(new URL("../src", import.meta.url));
const site = mkdtempSync(join(tmpdir(), "audit-live-"));

const ENTRY = `
import { detectEnv } from "./capabilities";
import { reveal, HIDE_CSS } from "./reveal";
import { mountLiveCursors } from "./fx/live-cursors";
import { mountExpand } from "./fx/gallery-fx/expand";
import { mountHScroll } from "./scroll/hscroll";
import { createStore, syncConsentMode } from "./consent/store";
import { decide } from "./consent/state";
const env = detectEnv(), $ = (id) => document.getElementById(id);
document.head.insertAdjacentHTML("beforeend", "<style>" + HIDE_CSS);
reveal(document, env);
window.live = mountLiveCursors($("stage"), env, { relay: "/mf-presence" });
mountExpand($("gallery"), env);
mountHScroll($("row"), $("track"), env);
const store = createStore();
syncConsentMode(store);
store.set(decide({ analytics: true }));`;

const card = (i: number) =>
  `<div style="flex:0 0 700px"><a href="#" id=a${i}>card ${i}</a></div>`;
const PAGE = `<!doctype html><meta charset=utf-8><body style="margin:0">
<div id=stage style="position:relative;height:300px">Move here</div>
<ul id=gallery><li data-fx-item><button><img alt="ring" width=40 height=40>
</button></li></ul>
<section id=row><div><div id=track style="display:flex">
${[0, 1, 2, 3].map(card).join("")}</div></div></section>
<div style="height:900px"></div>
<p data-reveal id=last>The last line of the page.</p>
<script src=/main.js></script>`;

const js = await build({ stdin: { contents: ENTRY, resolveDir: src,
  loader: "js" }, bundle: true, write: false, format: "iife",
  logLevel: "error" });
writeFileSync(join(site, "main.js"), js.outputFiles[0]!.text);
writeFileSync(join(site, "index.html"), PAGE);

const s = await serve({ port: 0, site });
const url = `http://127.0.0.1:${s.port}/`;
const browser = await launch();
const visitor = async () => {
  const c = await browser.newContext({ viewport: { width: 900,
    height: 700 } });
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  return { p, errors };
};
const ok = (line: string) => console.log(`passed: ${line}`);
try {
  const a = await visitor(), b = await visitor();
  await a.p.waitForTimeout(500);
  await a.p.mouse.move(200, 150);
  await a.p.mouse.move(420, 180);
  await b.p.waitForFunction("window.live.peers() === 1");
  ok("a second visitor sees the first one's cursor through the relay");

  const types = await b.p.evaluate(() => (window as never as
    { dataLayer: object[] }).dataLayer.map((e) =>
    Object.prototype.toString.call(e)));
  assert(types.length >= 2 && types.every((t) => t.includes("Arguments")));
  ok("consent mode is queued as gtag() queues it");

  await a.p.bringToFront(); // a tab behind draws no frames
  await a.p.evaluate(() =>
    document.querySelector<HTMLElement>("#gallery button")!.click());
  const stage = await a.p.locator(".fx-stage").boundingBox();
  assert.deepEqual([stage?.width, stage?.height], [900, 700]);
  await a.p.keyboard.press("Escape");
  await a.p.locator(".fx-stage").waitFor({ state: "detached" });
  ok("the picture viewer covers the page and Escape closes it");

  await a.p.locator("#a0").focus();
  for (let i = 0; i < 3; i++) await a.p.keyboard.press("Tab");
  await a.p.waitForFunction(`(() => {
    const r = document.activeElement.getBoundingClientRect();
    return document.activeElement.id === "a3" && r.left >= 0 &&
      r.right <= innerWidth && scrollY > 0; })()`);
  ok("Tab to the far card of a sideways row brings it into view");

  await a.p.evaluate("scrollTo(0, 999999)");
  await a.p.waitForFunction(
    `document.getElementById("last").dataset.revealed === "true"`);
  ok("the last line of the page fades in at full scroll");

  assert.equal((await fetch(url + "%E0%A4%A")).status, 400);
  assert((await fetch(url)).ok);
  ok("an unreadable request gets 400 and the server stays up");
  assert.deepEqual([...a.errors, ...b.errors], []);
  ok("no page errors");
} finally {
  await browser.close();
  await s.close();
}
