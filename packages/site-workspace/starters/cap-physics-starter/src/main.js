// Wires the magnetic buttons, the cursor and the falling cards.
// The 3D pile is optional: see pile-example.js (needs a model and HDRI).
import { initCursor } from './lib/cursor.js';
import { magnetic } from './lib/magnetic.js';
import './cards.js';

initCursor();
for (const el of document.querySelectorAll('.mag')) {
  magnetic(el, el.querySelector('.lab'));
}
