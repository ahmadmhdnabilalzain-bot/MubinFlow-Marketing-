// Builds the two proof compositions: a five-step booking flow, 120
// frames at 30 fps, English and Arabic (mirrored), fictional business.
import fs from 'node:fs';

const A = '../../../../packages/studio/assets';
const font = (id, lang, weight, file, scale) => ({ id, lang, weight,
  file: `${A}/fonts/${file}`, ...(scale ? { scale } : {}) });
const STEPS = {
  en: ['Customer enquires', 'Slot offered', 'Deposit paid',
    'Booking confirmed', 'Reminder sent'],
  ar: ['استفسار العميل', 'عرض الموعد', 'دفع العربون', 'تأكيد الحجز',
    'إرسال التذكير'],
};

function comp(lang) {
  const ar = lang === 'ar';
  return {
    title: `Flow diagram proof ${lang}`,
    canvas: { width: 1080, height: 1920, fps: 30, frames: 120 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'scene', kind: 'photograph',
      path: `${A}/media/skyline.jpg` }],
    tracks: [
      { id: 'under', clips: [{ id: 'under', component: 'picture',
        from: 0, to: 119, layer: 0,
        props: { source: 'scene', push: 1.04 } }] },
      { id: 'flow', clips: [{ id: 'flow', component: 'flow-diagram',
        from: 0, to: 119, layer: 5, props: { cols: 2, delay: 6,
          stepFrames: 16, dots: 2, ...(ar ? { digits: 'eastern' } : {}),
          steps: STEPS[lang].map((text) => ({ text, lang })) } }] },
    ],
    cues: [],
  };
}
for (const l of ['en', 'ar']) {
  fs.writeFileSync(`comp-${l}.json`, JSON.stringify(comp(l), null, 2));
}
