// The refusals a writer can act on, each from a small bad scene.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderScene } from '../../src/scenes';
import type { SceneResult } from '../../src/scenes';
import { page, scene, skipReason, tmp } from './helpers';

const reason = skipReason();
if (reason) console.warn(`scene tests skipped: ${reason}`);
const d = describe.skipIf(reason !== null);

const stills = (folder: string, more: object = {}): Promise<SceneResult> =>
  renderScene({ folder, mode: 'stills', out: tmp(), workers: 1,
    times: [0.2], ...more });

const codes = (r: SceneResult): string[] => r.refusals.map((x) => x.code);

d('a scene that breaks the contract is refused with the reason', () => {
  it('no window.VIDEO', async () => {
    const r = await stills(scene({ 'index.html':
      '<script>window.seek=()=>{}</script>' }));
    expect(codes(r)).toEqual(['no-video']);
    expect(r.ok).toBe(false);
    expect(r.files).toEqual([]);
  }, 60000);

  it('no seek function', async () => {
    const r = await stills(scene({ 'index.html':
      '<script>window.VIDEO={w:320,h:180,duration:1}</script>' }));
    expect(codes(r)).toEqual(['no-seek']);
  }, 60000);

  it('a VIDEO that is not usable, and the page error behind it', async () => {
    const r = await stills(scene({ 'index.html':
      '<script>window.VIDEO={w:0,h:180,duration:1};window.seek=()=>{}'
      + '</script>' }));
    expect(codes(r)).toEqual(['bad-video']);
    const e = await stills(scene({ 'index.html':
      '<script>throw new Error("boom at load")</script>' }));
    expect(e.refusals[0]?.message).toContain('boom at load');
  }, 60000);

  it('no index.html', async () => {
    const r = await stills(scene({ 'other.html': 'x' }));
    expect(codes(r)).toEqual(['no-index']);
  }, 60000);
});

d('a scene that runs on a clock is refused with the moment', () => {
  const bars = (bit: string): string => 'const s=document.getElementById'
    + '("s");window.seek=t=>{s.innerHTML=Array.from({length:30},(_,i)=>'
    + `'<div style="height:6px;background:'+((${bit})?'#fff':'#000')`
    + `+'"></div>').join("")}`;

  it('Date.now in seek: names the time and the difference', async () => {
    const r = await stills(scene({ 'index.html': page(
      bars('(Date.now()>>(i%12))&1')) }));
    expect(codes(r)).toEqual(['not-pure']);
    const m = r.refusals[0]?.message ?? '';
    expect(m).toMatch(/seek\(0\.37\)/);
    expect(m).toMatch(/per cent of pixels differ/);
    expect(r.refusals[0]?.at).toBeCloseTo(0.37, 5);
  }, 60000);

  it('unseeded random in seek', async () => {
    const r = await stills(scene({ 'index.html': page(
      bars('Math.random()>0.5')) }));
    expect(codes(r)).toEqual(['not-pure']);
  }, 60000);

  it('a pure scene passes, and Web Animations are paused', async () => {
    const r = await stills(scene({ 'index.html': page(
      'const e=document.getElementById("s");'
      + 'e.animate([{opacity:0.2},{opacity:1}],{duration:1e6});'
      + 'window.seek=t=>{e.style.background="rgb("+(t*200|0)+",0,0)"}') }));
    expect(r.ok).toBe(true);
    expect(r.warnings.join(' ')).toMatch(/Web Animations/);
  }, 60000);
});

