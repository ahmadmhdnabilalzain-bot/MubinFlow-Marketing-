// A fixed frame of an effect: node --import tsx frame.mjs <name> <out>
import fs from 'node:fs';
const [name, out, w = '420', h = '690', t = '2.5'] = process.argv.slice(2);
const m = await import('../../packages/site-shaders/src/index.ts');
const s = m.MARKETING_DEMOS.find((d) => d.name === name);
const f = await m.renderFrame(name, s.hexes, { w: +w, h: +h }, +t, {});
fs.writeFileSync(out, Buffer.from(f.rgba));
console.log(f.width, f.height, f.rgba.length);
