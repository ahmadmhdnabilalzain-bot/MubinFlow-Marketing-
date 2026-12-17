#!/usr/bin/env node
// Reads the controls of one public HorizonX editor page and probes what
// the preview does on load, hover, click and drag. No sign-in, no
// export, no payment: it only looks. Usage:
//   node lab/w-hx-c/probe.mjs <url> [--out file.json]
import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright');

const url = process.argv[2];
const at = process.argv.indexOf('--out');
const out = at > 0 ? process.argv[at + 1] : null;
const sh = process.argv.indexOf('--shots');
const shots = sh > 0 ? process.argv[sh + 1] : null;
// --lite: the controls and the first picture only (no video, no phone).
const lite = process.argv.includes('--lite');

const COLLECT = () => {
  const KEEP = new RegExp('reset|copy|mcp|export|full|tour|download|'
    + 'share|play|pause|random|undo|redo|upload|record|svg|png|mp4|figma',
    'i');
  const aside = document.querySelector('h1')
    ?.closest('aside, [role=complementary]') || document.body;
  const label = (el) => el.getAttribute('aria-label')
    || (el.id && document.querySelector(`label[for="${el.id}"]`)
      ?.textContent) || el.closest('label')?.textContent
    || el.getAttribute('name') || '';
  const controls = [];
  for (const el of aside.querySelectorAll('input, select, textarea')) {
    const t = el.type || el.tagName.toLowerCase();
    const c = { kind: t, label: label(el).trim().slice(0, 60) };
    if (t === 'range' || t === 'number') {
      c.min = el.min; c.max = el.max; c.step = el.step; c.value = el.value;
    } else if (t === 'select-one' || el.tagName === 'SELECT') {
      c.options = [...el.options].map((o) => o.text.trim());
      c.value = el.value;
    } else if (t === 'radio') {
      c.label = (el.closest('[role=radiogroup], fieldset, [role=group]')
        ?.getAttribute('aria-label') || '') + ':'
        + (el.parentElement?.textContent || el.value).trim().slice(0, 30);
      c.value = el.value; c.checked = el.checked;
    } else c.value = (el.value || '').slice(0, 40);
    controls.push(c);
  }
  const groups = [...aside.querySelectorAll('button[aria-expanded]')]
    .map((b) => b.textContent.trim().slice(0, 40));
  const bar = [...document.querySelectorAll('main button, aside button')]
    .map((b) => (b.getAttribute('aria-label') || b.textContent || '')
      .trim().slice(0, 40)).filter((t) => KEEP.test(t));
  return {
    title: document.querySelector('h1')?.textContent?.trim() ?? '',
    metaTitle: document.title,
    metaDesc: document.querySelector('meta[name=description]')
      ?.content ?? '',
    blurb: [...(document.querySelector('h1')?.closest('aside, [role=complementary]')
      ?.querySelectorAll('p') ?? [])].map((p) => p.textContent.trim())
      .find((t) => t.length > 30) ?? '',
    groups, controls, toolbar: bar,
    canvases: document.querySelectorAll('main canvas').length,
    svgs: document.querySelectorAll('main svg').length,
    iframes: document.querySelectorAll('main iframe').length,
    videos: document.querySelectorAll('main video').length,
    audios: document.querySelectorAll('audio').length,
  };
};

async function diff(page, clip, a, b) {
  return page.evaluate(async ([x, y]) => {
    const load = (s) => new Promise((r) => {
      const i = new Image(); i.onload = () => r(i); i.src = s;
    });
    const px = async (s) => {
      const i = await load(s);
      const c = document.createElement('canvas'); c.width = 192; c.height = 192;
      const g = c.getContext('2d'); g.drawImage(i, 0, 0, 192, 192);
      return g.getImageData(0, 0, 192, 192).data;
    };
    const [p, q] = [await px(x), await px(y)];
    let n = 0;
    for (let i = 0; i < p.length; i += 4) {
      const d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1])
        + Math.abs(p[i + 2] - q[i + 2]);
      if (d > 40) n += 1;
    }
    return Math.round((n / (p.length / 4)) * 10000) / 10000;
  }, [a, b]);
}

