import { describe, expect, it } from 'vitest';
import { validateComposition, format } from '../src/validate';
import { composition, exampleCompositions } from './helpers';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const head = (props: Record<string, unknown>, o: object = {}) => composition(
  [{ id: 'h', component: 'headline', from: 0, to: 89, props, ...o }]);

function refusals(raw: unknown): string[] {
  const v = validateComposition(raw);
  if (v.ok) return [];
  return v.refusals.map(format);
}

describe('accepts', () => {
  it('every component example, as written in its own metadata', () => {
    for (const { id, raw } of exampleCompositions()) {
      expect(refusals(raw), id).toEqual([]);
    }
  });
});

describe('refuses with a reason a writer can act on', () => {
  it('an unknown component, naming the known ones', () => {
    const r = refusals(head({}, { component: 'sparkle' }));
    expect(r[0]).toContain('clip "h"');
    expect(r[0]).toContain('unknown component "sparkle"');
    expect(r[0]).toContain('headline');
  });

  it('an unknown property, naming the allowed ones', () => {
    const r = refusals(head({ text: EN('Hi'), shadow: 3 }));
    expect(r.join('\n')).toContain('unknown property shadow');
    expect(r.join('\n')).toContain('allowed: text, size');
  });

  it('a value out of range, with the limit', () => {
    const r = refusals(head({ text: EN('Hi'), size: 900 }));
    expect(r.join('\n')).toContain('clip "h" (headline)');
    expect(r.join('\n')).toContain('property "size"');
    expect(r.join('\n')).toContain('size is at most 400');
  });

  it('a wrong type', () => {
    const r = refusals(head({ text: EN('Hi'), size: 'big' }));
    expect(r.join('\n')).toContain('size must be a number');
  });

  it('a value outside an enumeration, listing the choices', () => {
    const r = refusals(head({ text: EN('Hi'), build: 'spin' }));
    expect(r.join('\n')).toContain('build must be one of: line, word, letter');
  });

  it('a missing required property', () => {
    const r = refusals(head({ size: 100 }));
    expect(r.join('\n')).toContain('property "text"');
  });

  it('text with a language that is not en or ar', () => {
    const r = refusals(head({ text: { text: 'Hi', lang: 'fr' } }));
    expect(r.join('\n')).toContain('lang must be "en" or "ar"');
  });

  it('text with no language at all', () => {
    const r = refusals(head({ text: { text: 'Hi' } }));
    expect(r.length).toBeGreaterThan(0);
  });

  it('an Arabic headline built by letter', () => {
    const r = refusals(head({ text: AR('مرحبا بكم'), build: 'letter' }));
    expect(r.join('\n')).toContain('Arabic is built by "line" or "word"');
    expect(r.join('\n')).toContain('joined letters must not be split');
  });

  it('a build that is not at rest before the clip ends', () => {
    const r = refusals(head({ text: EN('one two three four'),
      stagger: 30, duration: 60 }, { to: 59 }));
    expect(r.join('\n')).toContain('must be at rest before it is read');
  });

  it('a clip that ends before it starts or after the piece', () => {
    expect(refusals(head({ text: EN('Hi') }, { from: 50, to: 10 }))
      .join('\n')).toContain('"to" must be at least "from"');
    expect(refusals(head({ text: EN('Hi') }, { to: 240 }))
      .join('\n')).toContain('under 240');
  });

  it('a duplicate clip id', () => {
    const raw = composition([
      { id: 'h', component: 'headline', from: 0, to: 80,
        props: { text: EN('A') } },
      { id: 'h', component: 'headline', from: 0, to: 80,
        props: { text: EN('B') } }]);
    expect(refusals(raw).join('\n')).toContain('clip ids must be unique');
  });

  it('an id that is not lower-case words', () => {
    const r = refusals(head({ text: EN('Hi') }, { id: 'Hero Line' }));
    expect(r.join('\n')).toContain('ids are lower-case words');
  });

  it('a source that does not exist, listing the sources', () => {
    const raw = composition([{ id: 'p', component: 'picture', from: 0,
      to: 89, props: { source: 'nope' } }]);
    const r = refusals(raw).join('\n');
    expect(r).toContain('"nope" is not a photograph, image, footage or seq');
    expect(r).toContain('sources are: scene, clip, bed');
  });

  it('a sound used as a picture', () => {
    const raw = composition([{ id: 'p', component: 'picture', from: 0,
      to: 89, props: { source: 'bed' } }]);
    expect(refusals(raw).join('\n')).toContain('not a photograph');
  });

  it('text in a language with no font', () => {
    const raw = head({ text: AR('مرحبا') });
    (raw as { fonts: { lang: string }[] }).fonts =
      (raw as { fonts: { lang: string }[] }).fonts.filter(
        (f) => f.lang === 'en');
    expect(refusals(raw).join('\n')).toContain('no font for "ar"');
  });

  it('a safe zone that leaves no room', () => {
    const raw = head({ text: EN('Hi') });
    (raw as { safe: object }).safe = { top: 1000, bottom: 1000, left: 0,
      right: 0 };
    expect(refusals(raw).join('\n')).toContain('leaves no room');
  });

  it('a cue from a source that is not sound', () => {
    const raw = head({ text: EN('Hi') });
    (raw as { cues: object[] }).cues = [{ id: 'c', source: 'scene',
      role: 'effect', at: 3 }];
    expect(refusals(raw).join('\n')).toContain('not a sound source');
  });

  it('a cue after the last frame', () => {
    const raw = head({ text: EN('Hi') });
    (raw as { cues: object[] }).cues = [{ id: 'c', source: 'bed',
      role: 'effect', at: 400 }];
    expect(refusals(raw).join('\n')).toContain('after the last frame 239');
  });

  it('a canvas that is out of bounds', () => {
    const raw = head({ text: EN('Hi') });
    (raw as { canvas: { fps: number } }).canvas.fps = 500;
    expect(refusals(raw).length).toBeGreaterThan(0);
  });

  it('an end card shorter than its reading time, with the arithmetic', () => {
    const raw = composition([{ id: 'e', component: 'end-card', from: 0,
      to: 59, props: {
        mark: [EN('Northlight')], action: [EN('Book your visit today')],
        address: EN('northlight.example'), terms: [EN('Terms apply.')] } }]);
    const r = refusals(raw).join('\n');
    expect(r).toContain('the card needs');
    expect(r).toContain('but the clip has 60');
  });

  it('a highlighted word that is not in the line', () => {
    const raw = composition([{ id: 'x', component: 'highlight', from: 0,
      to: 89, props: { text: EN('Ready in 24 hours'), word: 9 } }]);
    expect(refusals(raw).join('\n')).toContain('the line has 4 words');
  });

  it('caption words that overlap or mix languages', () => {
    const w = (text: string, lang: string, from: number, to: number) =>
      ({ text, lang, from, to });
    const raw = composition([{ id: 'c', component: 'caption', from: 0,
      to: 89, props: { words: [w('a', 'en', 0, 10), w('b', 'en', 8, 20),
        w('c', 'ar', 30, 40)] } }]);
    const r = refusals(raw).join('\n');
    expect(r).toContain('not after word 0 ends');
    expect(r).toContain('use one clip a language');
  });

  it('a counter that is still counting when the clip ends', () => {
    const raw = composition([{ id: 'n', component: 'counter', from: 0,
      to: 29, props: { to: 100, delay: 10, duration: 40 } }]);
    expect(refusals(raw).join('\n')).toContain('must be at rest');
  });

  it('a kinetic line with two lines', () => {
    const raw = composition([{ id: 'k', component: 'kinetic-line', from: 0,
      to: 59, props: { text: EN('one\ntwo') } }]);
    expect(refusals(raw).join('\n')).toContain('is one line');
  });

  it('takes a pair of eight words: fit is measured, not counted', () => {
    const raw = composition([{ id: 'p', component: 'bilingual-pair',
      from: 0, to: 89, props: { en: 'a b c d e f g h', ar: 'مرحبا' } }]);
    expect(refusals(raw).join('\n')).not.toContain('words');
  });

  it('JSON that is not a composition at all', () => {
    expect(refusals({ hello: 1 }).length).toBeGreaterThan(0);
    expect(refusals(null).length).toBeGreaterThan(0);
  });
});

describe('treats an inherited name as an unknown component', () => {
  it.each(['toString', 'constructor', '__proto__', 'hasOwnProperty',
    'valueOf'])('%s', (name) => {
    const r = refusals(head({}, { component: name }));
    expect(r).toHaveLength(1);
    expect(r[0]).toContain(`unknown component "${name}"`);
  });
});
