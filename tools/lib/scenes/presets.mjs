// The twenty scenes: each a short list of layers and heroes with its
// own light, fog and slow camera path. Original compositions.
import * as THREE from 'three';
import * as L from './layers.mjs';
import * as H from './heroes.mjs';

const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const hill = (a, s) => (x, z) => (L.fbm(x * s, z * s, 3) - 0.4) * a
  + Math.exp(-((x * x + z * z) / 900)) * a * 0.5;
const flat = () => 0;
const dune = (a) => (x, z) => (Math.sin(x * 0.05 + L.fbm(x * 0.02, z * 0.02,
  4) * 6) * 0.5 + 0.5) * a + L.fbm(x * 0.03, z * 0.03, 5) * a * 0.4;
const crater = (x, z) => L.fbm(x * 0.03, z * 0.03, 6) * 3
  - 4 * Math.exp(-(((x - 20) ** 2 + (z + 10) ** 2) / 500));
const COOL = { top: '#2c5fa8', mid: '#9cc7ee', low: '#dfeaf2' };
const DUSK = { top: '#5a4a9a', mid: '#e8a0c0', low: '#f2c8d0' };

const mk = (id, cam, build, o = {}) => ({ id, cam, build, fog: o.fog,
  bg: o.bg ?? '#000', exposure: o.exposure ?? 1 });

