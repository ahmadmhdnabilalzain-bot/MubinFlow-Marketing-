import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  BatchError, fileNameOf, fillTemplate, placeholdersOf, runBatch,
  type Render,
} from '../../src/batch';

const TEMPLATE = {
  canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
  fonts: [{ id: 'plex', lang: 'en', weight: 400, file: 'f/a.woff2' }],
  tracks: [{ id: 't', clips: [
    { id: 'hello', component: 'headline', from: 0, to: 89, props: {
      text: { text: 'Welcome, {{name}}', lang: '{{lang}}' },
      size: '{{size}}' } },
    { id: 'city', component: 'headline', from: 0, to: 89,
      props: { text: { text: '{{city}}', lang: 'en' } } }] }],
};
const ROW = { id: 'a-1', name: 'Mariam', lang: 'en', size: 120,
  city: 'Dubai' };

const dirs: string[] = [];
const tmp = (): string => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'batch-'));
  dirs.push(d);
  return d;
};
afterEach(() => {
  while (dirs.length) fs.rmSync(dirs.pop() as string,
    { recursive: true, force: true });
});

function setup(rows: Record<string, string | number>[], render: Render) {
  const d = tmp();
  const templateFile = path.join(d, 'template.json');
  fs.writeFileSync(templateFile, JSON.stringify(TEMPLATE));
  return runBatch({ templateFile, rows, outDir: path.join(d, 'out'),
    render });
}
const ok: Render = async (_c, out) => {
  fs.writeFileSync(out, 'mp4');
  return { frames: 90, bytes: 3 };
};

describe('placeholders and filling', () => {
  it('lists the keys the template uses, once each', () => {
    expect(placeholdersOf(TEMPLATE)).toEqual(
      ['city', 'lang', 'name', 'size']);
  });

  it('fills every placeholder and keeps a whole-string number', () => {
    const f = fillTemplate(TEMPLATE, ROW) as typeof TEMPLATE;
    const p = f.tracks[0]?.clips[0]?.props as Record<string, unknown>;
    expect(p['text']).toEqual({ text: 'Welcome, Mariam', lang: 'en' });
    expect(p['size']).toBe(120);
    expect(JSON.stringify(f)).not.toContain('{{');
    expect(JSON.stringify(TEMPLATE)).toContain('{{name}}');
  });

  it('refuses a placeholder the row does not fill, in words', () => {
    const { city: _c, ...short } = ROW;
    expect(() => fillTemplate(TEMPLATE, short)).toThrow(
      /placeholder \{\{city\}\} has no value/);
  });

  it('refuses an empty value and a value that holds a placeholder', () => {
    expect(() => fillTemplate(TEMPLATE, { ...ROW, name: '  ' }))
      .toThrow(BatchError);
    expect(() => fillTemplate(TEMPLATE, { ...ROW, name: 'x {{y}}' }))
      .toThrow(/would leave an unfilled/);
  });

  it('does not fill a key from the row object\'s prototype', () => {
    for (const key of ['constructor', 'valueof', 'tostring']) {
      const hole = `{{${key}}}`;
      expect(() => fillTemplate({ a: hole }, ROW)).toThrow(
        /has no value in this row/);
      expect(() => fillTemplate({ a: `x ${hole}` }, ROW)).toThrow(
        /has no value in this row/);
    }
  });

  it('refuses a value that is not text or a finite number', () => {
    for (const bad of [true, { a: 1 }, ['x'], NaN, Infinity]) {
      expect(() => fillTemplate({ a: '{{name}}' },
        { ...ROW, name: bad as unknown as string })).toThrow(
        /must be text or a number/);
    }
  });

  it('refuses a half-written placeholder left in the template', () => {
    expect(() => fillTemplate({ a: 'x {{name' }, ROW)).toThrow(/left over/);
  });

  it('names a file from the id and refuses what is not a name', () => {
    expect(fileNameOf({ id: 'Dubai-07' }, 0)).toBe('dubai-07');
    expect(() => fileNameOf({}, 0)).toThrow(/no id/);
    expect(() => fileNameOf({ id: '../x' }, 2)).toThrow(/row 3/);
    expect(() => fileNameOf({ id: 'دبي' }, 0)).toThrow(/not a file name/);
  });
});

describe('running a batch', () => {
  it('gives each row one named file and lists every row', async () => {
    const rows = [1, 2, 3].map((n) => ({ ...ROW, id: `r-${n}` }));
    const { manifest, manifestFile } = await setup(rows, ok);
    expect(manifest.rows.map((r) => r.file)).toEqual(
      ['r-1.mp4', 'r-2.mp4', 'r-3.mp4']);
    expect(manifest).toMatchObject({ total: 3, done: 3, failed: 0 });
    const outDir = path.dirname(manifestFile);
    for (const r of manifest.rows) {
      expect(fs.existsSync(path.join(outDir, r.file))).toBe(true);
    }
    expect(JSON.parse(fs.readFileSync(manifestFile, 'utf8')).total).toBe(3);
  });

  it('hands the renderer the filled composition, not the template',
    async () => {
      const seen: string[] = [];
      await setup([ROW], async (c, out) => {
        seen.push(fs.readFileSync(c, 'utf8'));
        return ok(c, out);
      });
      expect(seen[0]).toContain('Welcome, Mariam');
      expect(seen[0]).not.toContain('{{');
      expect(seen[0]).toContain(path.join(os.tmpdir(), 'batch-'));
    });

  it('refuses an unfilled row, runs the others and says so', async () => {
    const { city: _c, ...short } = ROW;
    let calls = 0;
    const { manifest } = await setup(
      [{ ...ROW, id: 'a' }, { ...short, id: 'b' }, { ...ROW, id: 'c' }],
      async (c, out) => { calls += 1; return ok(c, out); });
    expect(calls).toBe(2);
    expect(manifest.rows.map((r) => r.status)).toEqual(
      ['done', 'refused', 'done']);
    expect(manifest.rows[1]?.error).toMatch(/\{\{city\}\}/);
  });

  it('does not stop at a failed row', async () => {
    const { manifest } = await setup(
      ['a', 'b', 'c'].map((id) => ({ ...ROW, id })),
      async (c, out) => {
        if (out.endsWith('b.mp4')) throw new Error('browser closed');
        return ok(c, out);
      });
    expect(manifest.rows.map((r) => r.status)).toEqual(
      ['done', 'failed', 'done']);
    expect(manifest).toMatchObject({ total: 3, done: 2, failed: 1 });
    expect(manifest.rows[1]?.error).toBe('browser closed');
  });

  it('refuses a row with no id or a repeated id, runs the rest',
    async () => {
      const { manifest } = await setup(
        [{ ...ROW, id: 'a' }, { ...ROW, id: '' }, { ...ROW, id: 'a' },
          { ...ROW, id: 'd' }], ok);
      expect(manifest.rows.map((r) => r.status)).toEqual(
        ['done', 'refused', 'refused', 'done']);
      expect(manifest.rows[2]?.error).toMatch(/two rows would write one/);
      expect(manifest.rows).toHaveLength(4);
    });
});
