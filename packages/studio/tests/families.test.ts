import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../src/families';
import { validateComposition } from '../src/validate';
import {
  COMPONENT_LIST, FINISH_LIST, JOIN_LIST, MOVE_LIST,
} from '../src/registry';

const DIR = path.join(import.meta.dirname, '..', 'src', 'families');

describe('the families', () => {
  it('are the twenty-three folders, each exporting its own id', () => {
    const dirs = fs.readdirSync(DIR, { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => e.name).sort();
    expect(FAMILIES.map((f) => f.id).sort()).toEqual(dirs);
    expect(dirs).toEqual(['art', 'brand', 'camera', 'data-race', 'diagram',
      'finish', 'geo', 'graphics', 'joins', 'joins-fx', 'made', 'particles',
      'path-morph', 'physics2d', 'picture', 'puppet', 'recipes',
      'story', 'stylise', 'text-warp', 'track-pin', 'type-in-motion',
      'write-on']);
    expect(FAMILIES).toHaveLength(23);
  });

  it('own only kinds that name them as their family', () => {
    for (const f of FAMILIES) {
      const all = [...f.components, ...f.joins, ...f.moves, ...f.finishes];
      for (const k of all) expect(k.meta.family, k.meta.id).toBe(f.id);
      for (const c of f.cases) {
        expect(f.components.some((d) => d.meta.id === c.component),
          c.name).toBe(true);
      }
    }
  });

  it('have kind ids that are unique within each kind', () => {
    for (const list of [COMPONENT_LIST, JOIN_LIST, MOVE_LIST,
      FINISH_LIST]) {
      const ids = list.map((k) => k.meta.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('the proof composition', () => {
  it('validates, with a join, a move and a finish step in it', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(DIR, '..', '..',
      'compositions', 'scene-kinds-proof.json'), 'utf8')) as {
      joins: unknown[]; finish: unknown[]; camera: { moves: unknown[] } };
    const v = validateComposition(raw);
    expect(v.ok).toBe(true);
    expect(raw.joins).toHaveLength(1);
    expect(raw.camera.moves).toHaveLength(1);
    expect(raw.finish).toHaveLength(1);
  });
});
