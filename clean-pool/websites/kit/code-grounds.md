# A moving ground in the brand colours

Road: our `site-shaders`, three presets (grain, mesh, soft noise). It
falls back to a CSS gradient by itself and carries its own pause button.

```js grain.js
// a brand-coloured shader ground: our site-shaders
import { mount } from 'packages/site-shaders/src/runtime.ts';
const el = document.querySelector('canvas').parentElement;
document.querySelector('canvas').remove();
el.style.height = '100vh';
mount(el, { preset: 'mesh',
  colours: ['#0f3b36', '#c9a46a', '#7a2f22', '#10151c'] });
```
