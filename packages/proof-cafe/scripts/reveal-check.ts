// Scrolls to the cards and reports whether each one was revealed.
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT } from "./build";

const srv = await serve(DEFAULT_OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(srv.url);
await p.waitForTimeout(1500);
await p.evaluate("document.querySelector('.craft').scrollIntoView()");
await p.waitForTimeout(1500);
console.log(await p.evaluate(`[...document.querySelectorAll('.craft')]
  .map((e) => getComputedStyle(e).opacity).join(',')`));
await b.close(); await srv.close();
