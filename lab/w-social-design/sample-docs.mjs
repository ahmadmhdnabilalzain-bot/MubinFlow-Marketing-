// Sample design documents, the kind the design agent writes: data only.
export const COPY = {
  en: { headline: 'Nothing goes out until you say yes',
    kicker: 'For UAE businesses',
    body: 'Posts, ads and websites made by AI specialists. You approve '
      + 'every piece.' },
  ar: { headline: 'لا يُنشر شيء قبل أن توافق', kicker: 'للشركات في الإمارات',
    body: 'منشورات وإعلانات ومواقع يصنعها متخصصون بالذكاء الاصطناعي، '
      + 'وأنت توافق على كل قطعة.' } };

export const SLIDES = [
  { en: { headline: 'You see where the work is',
    body: 'One screen says what is done and what waits for you.' },
  ar: { headline: 'ترى أين وصل العمل',
    body: 'شاشة واحدة تقول ما أُنجز وما ينتظرك.' } },
  { en: { headline: 'One touch to approve',
    body: 'Or say no, and tell us why.' },
  ar: { headline: 'لمسة واحدة للموافقة', body: 'أو ارفض واذكر السبب.' } },
  { en: { headline: 'Your marketing, on your word',
    body: 'MubinFlow - Marketing' },
  ar: { headline: 'تسويقك، بكلمتك', body: 'MubinFlow - Marketing' } }];

const HERO = [0.211, 0.107, 0.578, 0.385];
const WORK = [0.211, 0.107, 0.34, 0.385];
const STEPS = [0.211, 0.235, 0.27, 0.47];
const DASH = 'screen:marketing-dashboard';
const LINE = 'screen:marketing-order-timeline';
const box = (x, y, w, h) => ({ x, y, w, h });
const head = (size, x = {}) => ({ slot: 'headline', size, ...x });
const sub = (size = 36, x = {}) => ({ slot: 'support', size,
  tone: 'muted', gap: 40, ...x });
const kick = (x = {}) => ({ slot: 'kicker', size: 30, tone: 'muted', ...x });
const mark = (corner = 'top-start', size = 34) => ({ corner, size });

export const STATIC = {
  // words as the monument, the product bleeding off the far edge
  monument: { v: 1, frames: [{ ground: 'dark',
    picture: { source: DASH, crop: HERO, radius: 28, shadow: true,
      box: box(72, 850, 1240, 725) },
    text: { box: box(72, 190, 936, 610), accentWords: 3,
      stack: [head(132), sub(36)] },
    mark: mark('top-start', 36) }] },
  // the photograph carries the mood, the words sit on its shaded foot
  window: { v: 1, frames: [{ ground: 'dark',
    picture: { source: 'photo', scrim: 'bottom',
      box: box(0, 0, 1080, 1350) },
    text: { box: box(72, 560, 900, 610), valign: 'bottom',
      stack: [head(112), sub(34, { tone: 'light' })] },
    mark: mark('bottom-start', 32) }] },
  // a calm paper page: the decision itself, held large
  decision: { v: 1, frames: [{ ground: 'light',
    picture: { source: LINE, crop: STEPS, radius: 32, shadow: true,
      box: box(160, 640, 760, 800) },
    text: { box: box(72, 190, 936, 390), align: 'center',
      valign: 'middle', stack: [head(104)] },
    mark: mark('top-start', 34) }] },
  // the accent as the ground, once, with type alone
  signal: { v: 1, frames: [{ ground: 'accent',
    text: { box: box(72, 250, 936, 900), valign: 'bottom',
      stack: [head(172, { weight: 800 }), sub(40, { tone: 'dark' })] },
    mark: mark('top-start', 40) }] },
};

const carousel = (frames) => ({ v: 1, frames });
const at = (corner) => (f) => ({ ...f, mark: mark(corner, 32) });

export const CAROUSEL = {
  // dark cover, the product in turn, a closing word
  tour: carousel([
    { ground: 'dark', text: { box: box(72, 330, 936, 760),
      valign: 'bottom', accentWords: 3, stack: [head(148), sub(36)] },
    rule: box(72, 240, 120, 8) },
    { ground: 'light', picture: { source: DASH, crop: HERO, radius: 26,
      shadow: true, box: box(72, 640, 1240, 725) },
    text: { box: box(72, 190, 860, 400), stack: [head(92), sub(34)] } },
    { ground: 'panel', picture: { source: LINE, crop: STEPS, radius: 34,
      shadow: true, box: box(130, 540, 820, 900) },
    text: { box: box(72, 180, 936, 280), align: 'center',
      stack: [head(84), sub(34, { gap: 28 })] } },
    { ground: 'accent', text: { box: box(72, 330, 936, 760),
      valign: 'bottom', stack: [head(132), sub(38, { tone: 'dark',
        weight: 600 })] } }].map(at('top-start'))),
  // paper editorial: big numerals, one idea a page
  ledger: carousel([
    { ground: 'light', text: { box: box(72, 200, 936, 900),
      valign: 'middle', accentWords: 0, stack: [kick(), head(156,
        { gap: 40 }), sub(36)] } },
    ...[2, 3].map((n) => ({ ground: 'light', text: {
      box: box(72, 190, 936, 960), valign: n === 2 ? 'top' : 'bottom',
      stack: [{ slot: 'figure', size: 280, weight: 500, tone: 'muted' },
        head(100, { gap: 56 }), sub(36)] } })),
    { ground: 'dark', text: { box: box(72, 300, 936, 760),
      valign: 'middle', accentWords: 2, stack: [head(132), sub(38)] } }]
    .map(at('bottom-start'))),
  // the product leads: screens large, words under them
  stage: carousel([
    { ground: 'panel', picture: { source: LINE, crop: STEPS, radius: 34,
      shadow: true, box: box(190, 110, 700, 730) },
    text: { box: box(72, 900, 936, 270), align: 'center',
      valign: 'bottom', stack: [head(92)] } },
    { ground: 'panel', picture: { source: DASH, crop: WORK, radius: 30,
      shadow: true, box: box(72, 120, 936, 640) },
    text: { box: box(72, 820, 936, 360), valign: 'bottom',
      stack: [head(96), sub(34)] } },
    { ground: 'panel', picture: { source: LINE, crop: STEPS, radius: 34,
      shadow: true, box: box(220, 130, 640, 670) },
    text: { box: box(72, 880, 936, 300), align: 'center',
      valign: 'bottom', stack: [head(84), sub(34, { gap: 24 })] } },
    { ground: 'dark', text: { box: box(72, 300, 936, 720),
      valign: 'middle', align: 'center', stack: [head(120),
        sub(38, { tone: 'accent', weight: 600 })] } }]
    .map(at('bottom-start'))),
};
