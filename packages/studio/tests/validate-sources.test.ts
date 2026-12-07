import { describe, expect, it } from 'vitest';
import type { ComponentDef } from '../src/component';
import { checkSources } from '../src/validate-sources';
import { validateComposition } from '../src/validate';
import type { Composition } from '../src/schema';

const comp = (sources: { id: string; kind: string }[]) =>
  ({ sources } as unknown as Composition);
const def = (props: object[]) => ({ props } as unknown as ComponentDef);
const S = [{ id: 'scene', kind: 'photograph' },
  { id: 'bed', kind: 'sound' }];

describe('source ids at validation', () => {
  const one = def([{ name: 'source', kind: 'source', desc: '' }]);
  const opt = def([{ name: 'source', kind: 'source', desc: '',
    optional: true }]);

  it('skips an optional source prop that is left unset', () => {
    expect(checkSources(comp(S), opt, {})).toEqual([]);
    expect(checkSources(comp(S), opt, { source: undefined })).toEqual([]);
  });
  it('still checks an optional source prop that is given', () => {
    expect(checkSources(comp(S), opt, { source: 'nope' })).toHaveLength(1);
  });
  it('still refuses a required source that is unset or not visual', () => {
    expect(checkSources(comp(S), one, {})).toHaveLength(1);
    expect(checkSources(comp(S), one, { source: 'bed' })).toHaveLength(1);
    expect(checkSources(comp(S), one, { source: 'scene' })).toEqual([]);
  });
  it('checks every id in a sources list, naming the bad ones', () => {
    const d = def([{ name: 'sources', kind: 'str', desc: '' }]);
    expect(checkSources(comp(S), d, { sources: 'scene, scene' }))
      .toEqual([]);
    const r = checkSources(comp(S), d, { sources: 'scene,ghost,bed' });
    expect(r).toHaveLength(1);
    expect(r[0]?.message).toContain('"ghost", "bed"');
  });
});

describe('split-grid sources, at validation', () => {
  const base = (sources: string) => ({
    canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [{ id: 'plex', lang: 'en', weight: 400, file: 'f.woff2' }],
    sources: [{ id: 'scene', kind: 'photograph', path: 'x.jpg' }],
    tracks: [{ id: 't', clips: [{ id: 'g', component: 'split-grid',
      from: 0, to: 89, props: { sources } }] }],
    cues: [],
  });
  it('refuses an unknown id before any render', () => {
    const v = validateComposition(base('scene,scene,ghost,scene'));
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.refusals.map((r) => r.message).join(' '))
        .toContain('"ghost"');
    }
  });
  it('accepts known ids', () => {
    expect(validateComposition(base('scene,scene,scene,scene')).ok)
      .toBe(true);
  });
});
