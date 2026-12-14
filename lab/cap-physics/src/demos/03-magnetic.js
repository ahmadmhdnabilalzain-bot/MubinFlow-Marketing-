import { initCursor } from '../lib/cursor.js';
import { magnetic } from '../lib/magnetic.js';

initCursor();
for (const el of document.querySelectorAll('.mag')) {
  magnetic(el, el.querySelector('.lab'));
}
window.__ready = true;
