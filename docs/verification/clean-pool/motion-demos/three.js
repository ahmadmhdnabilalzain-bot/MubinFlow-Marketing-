import * as T from 'three';
import { animate } from 'motion';
const r = new T.WebGLRenderer({ canvas: c, antialias: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T.Scene();
scene.background = new T.Color('#14110f');
const cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
const sun = new T.DirectionalLight('#fff2dd', 3);
sun.position.set(2, 4, 3);
scene.add(sun, new T.HemisphereLight('#8899aa', '#221a12', 1));
// stand-in box: on a site it is the client's own model
const thing = new T.Mesh(new T.BoxGeometry(1, 1.6, 0.6),
  new T.MeshStandardMaterial({ color: '#b07a3c', roughness: 0.4 }));
scene.add(thing);
const view = { turn: 0, dist: 6 };
function draw() {
  const { clientWidth: w, clientHeight: h } = c;
  r.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  cam.position.set(Math.sin(view.turn) * view.dist, 0.6,
    Math.cos(view.turn) * view.dist);
  cam.lookAt(0, 0, 0);
  r.render(scene, cam);
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let run;
function go(turn, on) {
  a.setAttribute('aria-pressed', on === a);
  b.setAttribute('aria-pressed', on === b);
  run?.stop();
  run = animate(view, { turn, dist: turn ? 5 : 6 }, calm ? { duration: 0 }
    : { type: 'spring', bounce: 0.15, duration: 1.2, onUpdate: draw });
  if (calm) run.then(draw);
}
a.onclick = () => go(0, a);
b.onclick = () => go(1.2, b);
addEventListener('resize', draw);
draw();