async function phoneShot(browser, u, dir, res) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  try {
    await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForTimeout(3000);
    const r = p.getByRole('button', { name: /^reject/i });
    if (await r.count()) await r.first().click().catch(() => {});
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${dir}/phone-first.jpg`, type: 'jpeg',
      quality: 82 });
    res.shots.phone = 'phone-first.jpg';
  } catch (e) {
    res.shots.phoneError = String(e.message).slice(0, 120);
  }
  await c.close();
}

const browser = await chromium.launch();
if (shots) fs.mkdirSync(shots, { recursive: true });
const ctx = await browser.newContext({
  viewport: lite ? { width: 1100, height: 700 }
    : { width: 1440, height: 900 }, deviceScaleFactor: 1,
  ...(shots && !lite ? { recordVideo: { dir: shots,
    size: { width: 480, height: 300 } } } : {}) });
const page = await ctx.newPage();
const result = { url, ok: false };
try {
  const r = await page.goto(url, { waitUntil: 'domcontentloaded',
    timeout: 45000 });
  result.status = r?.status();
  await page.waitForTimeout(3500);
  const rej = page.getByRole('button', { name: /^reject/i });
  if (await rej.count()) await rej.first().click().catch(() => {});
  for (const b of await page.locator(
    'aside button[aria-expanded="false"], [role=complementary] '
    + 'button[aria-expanded="false"]').all()) {
    await b.click({ timeout: 1500 }).catch(() => {});
  }
  await page.waitForTimeout(600);
  if (shots) {
    await page.screenshot({ path: `${shots}/desktop-first.jpg`,
      type: 'jpeg', quality: 82 });
    result.shots = { desktop: 'desktop-first.jpg' };
  }
  Object.assign(result, await page.evaluate(COLLECT));
  const exp = page.getByRole('button', { name: /export target/i });
  if (await exp.count()) {
    await exp.first().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(400);
    result.exportFormats = await page.evaluate(() => [...document
      .querySelectorAll('[aria-label="Export format"] [role=menuitemradio]')]
      .map((o) => o.textContent.trim()).filter(Boolean));
    await page.keyboard.press('Escape');
  }
  if (!result.exportFormats?.length) {
    const eb = page.getByRole('button', { name: /^export$/i });
    if (await eb.count()) {
      await eb.first().click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(500);
      result.exportPanel = await page.evaluate(() => [...document
        .querySelectorAll('[role=dialog]:not(#modal-cart), [role=menu]')]
        .map((d) => d.innerText.replace(/\s+/g, ' ').trim()
          .slice(0, 500)).filter(Boolean));
      await page.keyboard.press('Escape');
    }
  }
  const box = await page.locator('main').first().boundingBox();
  if (box) {
    const clip = { x: box.x + 10, y: box.y + 10,
      width: Math.max(50, box.width - 20),
      height: Math.max(50, box.height - 120) };
    const cx = clip.x + clip.width / 2; const cy = clip.y + clip.height / 2;
    const shot = async () => 'data:image/png;base64,'
      + (await page.screenshot({ clip })).toString('base64');
    const s0 = await shot();
    await page.waitForTimeout(1200);
    const s1 = await shot();
    await page.mouse.move(cx - 80, cy - 40);
    await page.mouse.move(cx + 120, cy + 50, { steps: 12 });
    await page.waitForTimeout(250);
    const s2 = await shot();
    await page.mouse.click(cx, cy);
    await page.waitForTimeout(350);
    const s3 = await shot();
    await page.mouse.move(cx - 100, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 140, cy + 30, { steps: 14 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const s4 = await shot();
    result.probe = { onLoadMotion: await diff(page, clip, s0, s1),
      hover: await diff(page, clip, s1, s2),
      click: await diff(page, clip, s2, s3),
      drag: await diff(page, clip, s3, s4),
      note: 'share of the preview that changed, 0..1 (192 px grid, '
        + 'a cell counts above a small colour change); idle motion is '
        + 'the baseline for the others' };
  }
  result.ok = true;
} catch (e) {
  result.error = String(e.message).slice(0, 200);
}
const video = shots && !lite ? page.video() : null;
await ctx.close();
if (video) {
  const v = await video.path().catch(() => null);
  if (v && fs.existsSync(v)) {
    fs.renameSync(v, `${shots}/interaction.webm`);
    result.shots = { ...result.shots, video: 'interaction.webm' };
  }
}
if (shots && !lite && result.ok) await phoneShot(browser, url, shots, result);
await browser.close();
const text = JSON.stringify(result, null, 1);
if (out) fs.writeFileSync(out, text + '\n'); else console.log(text);
