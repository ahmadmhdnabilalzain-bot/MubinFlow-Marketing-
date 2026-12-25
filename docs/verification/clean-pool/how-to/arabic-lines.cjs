// Run: node arabic-lines.cjs. Ink height of Plex Arabic with stacked marks
// above and deep tails below, as a share of the type size.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../../../..');
const dir = path.join(root, 'jobs/mubinflow-ae-site/build/fonts');
const face = (w, f) => `@font-face{font-family:P;font-weight:${w};src:url(data:
font/woff2;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')})}`
  .replace('data:\n', 'data:');
(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(`<style>${face(400,
    'ibm-plex-sans-arabic-arabic-400.8974b3c6.woff2')}${face(600,
    'ibm-plex-sans-arabic-arabic-600.1587ea03.woff2')}</style>`);
  const got = await p.evaluate(async () => {
    const texts = ['أُمَّهَاتُ الخَيْلِ', 'الإسطبلُ مُجَهَّزٌ لِّلأطفالِ',
      'ينبوعٌ جَديدٌ في عجمان', 'آلآنَ إِلَيْكُمْ لُجَّةٌ'];
    const plain = ['دروس ركوب الخيل', 'تكييف بارد من جديد',
      'نطبع أوراقك اليوم', 'إصلاح في عجمان'];
    const out = [];
    for (const [kind, list] of [['marked', texts], ['plain', plain]]) for (const weight of [400, 600]) {
      for (const size of [40, 64, 115]) {
        await document.fonts.load(`${weight} ${size}px P`, list.join(''));
        const c = document.createElement('canvas').getContext('2d');
        c.font = `${weight} ${size}px P`;
        const m = list.map((t) => c.measureText(t));
        const up = Math.max(...m.map((x) => x.actualBoundingBoxAscent));
        const down = Math.max(...m.map((x) => x.actualBoundingBoxDescent));
        out.push({ kind, weight, size, up: +(up / size).toFixed(3),
          down: +(down / size).toFixed(3),
          least: +((up + down) / size).toFixed(2) });
      }
    }
    return out;
  });
  got.forEach((r) => console.log(JSON.stringify(r)));
  await browser.close();
})();
