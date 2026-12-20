// Builds one contact sheet per variant from the shot folders, using
// the browser (no image library needed): shots/sheets/<variant>.png
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { launch, OUT } from './lib.mjs';

const STEPS = ['1-home', '2-go-0', '2-go-1', '2-go-2', '3-work'];
mkdirSync(`${OUT}sheets`, { recursive: true });
const b = await launch();
for (const v of ['vt', 'taxi', 'astro', 'next']) {
  const cells = [];
  for (const size of ['desk', 'phone']) {
    for (const s of STEPS) {
      const f = `${OUT}${v}/${size}-${s}.png`;
      if (!existsSync(f)) continue;
      const uri = `data:image/png;base64,${readFileSync(f, 'base64')}`;
      cells.push(`<img class="${size}" src="${uri}">`);
    }
  }
  const p = await b.newPage({ viewport: { width: 1800, height: 700 } });
  await p.setContent(`<style>body{margin:0;background:#08080a;display:flex;
    flex-wrap:wrap;gap:4px}img.desk{width:356px}img.phone{height:300px}
    </style>${cells.join('')}`);
  await p.screenshot({ path: `${OUT}sheets/${v}.png`, fullPage: true });
}
await b.close();
