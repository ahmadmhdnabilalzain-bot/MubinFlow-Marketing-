// Builds the two proof compositions: 10 fictional UAE brands, 8 steps.
import fs from 'node:fs';

const A = '../../../../packages/studio/assets';
const font = (id, lang, weight, file, scale) => ({ id, lang, weight,
  file: `${A}/fonts/${file}`, ...(scale ? { scale } : {}) });
const EN = ['Marina Cafe', 'Souk Foods', 'Gulf Fit', 'Palm Bakery',
  'Desert Tea', 'Creek Books', 'Oasis Spa', 'Falcon Cars',
  'Pearl Sweets', 'Dune Travel'];
const AR = ['مقهى المرسى', 'أطعمة السوق', 'الخليج للياقة', 'مخبز النخلة',
  'شاي الصحراء', 'كتب الخور', 'سبا الواحة', 'سيارات الصقر',
  'حلويات اللؤلؤ', 'رحلات الكثيب'];
const WEEKS = (ar) => Array.from({ length: 8 }, (_, i) => ar
  ? `الأسبوع ${'١٢٣٤٥٦٧٨'[i]}` : `Week ${i + 1}`);
// Fictional scores: a start and a drift per brand, 8 steps.
const START = [40, 55, 30, 62, 25, 48, 35, 20, 58, 28];
const DRIFT = [9, -2, 10, -4, 11, 3, 7, 12, -3, 8];
const values = Array.from({ length: 8 }, (_, s) => START.map((v, i) =>
  Math.max(5, v + DRIFT[i] * s + ((i * 5 + s * 3) % 7))).join(', '))
  .join('; ');

function comp(lang) {
  const ar = lang === 'ar';
  const t = (text) => ({ text, lang });
  return {
    title: `Bar race proof ${lang}`,
    canvas: { width: 1080, height: 1920, fps: 30, frames: 150 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'scene', kind: 'photograph',
      path: `${A}/media/skyline.jpg` }],
    tracks: [
      { id: 'under', clips: [{ id: 'under', component: 'picture',
        from: 0, to: 149, layer: 0,
        props: { source: 'scene', push: 1.04 } }] },
      { id: 'race', clips: [{ id: 'race', component: 'data-bar-race',
        from: 0, to: 149, layer: 5, props: { values,
          labels: (ar ? AR : EN).map(t), stepLabels: WEEKS(ar).map(t),
          highlight: 0, ...(ar ? {} : { unit: 'k' }), stepFrames: 14, delay: 8,
          digits: ar ? 'eastern' : 'western' } }] },
    ],
    cues: [],
  };
}
for (const l of ['en', 'ar']) {
  fs.writeFileSync(`comp-${l}.json`, JSON.stringify(comp(l), null, 2));
}
