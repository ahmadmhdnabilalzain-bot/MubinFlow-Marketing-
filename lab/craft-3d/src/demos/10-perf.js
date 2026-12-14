import { detectTier, pickDpr } from '../lib/tier.js';

const t0 = performance.now();
const tier = detectTier();
const rows = [];
const log = (k, v) => { rows.push(`${k.padEnd(14)} ${v}`); show(); };
const hud = document.querySelector('[data-note]');
const show = () => {
  hud.style.whiteSpace = 'pre';
  hud.textContent = rows.join('\n');
};
log('gpu', tier.gpu || 'none');
log('tier', `${tier.name}${tier.forced ? ' (forced)' : ''}`);
log('dpr cap', `${tier.dpr} (device ${devicePixelRatio})`);
const mp = tier.pixels ? `${(tier.pixels / 1e6).toFixed(1)} MP` : 'n/a';
log('pixel budget', mp);
log('passes', tier.post.join('+') || 'none');
log('shadow res', tier.shadow || 'n/a');
if (tier.name === 'poster') {
  log('result', 'static poster, three.js never downloaded');
  window.__ready = true;
} else {
  const { mountHero, afterLcp } = await import('../lib/hero-scene.js');
  log('lcp wait', `${Math.round(await afterLcp() - t0)} ms before import`);
  const t1 = performance.now();
  const canvas = document.getElementById('c');
  const hero = await mountHero(canvas);
  const dpr = pickDpr(tier, canvas.clientWidth, canvas.clientHeight);
  log('applied dpr', dpr.toFixed(2));
  log('scene ready', `${Math.round(performance.now() - t1)} ms after import`);
}
