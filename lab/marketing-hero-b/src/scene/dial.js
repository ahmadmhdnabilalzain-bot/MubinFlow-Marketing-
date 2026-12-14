// The tracks, the scale ticks and the sweeping baton.
import * as THREE from 'three';
import { RINGS } from '../shared/layout.js';

export function makeDial() {
  const group = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x3a4552, transparent: true, opacity: 0.9 });
  RINGS.forEach((r) => {
    const pts = [];
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r.r, 0, Math.sin(a) * r.r));
    }
    group.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  });
  const tp = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r1 = i % 10 ? 6.75 : 7.05;
    tp.push(new THREE.Vector3(Math.cos(a) * 6.5, 0, Math.sin(a) * 6.5),
      new THREE.Vector3(Math.cos(a) * r1, 0, Math.sin(a) * r1));
  }
  const tickMat = new THREE.LineBasicMaterial({
    color: 0x7d8894, transparent: true, opacity: 0.8 });
  group.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(tp), tickMat));
  // the baton: a thin wedge that fades behind its leading edge
  const wedge = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 6.6, 64, 1, 0, 0.7),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy;' +
        'gl_Position = projectionMatrix*modelViewMatrix*' +
        'vec4(position,1.); }',
      fragmentShader: 'varying vec2 vP; uniform float uO; void main(){' +
        'float a = atan(vP.y, vP.x) / .7; ' +
        'gl_FragColor = vec4(.31,.75,.64, pow(a,3.) * .16 * uO); }',
      uniforms: { uO: { value: 1 } },
    }));
  wedge.rotation.x = Math.PI / 2;
  const baton = new THREE.Group();
  baton.add(wedge); group.add(baton);
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34),
    new THREE.MeshBasicMaterial({ color: 0x4fbfa3 }));
  group.add(core);
  const fade = (o) => {
    lineMat.opacity = 0.9 * o; tickMat.opacity = 0.8 * o;
    wedge.material.uniforms.uO.value = o; core.visible = o > 0.02;
    core.scale.setScalar(0.5 + o * 0.5);
  };
  return { group, baton, wedge, core, fade };
}
