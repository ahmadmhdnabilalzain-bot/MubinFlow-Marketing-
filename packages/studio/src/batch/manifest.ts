// The record of a batch: one entry per row, in the order given.
import fs from 'node:fs';
import path from 'node:path';

export type RowStatus = 'done' | 'refused' | 'failed';

export interface ManifestRow {
  index: number;
  id: string;
  /** The file this row gives (also when it failed: where it would be). */
  file: string;
  status: RowStatus;
  frames?: number;
  bytes?: number;
  seconds?: number;
  /** Why a row was refused or failed, in words. */
  error?: string;
}

export interface Manifest {
  template: string;
  placeholders: string[];
  total: number;
  done: number;
  refused: number;
  failed: number;
  rows: ManifestRow[];
}

export function buildManifest(template: string, placeholders: string[],
  rows: ManifestRow[]): Manifest {
  const n = (s: RowStatus): number =>
    rows.filter((r) => r.status === s).length;
  return { template, placeholders, total: rows.length, done: n('done'),
    refused: n('refused'), failed: n('failed'), rows };
}

export function writeManifest(dir: string, m: Manifest): string {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'manifest.json');
  fs.writeFileSync(file, `${JSON.stringify(m, null, 2)}\n`);
  return file;
}
