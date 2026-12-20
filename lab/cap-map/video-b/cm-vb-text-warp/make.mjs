// Writes the four proof compositions: EN and AR on an arc and a wave,
// 60 frames each, at 1080 by 1920.
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const F = path.relative(here, path.resolve(here,
  '../../../../packages/studio/assets/fonts'));
const font = (id, lang, weight, file, scale = 1) =>
  ({ id, lang, weight, file: `${F}/${file}`, scale });
const LINES = {
  en: { text: 'Dubai after dark', lang: 'en' },
  ar: { text: 'دبي تنبض بالحياة', lang: 'ar' },
};
for (const lang of ['en', 'ar']) {
  for (const kind of ['arc', 'wave']) {
    const comp = {
      title: `text-warp ${lang} ${kind}`,
      canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
      safe: { top: 269, bottom: 672, left: 65, right: 65 },
      fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
        font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
        font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
        font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
      sources: [],
      tracks: [{ id: 'main', clips: [{ id: 'warp', component: 'text-warp',
        from: 0, to: 59, layer: 5,
        props: { text: LINES[lang], size: 130, y: 0.45, kind,
          amount: 0.8, cycles: 1.5, period: 45, buildIn: 20 } }] }],
      cues: [],
    };
    fs.writeFileSync(path.join(here, `${lang}-${kind}.json`),
      JSON.stringify(comp, null, 2) + '\n');
  }
}
