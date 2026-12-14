// Same object, two framings: desktop right-hand stage, portrait top band.
import { mountHero } from '../lib/hero-scene.js';
import { note } from '../lib/run.js';

const canvas = document.getElementById('c');
const { px, tier } = await mountHero(canvas);
const w = canvas.clientWidth, h = canvas.clientHeight;
const copy = document.querySelector('.copy').getBoundingClientRect();
const clear = px.top >= copy.bottom - 2 || px.left >= copy.right - 2;
const inside = px.left >= 0 && px.right <= w && px.top >= 0 && px.bottom <= h;
document.body.dataset.ok = String(clear && inside);
note(`${tier.name} | cropped ${!inside} | under text ${!clear}`);
