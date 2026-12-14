// The 3D world, loaded lazily after the text has painted.
import {
  Color, CylinderGeometry, DirectionalLight, Fog, Group, HalfFloatType,
  HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping,
  PerspectiveCamera, PMREMGenerator, PointLight, Raycaster, Scene, Vector2,
  Vector3, WebGLRenderTarget, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from
  'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from
  'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from
  'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ringLayout } from '../layout.js';
import { C, ghostSet, liveSet, mirrorSet, setFocus } from './materials.js';
import { buildForm } from './forms.js';
import {
  makeCore, makeDust, makeFloor, makeLink, makePool, makeSparks,
} from './world.js';
import { buildPath, sampleShift } from './camera.js';

// Tone mapping and the encode pass both bend a clear colour; these
// values come out as the ink of the palette (#10151c) on screen.
const CLEAR_RT = new Color().setRGB(0.00228, 0.00268, 0.0033);

const QUALITY = {
  high: { dpr: 2, dust: 1200, sparks: 70, bloom: 0.5, mirror: true },
  mid: { dpr: 1.5, dust: 500, sparks: 40, bloom: 0.35, mirror: true },
  low: { dpr: 1, dust: 200, sparks: 18, bloom: 0, mirror: false },
};

export function createWorld(opts) {
  const { canvas, tagsEl, sectors, rtl, names, force } = opts;
  let level = opts.quality || 'mid';
  let q = QUALITY[level];
  const renderer = new WebGLRenderer({
    canvas, antialias: true, powerPreference: 'high-performance',
  });
  renderer.setClearColor(C.ink, 1);
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  scene.environment = new PMREMGenerator(renderer)
    .fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.fog = new Fog(C.ink, 24, 48);
  const time = { value: 0 };
  const camera = new PerspectiveCamera(38, 1, 0.1, 120);

  scene.add(new HemisphereLight(0xaeb7c4, 0x10151c, 0.9));
  const key = new DirectionalLight(0xf4f6f8, 1.4);
  key.position.set(-6, 12, 9);
  const rim = new DirectionalLight(0xaeb7c4, 1.1);
  rim.position.set(7, 5, -9);
  scene.add(key, rim);

  const layout = ringLayout(sectors, rtl).map((p, i) => ({
    ...p, form: sectors[i].form, status: sectors[i].status }));
  layout.live = sectors.filter((s) => s.status === 'live').length;
  const core = makeCore();
  scene.add(makeFloor(time), core);
  const items = sectors.map((s, i) => {
    const p = layout[i];
    const live = s.status === 'live';
    const mats = live ? liveSet() : ghostSet(time);
    const { group, tick } = buildForm(s.form, mats);
    let mirror = null;
    if (live && q.mirror) {
      mirror = buildForm(s.form, mirrorSet());
      mirror.group.scale.y = -1;
      mirror.group.position.y = -0.04;
    }
    const holder = new Group();
    holder.position.set(p.x, 0, p.z);
    holder.rotation.y = Math.atan2(p.x, p.z);
    holder.add(group);
    if (mirror) holder.add(mirror.group);
    const link = makeLink(p, live, time);
    const hit = new Mesh(new CylinderGeometry(1.9, 1.9, 4.2, 10),
      new MeshBasicMaterial({ visible: false }));
    hit.position.y = 2.1;
    hit.userData.id = s.id;
    if (live) holder.add(hit); // coming soon: no hover, no click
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
    el.dir = rtl ? 'rtl' : 'ltr';
    el.innerHTML = `<b></b><em></em>`;
    el.firstChild.textContent = names[s.id];
    el.lastChild.textContent = opts.chips[s.status];
    tagsEl.append(el);
    return { s, p, mats, tick, mirror, link, hit, extra, el, focus: 0,
      hot: 0 };
  });
  const dust = makeDust(q.dust, time);
  scene.add(dust);

  const bloomOn = q.bloom > 0;
  const composer = new EffectComposer(renderer, new WebGLRenderTarget(1, 1, {
    type: HalfFloatType, samples: level === 'high' ? 4 : 2 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), q.bloom, 0.6, 0.93);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  let split = true;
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
    composer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr, 1.25));
    composer.setSize(w, h);
    bloom.strength = q.bloom;
    split = opts.isSplit();
    camera.aspect = w / h;
    camera.fov = split ? 40 : 56;
    path = buildPath(layout, split, rtl);
    camera.updateProjectionMatrix();
  }

  function applyView() {
    const sy = size.h * sampleShift(path.shiftY, f);
    camera.setViewOffset(size.w, size.h, 0, -sy, size.w, size.h);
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
    const blockers = [...document.querySelectorAll('.hero-copy, .card')]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.bottom > 0 && r.top < innerHeight);
    const box = canvas.getBoundingClientRect();
    const placed = [];
    const order = [...items].sort((a, b) => b.focus - a.focus);
    const wide = size.w > 760, pad = 8;
    order.forEach((it) => {
      v.set(it.p.x, 4.7, it.p.z).project(camera);
      let x = (v.x * 0.5 + 0.5) * size.w;
      let y = (-v.y * 0.5 + 0.5) * size.h;
      const w = it.el.offsetWidth || 150;
      const near = v.z < 1 && x > -size.w * 0.1 && x < size.w * 1.1
        && y > 50 && y < size.h + 20;
      const lo = pad + w / 2;
      x = Math.min(Math.max(x, lo), Math.max(lo, size.w - lo));
      y = Math.min(Math.max(y, 74), size.h - 40);
      const mk = (yy) => ({ l: box.left + x - w / 2, r: box.left + x + w / 2,
        t: box.top + yy - 18, b: box.top + yy + 18 });
      const clash = (r) => blockers.some((o) => r.l < o.right + 10
        && r.r > o.left - 10 && r.t < o.bottom + 6 && r.b > o.top - 6)
        || placed.some((o) => r.l < o.r + 8 && r.r > o.l - 8
        && r.t < o.b + 4 && r.b > o.t - 4);
      let show = near && (wide || it.focus > 0.5) && f < path.count - 1.5;
      let r = mk(y);
      if (show && clash(r)) {
        const steps = [30, -30, 60, -60, 90, -90];
        const dy = steps.find((d) => y + d > 74 && y + d < size.h - 40
          && !clash(mk(y + d)));
        if (dy === undefined) show = false;
        else { y += dy; r = mk(y); }
      }
      if (show) placed.push(r);
      it.el.style.transform = `translate(${(x - w / 2).toFixed(1)}px,`
        + `${y.toFixed(1)}px)`;
      it.el.classList.toggle('on', show);
      it.el.classList.toggle('hot', it.hot > 0.5 || it.focus > 0.6);
    });
  }
  function pick() {
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(items.filter((i) => i.s.status === 'live')
      .map((i) => i.hit), false)[0];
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
      const stop = it.s.status === 'live' ? i + 1 : layout.live + 1;
      const goal = Math.max(0, 1 - Math.abs(f - stop));
      it.focus += (goal - it.focus) * (1 - Math.exp(-dt * 4));
      it.hot += ((hovered === it.s.id ? 1 : 0) - it.hot) * 0.15;
      const e = Math.min(1, it.focus + it.hot * 0.8);
      setFocus(it.mats, e);
      it.tick(t + i * 1.7, e);
      if (it.mirror) it.mirror.tick(t + i * 1.7, e);
      it.link.material.uniforms.uFocus.value = e;
      if (it.extra.length) {
        const [pool, light, sparks] = it.extra;
        pool.material.uniforms.uI.value = 0.25 + e * 0.85;
        light.intensity = 1 + e * 5;
        sparks.material.uniforms.uAlpha.value = 0.35 + e * 0.65;
      }
    });
    core.userData.tick(t);
    if (bloomOn && level !== 'low') {
      // render targets get the clear colour encoded once too often
      renderer.setClearColor(CLEAR_RT, 1);
      composer.render(dt);
    } else {
      renderer.setClearColor(C.ink, 1);
      renderer.render(scene, camera);
    }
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
