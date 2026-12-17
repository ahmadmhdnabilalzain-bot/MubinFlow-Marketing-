#!/usr/bin/env node
// What a page does that a still picture of it does not show (LEDGER
// 4nu, 4nv): icons, texture, forms, language, hover, the menu open on
// desktop and phone, and the footer. Runs through the same locked
// browser as tools/capture.mjs: robots.txt first, one request a second,
// no sign-in, no bot check passed. Files go to --out.
//   node --import tsx tools/visual-probe.mjs <url> --out dir [--local]
//     [--lite]   (a heavy page: video, audio and 3D drawing left out)
// --local lets it open a page served on this machine (our own pages).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFacts, findCta, styleAt, openMenuButton, focusStyle,
  readPhone } from './lib/probe-dom.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../packages/web-capture/src');
const load = (f) => import(pathToFileURL(path.join(root, f)).href);
const a = process.argv.slice(2);
const url = a.find((x) => x.startsWith('http'));
const out = a[a.indexOf('--out') + 1];
if (!url || !out) {
  console.error('usage: visual-probe.mjs <url> --out dir');
  process.exit(2);
}
fs.mkdirSync(out, { recursive: true });
const [scene, gateM, steps, layout] = await Promise.all(['scene.ts',
  'gate.ts', 'extra-steps.ts', 'inpage-layout.ts'].map(load));
const { dismissConsent } = layout;
const host = new URL(url).hostname.toLowerCase();
const hosts = [host, host.replace(/^www\./, ''),
  `www.${host.replace(/^www\./, '')}`];
const dm = a.indexOf('--demo-signin');
const o = { ...(a.includes('--local') ? { allowLocal: true } : {}),
  ...(a.includes('--lite') ? { lite: true } : {}),
  ...(dm >= 0 ? { demoSignIn: a[dm + 1] } : {}) };
const gate = gateM.makeGate();

async function openAt(l, size) {
  const sc = await scene.openScene(l, o, url, size, hosts, gate, 60000);
  await sc.page.waitForTimeout(2500);
  await sc.page.evaluate(dismissConsent);
  await sc.page.waitForTimeout(500);
  return sc;
}
const shot = (page, name, clip) => page.screenshot({
  path: path.join(out, name), ...(clip ? { clip } : {}) });

async function desktop(l, facts) {
  const sc = await openAt(l, 'desktop');
  try {
    facts.desktop = await sc.page.evaluate(readFacts);
    await shot(sc.page, 'menu-desktop-closed.png', { x: 0, y: 0,
      width: 1440, height: 160 });
    await focusFact(sc.page, facts);
    await hoverCta(sc.page, facts);
    await hoverNav(sc.page, facts);
    await sc.page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await sc.page.waitForTimeout(1200);
    await shot(sc.page, 'footer-desktop.png');
  } finally { await sc.context.close().catch(() => undefined); }
}

/** Tab once: is there a visible focus state on the first stop. */
async function focusFact(page, facts) {
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  const f = await page.evaluate(focusStyle);
  facts.focus = f ? { visible: f.ring || f.shadow, ...f } : null;
  await page.evaluate(() => document.activeElement?.blur());
}

async function hoverCta(page, facts) {
  await page.evaluate(() => scrollTo(0, 0));
  const c = await page.evaluate(findCta);
  if (!c) { facts.hover = null; return; }
  const at = [c.x + c.w / 2, c.y + c.h / 2];
  const before = await page.evaluate(styleAt, at);
  await page.mouse.move(at[0], at[1]);
  await page.waitForTimeout(500);
  const after = await page.evaluate(styleAt, at);
  facts.hover = { text: c.text, before, after };
  await shot(page, 'hover-cta.png', { x: Math.max(0, c.x - 40),
    y: Math.max(0, c.y - 40), width: Math.min(560, c.w + 80),
    height: c.h + 80 });
}

async function hoverNav(page, facts) {
  const el = await page.$('header [aria-haspopup],header [aria-expanded],'
    + 'nav [aria-haspopup],nav [aria-expanded]');
  facts.desktopDropdown = !!el;
  if (!el) return;
  await el.hover().catch(() => undefined);
  await page.waitForTimeout(700);
  await shot(page, 'menu-desktop-open.png', { x: 0, y: 0, width: 1440,
    height: 600 });
}

async function phone(l, facts) {
  const sc = await openAt(l, 'phone');
  try {
    await sc.page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await sc.page.waitForTimeout(1200);
    await shot(sc.page, 'footer-phone.png');
    await sc.page.evaluate(() => scrollTo(0, 0));
    await sc.page.waitForTimeout(500);
    facts.phoneMenu = await sc.page.evaluate(openMenuButton);
    await sc.page.waitForTimeout(900);
    if (facts.phoneMenu) await shot(sc.page, 'menu-phone-open.png');
  } finally { await sc.context.close().catch(() => undefined); }
}

/** The phone at each width ours is judged at (LEDGER 4nt): facts and
 * the first screen, 390 and 360 wide. */
async function phoneWidths(l, facts) {
  facts.phoneWidths = [];
  for (const w of [390, 360]) {
    const sc = await openAt(l, `w${w}`);
    try {
      facts.phoneWidths.push(await sc.page.evaluate(readPhone));
      await shot(sc.page, `phone-${w}-first.png`);
    } finally { await sc.context.close().catch(() => undefined); }
  }
}

const { register } = await import('tsx/esm/api');
register();
const l = await scene.lockedBrowser(o);
const facts = { url, readOn: new Date().toISOString().slice(0, 10) };
try {
  // Our own demo app (local, signed in as a made-up person) is not a
  // site to ask robots.txt about; any other address is refused first.
  const no = o.demoSignIn ? null
    : await steps.robotsVerdict(l, o, url, hosts, gate, 30000);
  if (no !== null) throw new Error(no);
  await desktop(l, facts);
  await phone(l, facts);
  await phoneWidths(l, facts);
} catch (e) { facts.error = String(e.message ?? e); }
finally { await l.close(); }
fs.writeFileSync(path.join(out, 'facts.json'),
  JSON.stringify(facts, null, 1));
console.log(facts.error ? `failed: ${facts.error}`
  : `probed ${url}: ${Object.keys(facts).join(', ')}`);
