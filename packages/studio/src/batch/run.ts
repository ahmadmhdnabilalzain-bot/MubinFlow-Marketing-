// Run a template over data rows: one named mp4 a row, one failed row
// never stops the rest, and a manifest lists every row.
import fs from 'node:fs';
import path from 'node:path';
import {
  BatchError, fileNameOf, fillTemplate, placeholdersOf, type Row,
} from './fill';
import {
  buildManifest, writeManifest, type Manifest, type ManifestRow,
} from './manifest';

export interface Rendered { frames: number; bytes: number }
/** Renders one composition file to one mp4. */
export type Render = (compositionFile: string, out: string) =>
  Promise<Rendered>;

export interface BatchOptions {
  /** The template file; relative paths inside it are read from here. */
  templateFile: string;
  rows: Row[];
  outDir: string;
  /** Defaults to the studio renderer. */
  render?: Render;
}

export interface BatchResult { manifest: Manifest; manifestFile: string }

async function studioRender(file: string, out: string): Promise<Rendered> {
  const { renderFile } = await import('../render');
  const r = await renderFile(file, out);
  return { frames: r.frames, bytes: r.bytes };
}

/** Fonts and sources are read from the template's folder, so the filled
 * copy, written elsewhere, must point at them by absolute path. */
function absolutise(c: unknown, dir: string): unknown {
  const comp = c as Record<string, unknown>;
  const fix = (list: unknown, key: string): unknown => !Array.isArray(list)
    ? list : list.map((x: Record<string, unknown>) => {
      const p = x[key];
      return typeof p === 'string' && !path.isAbsolute(p)
        ? { ...x, [key]: path.resolve(dir, p) } : x;
    });
  return { ...comp, fonts: fix(comp['fonts'], 'file'),
    sources: fix(comp['sources'], 'path') };
}

function namesOf(rows: Row[]): (string | BatchError)[] {
  const seen = new Set<string>();
  return rows.map((row, i) => {
    try {
      const name = fileNameOf(row, i);
      if (seen.has(name)) {
        throw new BatchError(`row ${i + 1}: id "${name}" is used by an `
          + 'earlier row, so two rows would write one file');
      }
      seen.add(name);
      return name;
    } catch (e) {
      return e as BatchError;
    }
  });
}

async function one(o: BatchOptions, tpl: unknown, row: Row, index: number,
  name: string, render: Render): Promise<ManifestRow> {
  const file = `${name}.mp4`;
  const base: ManifestRow = { index, id: name, file, status: 'done' };
  let filled: unknown;
  try {
    filled = fillTemplate(tpl, row);
  } catch (e) {
    return { ...base, status: 'refused', error: (e as Error).message };
  }
  const work = path.join(o.outDir, 'compositions');
  const comp = path.join(work, `${name}.json`);
  const t0 = Date.now();
  try {
    fs.mkdirSync(work, { recursive: true });
    fs.writeFileSync(comp, JSON.stringify(absolutise(filled,
      path.dirname(path.resolve(o.templateFile))), null, 2));
    const r = await render(comp, path.join(o.outDir, file));
    return { ...base, frames: r.frames, bytes: r.bytes,
      seconds: Math.round((Date.now() - t0) / 100) / 10 };
  } catch (e) {
    return { ...base, status: 'failed', error: (e as Error).message };
  }
}

export async function runBatch(o: BatchOptions): Promise<BatchResult> {
  const tpl = JSON.parse(fs.readFileSync(o.templateFile, 'utf8')) as unknown;
  const render = o.render ?? studioRender;
  fs.mkdirSync(o.outDir, { recursive: true });
  const rows: ManifestRow[] = [];
  const names = namesOf(o.rows);
  for (const [i, row] of o.rows.entries()) {
    const n = names[i] as string | BatchError;
    rows.push(typeof n === 'string'
      ? await one(o, tpl, row, i, n, render)
      : { index: i, id: `row-${i + 1}`, file: '', status: 'refused',
        error: n.message });
    // Written as each row ends: a batch that stops has its record.
    writeManifest(o.outDir, { ...buildManifest(
      path.basename(o.templateFile), placeholdersOf(tpl), rows),
    total: o.rows.length });
  }
  const manifest = buildManifest(path.basename(o.templateFile),
    placeholdersOf(tpl), rows);
  return { manifest, manifestFile: writeManifest(o.outDir, manifest) };
}
