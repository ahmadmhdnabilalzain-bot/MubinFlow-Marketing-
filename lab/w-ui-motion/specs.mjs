// The three walkthrough specs of the live run (LEDGER 4pb). Rectangles
// are in capture pixels, measured on the captures of 2026-12-18 from
// our own pages (mubinflow.ae and its /product screens).
const ART = (accent) => ({ background: '#10151c', surface: '#1d2733',
  accent, material: 'brushed aluminium',
  lighting: 'one soft key from the upper left',
  environment: 'studio-void' });

const ACC = '#f7c948';

const phone = (lang, f, r, t) => ({
  lang, device: 'phone',
  anchors: { opening: t.opening, end: t.end,
    refs: ['soft studio light on brushed metal'] },
  canvas: { format: '9:16', safe: 0.7, duration: 12, bpm: 96 },
  art: ART(ACC),
  choreography: { physics: 'snappy', beats: [
    { at: 1.2, verb: 'tap', screen: 'home', target: r.cta },
    { at: 3.4, verb: 'callout', screen: 'contact', target: r.name,
      label: t.label, until: 5.0 },
    { at: 4.4, verb: 'tap', screen: 'contact', target: r.name },
    { at: 6.2, verb: 'tap', screen: 'contact', target: r.mail },
    { at: 7.4, verb: 'scroll', screen: 'contact', by: r.scroll, dur: 0.9 },
    { at: 11.0, verb: 'tap', screen: 'contact', target: r.send }] },
  screens: [
    { id: 'home', file: f.home, hold: 2.8, move: { kind: 'cut' } },
    { id: 'contact', file: f.contact, hold: 9.2,
      move: { kind: 'slide' } }],
  camera: { rig: 'moving', lens: 'soft', moves: [
    { kind: 'zoom', at: 9.4, dur: 0.8, screen: 'contact',
      rect: r.send }] },
  words: [{ text: t.w1, in: 0.3, out: 2.4 },
    { text: 'mubinflow.ae', in: 10.5, out: 11.9 }],
  audio: { bed: 'foley', cues: [] },
});

export function phoneEn(f) {
  return phone('en', f, {
    cta: { x: 122, y: 357, w: 146, h: 48 },
    name: { x: 16, y: 249, w: 358, h: 52 },
    mail: { x: 16, y: 353, w: 358, h: 52 },
    send: { x: 16, y: 964, w: 147, h: 48 }, scroll: 235 },
  { opening: 'Home page of mubinflow.ae on a phone, centred, with the '
      + 'headline and the Book a demo button',
    end: 'The contact form with Send request under the finger',
    label: 'Your details', w1: 'Book a demo' });
}

export function phoneAr(f) {
  return phone('ar', f, {
    cta: { x: 109, y: 301, w: 172, h: 48 },
    name: { x: 16, y: 244, w: 358, h: 52 },
    mail: { x: 16, y: 354, w: 358, h: 52 },
    send: { x: 235, y: 971, w: 139, h: 47 }, scroll: 240 },
  { opening: 'Arabic home page of mubinflow.ae on a phone, right to '
      + 'left, with the headline and the booking button',
    end: 'The Arabic contact form with the send button under the finger',
    label: 'بياناتك', w1: 'طلب عرض توضيحي' });
}

export function laptopEn(f) {
  return {
    lang: 'en', device: 'laptop',
    anchors: { opening: 'The MubinFlow Today screen (fictional demo '
      + 'data) in a laptop, centred', end: 'Documents expiring, with '
      + 'Start renewal under the cursor',
    refs: ['soft studio light on brushed metal'] },
    canvas: { format: '16:9', safe: 0.7, duration: 12, bpm: 96 },
    art: ART(ACC),
    choreography: { physics: 'liquid', beats: [
      { at: 1.0, verb: 'point', screen: 'home',
        target: { x: 588, y: 386, w: 175, h: 52 } },
      { at: 1.8, verb: 'callout', screen: 'home',
        target: { x: 280, y: 290, w: 310, h: 60 },
        label: 'Held until fixed', until: 3.4 },
      { at: 3.5, verb: 'tap', screen: 'home',
        target: { x: 8, y: 234, w: 200, h: 44 } },
      { at: 4.2, verb: 'callout', screen: 'people',
        target: { x: 672, y: 348, w: 576, h: 130 },
        label: 'At a glance', until: 5.9 },
      { at: 7.5, verb: 'tap', screen: 'people',
        target: { x: 866, y: 512, w: 80, h: 20 } },
      { at: 8.6, verb: 'callout', screen: 'documents',
        target: { x: 248, y: 302, w: 181, h: 102 },
        label: '4 expired', until: 10.0 },
      { at: 11.0, verb: 'tap', screen: 'documents',
        target: { x: 967, y: 649, w: 127, h: 46 } }] },
    screens: [
      { id: 'home', file: f.home, hold: 3.8, move: { kind: 'cut' } },
      { id: 'people', file: f.people, hold: 4.0,
        move: { kind: 'crossfade' } },
      { id: 'documents', file: f.documents, hold: 4.2,
        move: { kind: 'crossfade' } }],
    camera: { rig: 'moving', lens: 'soft', moves: [
      { kind: 'zoom', at: 4.6, dur: 0.8, screen: 'people',
        rect: { x: 672, y: 348, w: 576, h: 130 } },
      { kind: 'reset', at: 6.0, dur: 0.6 }] },
    words: [{ text: 'One system', in: 0.3, out: 2.2 },
      { text: 'mubinflow.ae', in: 10.4, out: 11.9 }],
    audio: { bed: 'foley', cues: [] },
  };
}
