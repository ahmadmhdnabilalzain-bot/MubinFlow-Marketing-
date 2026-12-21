// Live proof for capc-bg-liquid: the real module in headless Chromium
// (software WebGL2) at 1440 and 375 wide, and with reduced motion.
// Run: node lab/cap-map/web-c/bg-liquid/prove.mjs
// Nothing is judged (4tr): the files made and the checks that passed.
import fs from "node:fs";
import { bytes, check, chromium, decode, diff, exe, fails, FLAGS, here, log,
  out, root, say, serve, stats } from "./harness.mjs";

const HOSTS = ["metaballs", "ferro", "metal-en", "metal-ar"];
const PAPER = [217, 211, 198];

async function open(browser, base, w, h, reduced) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const pg = await ctx.newPage();
  await pg.goto(base);
  await pg.waitForFunction(() => window.__liquid);
  await pg.evaluate(() => window.__liquid.ready);
  return { ctx, pg };
}

async function shot(pg, dec, id, name) {
  const el = pg.locator("#" + id);
  await el.scrollIntoViewIfNeeded();
  const buf = await el.screenshot();
  fs.writeFileSync(out + name + ".png", buf);
  return decode(dec, buf).then((d) => ({ d, px: bytes(d) }));
}

async function sweep(pg, id) {
  const b = await pg.locator("#" + id).boundingBox();
  for (let i = 0; i < 24; i++) {
    await pg.mouse.move(b.x + b.width * (0.2 + 0.6 * i / 24),
      b.y + b.height * (0.5 + 0.25 * Math.sin(i / 3)));
    await pg.waitForTimeout(30);
  }
}

async function liveRun(browser, dec, base, w, h, tag) {
  const { ctx, pg } = await open(browser, base, w, h, false);
  say(`\n${tag} (${w} wide), motion on:`);
  const info = await pg.evaluate(() => Object.entries(window.__liquid.handles)
    .map(([k, v]) => [k, v.plan.mode, v.plan.reason]));
  for (const [k, m, why] of info) check(m === "live", `${k} mode ${m} (${why})`);
  for (const id of HOSTS) await frameChecks(pg, dec, id, tag);
  const errs = await pg.evaluate(() => window.__liquid.errors);
  check(errs.length === 0, `no page errors (${errs.length})`);
  await ctx.close();
}

async function frameChecks(pg, dec, id, tag) {
  const a = await shot(pg, dec, id, `${tag}-${id}-1`);
  await sweep(pg, id);
  const b = await shot(pg, dec, id, `${tag}-${id}-2`);
  const f = await pg.evaluate((k) => window.__liquid.handles[k].frames(), id);
  const s = stats(b.px), moved = diff(a.px, b.px);
  check(f > 3, `${id} drew ${f} frames`);
  check(id.startsWith("metal") || s.lit > 0.05,
    `${id} not black: ${(s.lit * 100).toFixed(1)}% lit, range ${s.range.toFixed(0)}`);
  check(moved > 0.2, `${id} moves with the pointer: ${moved.toFixed(2)}/255`);
  if (id.startsWith("metal")) await maskCheck(pg, id, b, tag);
}

// Paint only inside the mask: pixels away from the edge outside it equal
// the page colour; pixels inside differ from it.
async function maskCheck(pg, id, b, tag) {
  const m = await pg.evaluate((k) => {
    const x = window.__liquid.masks[k];
    let s = ""; for (let i = 0; i < x.alpha.length; i += 8192) {
      s += String.fromCharCode(...x.alpha.subarray(i, i + 8192));
    }
    return { w: x.width, h: x.height, b64: btoa(s) };
  }, id);
  const a = Buffer.from(m.b64, "base64");
  const near = (x, y) => { // within 4 px of the mask edge
    for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < m.w && yy < m.h &&
        a[yy * m.w + xx] > 0 !== a[y * m.w + x] > 0) return true;
    }
    return false;
  };
  let out_n = 0, out_bad = 0, in_n = 0, in_ok = 0;
  const bw = b.d.w, bh = b.d.h;
  check(Math.abs(bw - m.w) <= 1 && Math.abs(bh - m.h) <= 1,
    `${id} frame ${bw}x${bh} matches mask ${m.w}x${m.h} (within 1 px)`);
  for (let y = 0; y < Math.min(bh, m.h); y += 2) {
    for (let x = 0; x < Math.min(bw, m.w); x += 2) {
      if (near(x, y) || x < 14 || y < 14 || x > bw - 14 || y > bh - 14) {
        continue; // the host's rounded corners are not paint
      }
      const i = (y * bw + x) * 4, inside = a[y * m.w + x] > 200;
      const off = Math.abs(b.px[i] - PAPER[0]) + Math.abs(b.px[i + 1] - PAPER[1]) +
        Math.abs(b.px[i + 2] - PAPER[2]);
      if (inside) { in_n++; if (off > 18) in_ok++; }
      else { out_n++; if (off > 6) out_bad++; }
    }
  }
  check(in_n > 200, `${id} mask has ${in_n} inner samples`);
  check(out_bad / out_n < 0.002,
    `${id} outside the mask is clear: ${out_bad} of ${out_n} touched`);
  check(in_ok / in_n > 0.97,
    `${id} inside the mask is painted: ${(in_ok / in_n * 100).toFixed(1)}%`);
  void tag;
}

async function stillRun(browser, dec, base, w, h, tag) {
  const { ctx, pg } = await open(browser, base, w, h, true);
  say(`\n${tag} (${w} wide), reduced motion:`);
  const info = await pg.evaluate(() => Object.entries(window.__liquid.handles)
    .map(([k, v]) => [k, v.plan.mode, v.frames()]));
  for (const [k, m, f] of info) {
    check(m === "still" && f === 0, `${k} is the still tier, ${f} frames`);
  }
  for (const id of HOSTS) {
    const s = await shot(pg, dec, id, `${tag}-${id}`);
    const t = stats(s.px);
    check(id.startsWith("metal") || t.lit > 0.05,
      `${id} poster not black: ${(t.lit * 100).toFixed(1)}% lit`);
    if (id.startsWith("metal")) {
      check(t.range > 5, `${id} poster has paint, range ${t.range.toFixed(0)}`);
    }
  }
  await ctx.close();
}

const srv = await serve();
const base = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ executablePath: exe[0], args: FLAGS });
const dec = await (await browser.newContext()).newPage();
await dec.goto("about:blank");
say("capc-bg-liquid live proof, " + new Date().toISOString().slice(0, 10) +
  " (LEDGER 4vy, 4kg)");
say("Real module, headless Chromium with software WebGL2. No fal, no " +
  "model call. Nothing judged (4tr).");
await liveRun(browser, dec, base, 1440, 900, "desktop-1440");
await liveRun(browser, dec, base, 375, 812, "phone-375");
await stillRun(browser, dec, base, 1440, 900, "reduced-1440");
await stillRun(browser, dec, base, 375, 812, "reduced-375");
await browser.close();
srv.close();
say("\nspend: USD 0.00 (no fal call, no model call)");
say(fails() ? `RESULT: ${fails()} check(s) failed` :
  "RESULT: every check passed");
fs.writeFileSync(root + "docs/verification/capc-bg-liquid.txt",
  log.join("\n") + "\n");
fs.writeFileSync(out + "run-log.txt", log.join("\n") + "\n");
process.exit(fails() ? 1 : 0);
void here;
