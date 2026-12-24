# A word made of particles that flee the pointer

Road: our `particle-form` (canvas 2D, no library). The word is shaped at
build time; the page gets points only. Run once:
`node --import tsx word-make.js`.
The path to `packages/` assumes a folder two levels below the repository root.

```js word-make.js
// run once at build time: the word becomes plain data for the page
import fs from 'node:fs';
import { formFromWord }
  from '../../packages/particle-form/src/text.ts';
const shape = await formFromWord('الإمارات', { width: 800, height: 400 });
fs.writeFileSync(new URL('word.json', import.meta.url),
  JSON.stringify(shape, (_, v) => (ArrayBuffer.isView(v) ? [...v] : v)));
console.log(Object.keys(shape).join());
```

```js word.js
// Arabic formed from particles: our particle-form
import { mountParticleForm } from 'packages/particle-form/src/mount.ts';
import shape from './word.json';
document.body.style.background = '#14120e';
const c = document.querySelector('canvas');
mountParticleForm(c, shape, { colour: '#e9c887', label: 'الإمارات' });
// the package fixes the CSS size to the shape; give it back to the page
c.style.width = 'min(800px, 94vw)'; c.style.height = 'auto';
c.style.margin = '20vh auto 0';
```
