// The 3D world. Loaded lazily, after the text has painted.
import {
  Color, CylinderGeometry, DirectionalLight, Fog, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, PerspectiveCamera, PointLight, Raycaster, Scene,
  Vector2, Vector3, WebGLRenderer,
} from 'three';
import { ringLayout } from '../layout.js';
import { C, ghostSet, liveSet, setFocus } from './materials.js';
import { buildForm } from './forms.js';
import {
  makeCore, makeDust, makeFloor, makeLink, makePool, makeSparks,
} from './world.js';
import { buildPath, sampleShift } from './camera.js';

const QUALITY = {
  high: { dpr: 2, dust: 1400, sparks: 70 },
  mid: { dpr: 1.5, dust: 600, sparks: 40 },
  low: { dpr: 1, dust: 220, sparks: 18 },
};

export function createWorld(opts) {
  const { canvas, tagsEl, sectors, rtl, names, force } = opts;
  let level = opts.quality || 'mid';
  let q = QUALITY[level];
  const renderer = new WebGLRenderer({
    canvas, antialias: true, powerPreference: 'high-performance',
  });
  renderer.setClearColor(C.ink, 1);
  const scene = new Scene();
  scene.fog = new Fog(C.ink, 24, 48);
  const time = { value: 0 };
  const camera = new PerspectiveCamera(38, 1, 0.1, 120);

  scene.add(new HemisphereLight(0xaeb7c4, 0x10151c, 0.9));
  const key = new DirectionalLight(0xf4f6f8, 1.4);
  key.position.set(-6, 12, 9);
  const rim = new DirectionalLight(0xaeb7c4, 1.1);
  rim.position.set(7, 5, -9);
  scene.add(key, rim);

  const layout = ringLayout(sectors, rtl);
  layout.live = sectors.filter((s) => s.status === 'live').length;
  const core = makeCore();
  scene.add(makeFloor(time), core);
  const items = sectors.map((s, i) => {
    const p = layout[i];
    const live = s.status === 'live';
    const mats = live ? liveSet() : ghostSet(time);
    const { group, tick } = buildForm(s.form, mats);
    const holder = new Group();
    holder.position.set(p.x, 0, p.z);
    holder.rotation.y = Math.atan2(p.x, p.z);
    holder.add(group);
    const link = makeLink(p, live, time);
    const hit = new Mesh(new CylinderGeometry(1.9, 1.9, 4.2, 10),
      new MeshBasicMaterial({ visible: false }));
    hit.position.y = 2.1;
    hit.userData.id = s.id;
    holder.add(hit);
    scene.add(holder, link);
    const extra = [];
    if (live) {
      const pool = makePool(p.x, p.z);
      const light = new PointLight(C.mark, 0, 11, 1.6);
      light.position.set(p.x * 1.1, 3.4, p.z * 1.1);
      const sparks = makeSparks(q.sparks, p.x, p.z, time);
      scene.add(pool, light, sparks);
      extra.push(pool, light, sparks);
    }
    const el = document.createElement('div');
    el.className = `tag ${s.status}`;
    el.textContent = names[s.id];
    tagsEl.append(el);
    return { s, p, mats, tick, link, hit, extra, el, focus: 0, hot: 0 };
  });
  const dust = makeDust(q.dust, time);
  scene.add(dust);

  let path = null;
  let progress = 0;
  let size = { w: 1, h: 1 };
  const look = new Vector3();
  const camPos = new Vector3();
  const pointer = new Vector2();
  const smooth = new Vector2();
  let f = 0;
  let active = true;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let slow = 0;
  let frames = 0;
  const ray = new Raycaster();
  let hovered = null;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    size = { w, h };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.85 ? 56 : 38;
    path = buildPath(layout, w / h, rtl);
    camera.updateProjectionMatrix();
  }

  function applyView() {
    const wide = size.w / size.h >= 0.85;
    const sx = wide ? size.w * 0.2 * (rtl ? -1 : 1) : 0;
    const sy = size.h * sampleShift(path.shiftY, f);
    camera.setViewOffset(size.w, size.h, -sx, -sy, size.w, size.h);
  }

  function updateCamera(dt, t) {
    const u = Math.min(Math.max(f / (path.count - 1), 0), 1);
    path.pos.getPoint(u, camPos);
    path.look.getPoint(u, look);
    const sway = Math.max(0, 1 - f) * Math.sin(t * 0.18) * 1.1;
    camPos.x += smooth.x * 0.9 + sway;
    camPos.y += smooth.y * 0.5;
    camera.position.copy(camPos);
    camera.lookAt(look);
    applyView();
  }

  function updateTags() {
    const v = new Vector3();
    const r = f < 0.7 && opts.avoid ? opts.avoid().getBoundingClientRect()
      : null;
    items.forEach((it) => {
      v.set(it.p.x, 4.6, it.p.z).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.w;
      const y = (-v.y * 0.5 + 0.5) * size.h;
      const inView = v.z < 1 && x > 20 && x < size.w - 80
        && y > 80 && y < size.h - 20;
      const wide = size.w > 760;
      const hidden = r && x > r.left - 30 && x < r.right
        && y > r.top - 30 && y < r.bottom;
      const show = inView && !hidden && (wide || it.focus > 0.5)
        && f < path.count - 1.5;
      const off = rtl ? -it.el.offsetWidth : 0;
      it.el.style.transform = `translate(${(x + off).toFixed(1)}px,`
        + `${y.toFixed(1)}px)`;
      it.el.classList.toggle('on', show);
      it.el.classList.toggle('hot', it.hot > 0.5);
    });
  }

  function pick() {
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(items.map((i) => i.hit), false)[0];
    hovered = hit ? hit.object.userData.id : null;
    canvas.parentElement.style.cursor = hovered ? 'pointer' : '';
  }

  function governor(dt) {
    frames += 1;
    if (frames < 20 || force) return;
    slow += dt > 0.05 ? 1 : 0;
    if (frames % 90 === 0) {
      const bad = slow > 45;
      slow = 0;
      if (bad && level !== 'low') {
        level = level === 'high' ? 'mid' : 'low';
        q = QUALITY[level];
        dust.material.uniforms.uAlpha.value *= 0.7;
        resize();
      } else if (bad) opts.onFail('slow');
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!active) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    time.value += dt;
    const t = time.value;
    smooth.lerp(pointer, 1 - Math.exp(-dt * 3));
    f += (progress - f) * (1 - Math.exp(-dt * 5.5));
    updateCamera(dt, t);
    if (opts.pickable) pick();
    items.forEach((it, i) => {
      const goal = Math.max(0, 1 - Math.abs(f - (i + 1)));
      it.focus += (goal - it.focus) * (1 - Math.exp(-dt * 4));
      it.hot += ((hovered === it.s.id ? 1 : 0) - it.hot) * 0.15;
      const e = Math.min(1, it.focus + it.hot * 0.8);
      setFocus(it.mats, e);
      it.tick(t + i * 1.7, e);
      it.link.material.uniforms.uFocus.value = e;
      if (it.extra.length) {
        const [pool, light, sparks] = it.extra;
        pool.material.uniforms.uI.value = 0.25 + e * 0.85;
        light.intensity = 1 + e * 5;
        sparks.material.uniforms.uAlpha.value = 0.35 + e * 0.65;
      }
    });
    core.userData.tick(t);
    renderer.render(scene, camera);
    updateTags();
    governor(dt);
    if (frames === 3) opts.onReady();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    opts.onFail('context-lost');
  });

  return {
    start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    },
    setProgress(v) { progress = v; },
    setPointer(x, y) { pointer.set(x, y); },
    setActive(v) { active = v; if (v) last = performance.now(); },
    hovered: () => hovered,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
