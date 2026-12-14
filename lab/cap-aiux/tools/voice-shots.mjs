// Voice states with fake speech APIs injected, plus the unsupported path.
import { chromium, open, settle } from './lib.mjs';

const OUT = new URL('../shots/', import.meta.url).pathname;

const FAKE_REC = `
class FakeRec { start() { this.onstart?.(); setTimeout(() => this.onresult?.({
  results: Object.assign([Object.assign([{ transcript: window.__said }],
  { isFinal: false })], {}) }), 120); }
  stop() { this.onend?.(); } }
window.webkitSpeechRecognition = FakeRec;
window.SpeechRecognition = FakeRec;`;

async function run(browser, name, init, size, lang, act) {
  const { ctx, page } = await open(browser, size, { lang });
  await page.addInitScript(init);
  await page.goto(page.url());
  await page.click('#begin');
  await settle(page);
  await act(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}voice-${name}-${size}-${lang}.png` });
  await ctx.close();
}

const browser = await chromium.launch();
for (const size of ['desk', 'phone']) {
  for (const lang of ['en', 'ar']) {
    const said = lang === 'en' ? 'Restaurant or cafe' : 'مطعم أو مقهى';
    await run(browser, 'listening',
      `window.__said = ${JSON.stringify(said)};${FAKE_REC}`, size, lang,
      (p) => p.click('#mic', { force: true }));
    await run(browser, 'unsupported',
      'delete window.webkitSpeechRecognition;'
      + 'delete window.SpeechRecognition;delete window.speechSynthesis;',
      size, lang, (p) => p.click('#mic', { force: true }));
  }
}
await browser.close();
console.log('voice shots written');