d('requests outside the folder and the kit are refused and listed', () => {
  it('a network address, a path out of the folder, a socket', async () => {
    const r = await stills(scene({ 'index.html': page(
      'const i=new Image();i.src="https://example.invalid/a.png";'
      + 'const j=new Image();j.src="../secret.png";'
      + 'try{new WebSocket("ws://example.invalid/x")}catch(e){}'
      + 'window.seek=t=>{}') }));
    expect(codes(r)).toContain('blocked-request');
    const urls = r.blocked.map((b) => b.url);
    expect(urls).toContain('https://example.invalid/a.png');
    expect(urls.some((u) => u.endsWith('/secret.png'))).toBe(true);
    expect(r.blocked.length).toBeGreaterThanOrEqual(3);
    expect(r.files).toEqual([]);
  }, 60000);

  it('a link inside the folder that points outside it', async () => {
    const outside = scene({ 'a.png': 'not an image' });
    const dir = scene({ 'index.html': page(
      'const i=new Image();i.src="leak.png";window.seek=t=>{}') });
    fs.symlinkSync(`${outside}/a.png`, `${dir}/leak.png`);
    const r = await stills(dir);
    expect(r.blocked.map((b) => b.reason).join()).toMatch(/inside the scene/);
  }, 60000);

  it('a dialog and a new window', async () => {
    const r = await stills(scene({ 'index.html': page(
      'setTimeout(()=>{try{alert("x")}catch(e){}},50);'
      + 'window.seek=t=>{}') }));
    expect(r.blocked.some((b) => b.url.startsWith('dialog'))).toBe(true);
  }, 60000);
});

d('page errors and text cut by the canvas edge', () => {
  it('a throw inside seek: the message and the moment', async () => {
    const r = await stills(scene({ 'index.html': page(
      'window.seek=t=>{if(t>0.5)throw new Error("no such layer")}') }));
    expect(codes(r)).toEqual(['page-error']);
    expect(r.refusals[0]?.message).toContain('no such layer');
    expect(r.refusals[0]?.at).toBeGreaterThan(0.5);
  }, 60000);

  it('marked text cut at rest is named; text sliding in is not', async () => {
    const text = (left: string, anim: string) => page(
      `window.seek=t=>{const e=document.getElementById("w");${anim}}`,
      { body: '<div id="w" data-ink style="position:absolute;top:60px;'
        + `left:${left};font:30px sans-serif;color:#fff;`
        + 'white-space:nowrap">Fresh orders are here</div>' });
    const cut = await stills(scene({ 'index.html': text('220px', '') }));
    expect(codes(cut)).toEqual(['ink-cut']);
    expect(cut.refusals[0]?.message).toMatch(/Fresh orders.*right edge/);
    const slide = await stills(scene({ 'index.html': text('10px',
      'e.style.transform="translateX("+(Math.max(0,1-t*2)*400)+"px)"') }));
    expect(slide.ok).toBe(true);
  }, 60000);
});

d('limits given by the caller refuse a scene with the reason', () => {
  const ok = scene({ 'index.html': page('window.seek=t=>{}', { d: 5 }) });
  it('length, frames, side, folder size', async () => {
    const a = await stills(ok, { limits: { maxSeconds: 4 } });
    expect(codes(a)).toEqual(['limit-seconds']);
    const f = await renderScene({ folder: ok, mode: 'final', out: tmp(),
      limits: { maxFrames: 100 } });
    expect(codes(f)).toEqual(['limit-frames']);
    const s = await stills(ok, { limits: { maxSide: 200 } });
    expect(codes(s)).toEqual(['limit-side']);
    const b = await stills(ok, { limits: { maxBytes: 10 } });
    expect(codes(b)).toEqual(['limit-size']);
  }, 120000);

  it('a seek that takes too long', async () => {
    const slow = scene({ 'index.html': page(
      'window.seek=t=>{const e=Date.now();while(Date.now()-e<600);}') });
    const r = await stills(slow, { limits: { seekMs: 150 } });
    expect(codes(r)).toEqual(['limit-seek']);
  }, 60000);

  it('the whole job', async () => {
    const r = await renderScene({ folder: ok, mode: 'draft', out: tmp(),
      workers: 1, limits: { jobMs: 1 } });
    expect(codes(r)).toEqual(['limit-job']);
  }, 60000);
});