export const SCENES = [
  mk('lunar-basin', { p: [0, 3, 14], l: [0, 2, 0], g: 0.15 }, (S) => {
    S.add(L.sky({ top: '#04060c', mid: '#0a1018', low: '#12161c',
      sun: [0.6, 0.35, -0.7], sunCol: '#e8f0ff' }));
    S.add(L.ground({ size: 200, h: crater, col: (h) => (h > 1 ? '#8a8f96'
      : '#6a6f76'), rough: 1 }));
    S.add(at(H.planet(9, '#2a5aa0', '#e8f0f8'), -14, 14, -45));
    S.add(at(H.glassSphere(2.2), 2, 2.4, -2));
    S.add(L.lights({ sun: '#eef4ff', k: 3, at: [30, 40, 20], fill: 0.25 }));
  }),
  mk('meadow-swell', { p: [0, 2.2, 18], l: [0, 3, -8], g: 0.2 }, (S) => {
    S.add(L.sky({ ...COOL, cloud: 0.5, sun: [0.3, 0.5, -1] }));
    const h = hill(8, 0.02);
    S.add(L.ground({ size: 260, h, col: (y) => (y > 6 ? '#79a84a'
      : '#4e8a34') }));
    S.add(L.grass({ size: 120, h, count: 60000, colour: '#4a9a2a',
      tall: 1.4 }));
    S.add(L.lights({}));
  }, { fog: ['#b8d8f0', 40, 200] }),
  mk('morpho', { p: [0, 0, 8], l: [0, 0, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#05030f', mid: '#0a0620', low: '#120a2c' }));
    S.add(H.butterfly(14000));
  }),
  mk('night-arch', { p: [0, 3, 16], l: [0, 3, 0], g: 0.12 }, (S) => {
    S.add(L.sky({ top: '#1a1040', mid: '#4a2a80', low: '#8a5aa8',
      sun: [0, 0.1, -1], sunCol: '#ffc8ff' }));
    S.add(L.water({ size: 400, tint: '#6a5a9a', veil: '#10082a', veilA: 0.4,
      rings: 5, ringAt: [0, 0.03, 0], ringMax: 14 }));
    S.add(at(H.arch(3.6), 0, 0.2, 0));
    S.add(L.lights({ sun: '#c8a0ff', k: 1.5, fill: 0.5 }));
  }, { fog: ['#2a1a50', 30, 180] }),
  mk('orbital-vanguard', { p: [0, 1, 14], l: [0, 0, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#000', mid: '#02030a', low: '#04060e' }));
    S.add(at(H.planet(60, '#2a62b0', '#f2f6fa'), 0, -66, -20));
    S.add(at(H.station(), 0, 2, 0));
    S.add(L.lights({ sun: '#fff6e0', k: 3, at: [30, 20, 30], fill: 0.2 }));
  }),
  mk('origami-range', { p: [0, 7, 30], l: [0, 6, 0], g: 0.12 }, (S) => {
    S.add(L.sky({ top: '#f2d8c8', mid: '#f8e8d8', low: '#fff4e8' }));
    S.add(L.ground({ size: 220, seg: 48, flat: true, h: (x, z) => Math.abs(
      L.fbm(x * 0.03, z * 0.03, 8) - 0.5) * 36, col: (y) => (y > 9
      ? '#f0e8dc' : y > 4 ? '#d8826a' : '#b85a48') }));
    const sun = new THREE.Mesh(new THREE.CircleGeometry(7, 48),
      new THREE.MeshBasicMaterial({ color: '#f06848' }));
    S.add(at(sun, 8, 22, -90));
    S.add(L.lights({}));
  }, { fog: ['#f8e8d8', 60, 220] }),
  mk('pearl-chamber', { p: [0, 1.4, 5.2], l: [0, 0.6, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#0a0a10', mid: '#14141c', low: '#1a1a22' }));
    S.add(L.ground({ size: 30, h: (x, z) => L.fbm(x * 0.9, z * 0.9, 2) * 0.4,
      col: () => '#1a1a1e', rough: 0.7 }));
    S.add(at(H.pearl(0.7, '#fff2dc'), 0, 0.9, 0));
    const stones = new THREE.MeshStandardMaterial({ color: '#2a2a2e',
      roughness: 0.8 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.28;
      const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4
        + (i % 3) * 0.12, 1), stones);
      S.add(at(r, Math.cos(a) * 1.5, 0.2, Math.sin(a) * 1.5));
    }
    const l = new THREE.PointLight('#ffe8c8', 14, 12);
    S.add(at(l, 0, 1.2, 0.6));
  }, { fog: ['#101014', 3, 14] }),
  mk('prism-vault', { p: [0, 2.2, 10], l: [0, 2, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#0a0a0e', mid: '#101014', low: '#141418' }));
    S.add(at(H.hall({ w: 12, h: 11, d: 28, columns: 4 }), 0, 0, -4));
    S.add(L.water({ size: 40, tint: '#303846', veil: '#05070c', veilA: 0.6 }));
    S.add(at(H.crystal(0.9), 0, 1.8, 0));
    S.add(at(H.beam({ h: 12, a: 0.5 }), 1, 6, 0));
    S.add(L.lights({ sun: '#fff0d8', k: 1.4, fill: 0.3 }));
  }, { fog: ['#0a0a0e', 10, 40] }),
  mk('projection-hall', { p: [0, 2, 12], l: [0, 3, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#101018', mid: '#16161e', low: '#1c1c24' }));
    S.add(at(H.hall({ w: 16, h: 9, d: 32, col: '#6a6a6c' }), 0, 0, -6));
    S.add(L.water({ size: 60, tint: '#808090', veil: '#101018',
      veilA: 0.35 }));
    S.add(at(H.nebula(9, 5), 0, 3.4, -2));
    S.add(L.lights({ sun: '#c0a0ff', k: 0.8, fill: 0.4 }));
  }, { fog: ['#14141c', 12, 50] }),
  mk('public-transport-manager', { p: [0, 9, 14], l: [0, 0, 0], g: 0.1 },
    (S) => {
      S.add(L.sky({ top: '#060d14', mid: '#0a1822', low: '#0e2230' }));
      S.add(H.commandMap(160, '#3dd6c6'));
      S.add(at(H.ring(7, 0.03, '#3dd6c6'), 0, 0.05, 0));
      S.children[S.children.length - 1].rotation.x = Math.PI / 2;
    }),
  mk('ripple-garden', { p: [0, 2.5, 14], l: [0, 2, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#7a8ac0', mid: '#f0b8c8', low: '#fbe4d8',
      cloud: 0.6, cloudCol: '#ffd8d8', sun: [0, 0.08, -1] }));
    S.add(L.water({ size: 500, tint: '#d8d0e0', veil: '#8a7aa0',
      veilA: 0.18, rings: 6, ringMax: 16 }));
    S.add(at(H.pearl(0.9), 0, 0.9, 0));
    S.add(L.lights({ sun: '#ffd8c0', k: 1.8 }));
  }, { fog: ['#f4d4d4', 40, 260] }),
  mk('salt-mirror', { p: [0, 2.4, 12], l: [0, 2, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ ...DUSK, cloud: 0.7, cloudCol: '#ffc8d8',
      sun: [0.2, 0.1, -1], sunCol: '#ffb8a0' }));
    S.add(L.water({ size: 600, tint: '#e8d8f0', veil: '#a888b8',
      veilA: 0.12 }));
    S.add(at(H.chromeSphere(2), -5, 2, -3));
    S.add(at(H.chromeSphere(1.3), 6, 1.3, -10));
    S.add(at(H.chromeSphere(0.5), 2, 0.5, -22));
    S.add(L.lights({ sun: '#ffd0c0', k: 1.4 }));
  }, { fog: ['#e8c0d8', 60, 300] }),
  mk('satin-halo', { p: [0, 2, 12], l: [0, 2.5, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#e8e4dc', mid: '#f0ece4', low: '#f6f2ea' }));
    S.add(L.water({ size: 200, tint: '#f0ece6', veil: '#d8d0c4',
      veilA: 0.15 }));
    S.add(at(H.ring(2.6, 0.12, '#fffaf0'), 0, 2.8, 0));
    S.add(L.lights({ sun: '#fff6e8', k: 1.6 }));
  }, { fog: ['#f2eee6', 30, 140] }),
  mk('signal-hill', { p: [0, 3, 22], l: [0, 4, 0], g: 0.15 }, (S) => {
    S.add(L.sky({ ...COOL, cloud: 0.35 }));
    const h = hill(10, 0.02);
    S.add(L.ground({ size: 300, h, col: (y) => (y > 9 ? '#e8eef2'
      : '#5a9a3a') }));
    S.add(L.grass({ size: 70, h, count: 30000, colour: '#5aa030' }));
    S.add(at(H.dish(), 0, h(0, 0) + 0.2, 0));
    S.add(L.lights({}));
  }, { fog: ['#c8dcee', 50, 240] }),
  mk('silk-canyon', { p: [0, 2.2, 12], l: [0, 4, -6], g: 0.12 }, (S) => {
    S.add(L.sky({ top: '#a8c8e8', mid: '#e8d8c8', low: '#f0c898' }));
    S.add(L.ground({ size: 120, seg: 200, h: (x, z) => Math.pow(Math.abs(x)
      * 0.18, 2.4) * 2.4 + L.fbm(x * 0.2, z * 0.1, 7) * 2, col: (y) => (
      y > 5 ? '#e0a074' : '#c47a58') }));
    S.add(L.water({ size: 60, tint: '#b8a8a0', veil: '#503028',
      veilA: 0.3, y: 0.2 }));
    S.add(at(H.beam({ h: 14, col: '#ffe8c0', a: 0.7 }), 1.5, 7, -4));
    S.add(L.lights({ sun: '#ffd8a8', k: 1.8 }));
  }, { fog: ['#e8c8a8', 12, 70] }),
  mk('solar-atlas', { p: [0, 4, 20], l: [0, 3, -4], g: 0.12 }, (S) => {
    S.add(L.sky({ top: '#e88a4a', mid: '#f4b078', low: '#fadcb4',
      sun: [0, 0.05, -1], sunCol: '#ffd090' }));
    S.add(L.ground({ size: 400, h: dune(8), col: (y) => (y > 6 ? '#f2dcb8'
      : '#e0bc90') }));
    S.add(L.lights({ sun: '#ffc890', k: 2 }));
  }, { fog: ['#f0b888', 30, 220] }),
  mk('still-meridian', { p: [0, 2.5, 14], l: [0, 2, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#a8c0e0', mid: '#f4d8d0', low: '#fbeee4',
      cloud: 0.3 }));
    S.add(L.water({ size: 500, tint: '#e0e4ee', veil: '#98a8c0',
      veilA: 0.1 }));
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 0.5),
      new THREE.MeshPhysicalMaterial({ color: '#e8f0ff', roughness: 0.5,
        transmission: 0.6, thickness: 1, transparent: true }));
    S.add(at(slab, 0, 2, 0));
    for (const [x, z, s] of [[-8, -6, 3], [9, -12, 4]]) {
      S.add(at(new THREE.Mesh(new THREE.SphereGeometry(s, 32, 12, 0,
        6.28, 0, 1.2), new THREE.MeshStandardMaterial({ color: '#f0e4d0',
        roughness: 0.7 })), x, 0, z));
    }
    S.add(L.lights({ sun: '#fff0e0', k: 1.6 }));
  }, { fog: ['#f4e4dc', 40, 240] }),
  mk('sublevel-seven', { p: [0, 1.8, 13], l: [0, 4, -8], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#080808', mid: '#0c0c0c', low: '#101010' }));
    S.add(at(H.hall({ w: 12, h: 16, d: 34, levels: 4, door: true,
      col: '#4a4743' }), 0, 0, -4));
    S.add(L.ground({ size: 60, h: flat, col: () => '#2a2926', rough: 0.9 }));
    S.add(at(H.beam({ h: 16, col: '#fff0d0', a: 0.6, bottom: 3 }), 0.5, 8,
      -2));
    for (const x of [-5, 5]) {
      const l = new THREE.PointLight('#ffe8c0', 22, 14);
      S.add(at(l, x, 3, -10));
    }
    S.add(new THREE.AmbientLight('#403a34', 0.9));
  }, { fog: ['#14120f', 8, 44] }),
  mk('valle-volcanico', { p: [0, 5, 28], l: [0, 4, 0], g: 0.12 }, (S) => {
    S.add(L.sky({ top: '#3a2a4a', mid: '#c0704a', low: '#f0a860',
      cloud: 0.6, cloudCol: '#a07058', sun: [0.1, 0.12, -1],
      sunCol: '#ffb060' }));
    S.add(L.ground({ size: 260, seg: 220, h: (x, z) => Math.abs(L.fbm(x
      * 0.03, z * 0.03, 11) - 0.5) * 30 - Math.exp(-((x * x + z * z)
      / 700)) * 10, col: (y, s) => (y < -1.5 ? '#ff6a1a' : s > 0.4
      ? '#2a2420' : '#403630'), rough: 0.8 }));
    S.add(L.lights({ sun: '#ffa060', k: 1.6, sky: '#a06a50' }));
    S.add(at(new THREE.PointLight('#ff6a1a', 120, 50), 0, 2, 0));
  }, { fog: ['#c88058', 30, 170] }),
  mk('vantra-facility-os', { p: [0, 8, 12], l: [0, 0, 0], g: 0.1 }, (S) => {
    S.add(L.sky({ top: '#0a1218', mid: '#102028', low: '#16303a' }));
    S.add(H.commandMap(90, '#7af0d0'));
    for (let i = 0; i < 6; i++) {
      const room = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 2.4),
        new THREE.MeshStandardMaterial({ color: '#1c3a44', roughness: 0.5,
          emissive: '#0a2a30' }));
      S.add(at(room, -7.5 + (i % 3) * 7.5, 0.3, i < 3 ? -3 : 3));
    }
    S.add(L.lights({ sun: '#a0f0e0', k: 1.4 }));
  }),
];

export const SCENE_IDS = SCENES.map((s) => s.id);
