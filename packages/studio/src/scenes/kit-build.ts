// Builds the two browser files a scene may load: the studio kit (from
// src/core and kit/) and Three.js (the version the 3D package pins,
// MIT, bundled from its local install, never fetched). Built once per
// process and served from memory.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
export const STUDIO_ROOT = path.resolve(here, '../..');
export const KIT_DIR = path.join(STUDIO_ROOT, 'kit');
export const FONT_DIR = path.join(STUDIO_ROOT, 'assets', 'fonts');
const THREE_DIR = path.join(STUDIO_ROOT, 'three-d');

export interface KitFiles {
  kit: string;
  three: string | null;
}

let cached: Promise<KitFiles> | null = null;

async function bundle(entry: string, dir: string, minify: boolean) {
  const r = await build({ stdin: { contents: entry, resolveDir: dir,
    loader: 'ts' }, bundle: true, format: 'iife', write: false,
  target: 'es2022', minify, logLevel: 'silent' });
  return r.outputFiles[0]?.text ?? '';
}

async function make(): Promise<KitFiles> {
  const kit = await bundle(`import '${path.join(KIT_DIR, 'studio-kit.ts')}'`,
    KIT_DIR, false);
  const haveThree = fs.existsSync(path.join(THREE_DIR, 'node_modules',
    'three'));
  const three = haveThree
    ? await bundle("import * as T from 'three'; "
      + '(window as any).THREE = T;', THREE_DIR, true) : null;
  return { kit, three };
}

export const kitFiles = (): Promise<KitFiles> => (cached ??= make().catch(
  (e: unknown) => {
    cached = null;
    throw e;
  }));

/** Font files the kit offers a scene at __kit/fonts/<name>. */
export function kitFont(name: string): Buffer | null {
  if (!/^[\w.-]+$/.test(name)) return null;
  const p = path.join(FONT_DIR, name);
  return fs.existsSync(p) ? fs.readFileSync(p) : null;
}
