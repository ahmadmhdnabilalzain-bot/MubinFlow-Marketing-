// The page the renderer loads: shell, fonts, data and the bundled
// runtime. Everything is a local file; nothing is fetched.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import type { Prepared } from './scene';

const here = path.dirname(fileURLToPath(import.meta.url));

export async function bundleRuntime(): Promise<string> {
  const r = await build({
    entryPoints: [path.join(here, 'runtime.ts')], bundle: true,
    format: 'iife', write: false, target: 'es2022', minify: false,
    logLevel: 'silent',
  });
  return r.outputFiles[0]?.text ?? '';
}

/** The staged name of a font: its whole path, so that two files called
 * alike in different folders stay two files. */
export const stagedFont = (file: string): string =>
  file.replace(/[^\w.-]+/g, '_').slice(-200);

export function pageHtml(pre: Prepared, script: string): string {
  const c = pre.composition;
  const faces = c.fonts.map((f) => `@font-face{font-family:"studio-${f.id}";`
    + `src:url("fonts/${stagedFont(f.file)}");font-weight:${f.weight};}`);
  const data = JSON.stringify(pre).replace(/</g, '\\u003c');
  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>
${faces.join('\n')}
html,body{margin:0;padding:0;background:#000;overflow:hidden;}
#root{position:relative;width:${c.canvas.width}px;`
    + `height:${c.canvas.height}px;overflow:hidden;background:#000;`
    + `text-rendering:geometricPrecision;font-kerning:normal;}
</style></head><body><div id="root"></div>
<script>window.__DATA=${data};</script>
<script>${script.replace(/<\/script/gi, '<\\/script')}</script>
</body></html>`;
}
