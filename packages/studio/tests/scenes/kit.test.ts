// The kit: camera, words, and the files the page may load.
import { describe, expect, it } from 'vitest';
import { camera, stepResponse } from '../../kit/camera';
import { hasArabic, splitText, wordStarts } from '../../kit/words';
import { renderScene } from '../../src/scenes';
import { page, scene, skipReason, tmp } from './helpers';

describe('the camera', () => {
  const c = camera({ x: 0, y: 0, zoom: 1 }, [
    { at: 1, to: { x: 100, zoom: 4 }, w: 10, z: 1 },
    { at: 4, to: { zoom: 1 }, w: 10, z: 1 }]);

  it('is at its start before the first move and at rest after', () => {
    expect(c.at(0)).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(c.at(3.9).zoom).toBeCloseTo(4, 3);
    expect(c.at(3.9).x).toBeCloseTo(100, 3);
    expect(c.at(9).zoom).toBeCloseTo(1, 3);
  });

  it('carries zoom in its logarithm: halfway is 2x, not 2.5x', () => {
    let t = 1;
    while (stepResponse(t - 1, 10, 1) < 0.5) t += 0.0005;
    expect(c.at(t).zoom).toBeCloseTo(2, 2);
    expect(c.at(t).x).toBeCloseTo(50, 0);
  });

  it('puts its point at the view centre', () => {
    const t = camera({ x: 200, y: 100, zoom: 2 }, []).transform(0,
      { w: 1000, h: 600 });
    expect(t).toBe('translate(500px,300px) scale(2) translate(-200px,-100px)');
  });
});

describe('words', () => {
  it('cuts Latin into words or letters, Arabic only into words', () => {
    expect(splitText('Fresh orders', 'word')).toEqual(['Fresh', 'orders']);
    expect(splitText('Fresh', 'char')).toEqual(['F', 'r', 'e', 's', 'h']);
    expect(hasArabic('طلبات')).toBe(true);
    expect(splitText('طلبات جديدة', 'char')).toEqual(['طلبات', 'جديدة']);
  });

  it('staggers in reading order', () => {
    expect(wordStarts(3, { each: 0.1 })).toEqual([0, 0.1, 0.2]);
    expect(wordStarts(3, { each: 0.1, from: 'last' })).toEqual(
      [0.2, 0.1, 0]);
  });
});

const reason = skipReason();
describe.skipIf(reason !== null)('what a page may load', () => {
  const lib = (src: string, check: string) => scene({ 'index.html': page(
    `window.seek=t=>{};window.ok=${check};`,
    { body: `<script src="${src}"></script>` }) });

  it('serves the kit and Three.js locally, with WebGL', async () => {
    const html = '<!doctype html><meta charset="utf-8">'
      + '<script src="__kit/studio-kit.js"></script>'
      + '<script src="__kit/three.js"></script><body style="margin:0">'
      + '<script>window.VIDEO={w:320,h:180,duration:1};'
      + 'const r=new THREE.WebGLRenderer({preserveDrawingBuffer:true});'
      + 'r.setSize(320,180);document.body.appendChild(r.domElement);'
      + 'const sc=new THREE.Scene();sc.background=new THREE.Color(0x203040);'
      + 'const cam=new THREE.PerspectiveCamera(50,320/180,0.1,10);'
      + 'cam.position.z=3;const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),'
      + 'new THREE.MeshBasicMaterial({color:0xff8000}));sc.add(m);'
      + 'window.seek=t=>{m.rotation.y=t*2;m.rotation.x=t;'
      + 'r.render(sc,cam)};window.seek(0);</script>';
    const r = await renderScene({ folder: scene({ 'index.html': html }),
      mode: 'stills', out: tmp(), times: [0.4], workers: 1 });
    expect(r.refusals).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.blocked).toEqual([]);
  }, 90000);

  it('refuses a kit file that does not exist', async () => {
    const r = await renderScene({ folder: lib('__kit/gsap.js', '1'),
      mode: 'stills', out: tmp(), times: [0], workers: 1 });
    expect(r.blocked.map((b) => b.url)).toEqual([
      'http://scene.local/__kit/gsap.js']);
  }, 90000);
});
