// 31 specialists as four kinds of precision part on four tracks.
import * as THREE from 'three';
import { RINGS, nodePositions } from '../shared/layout.js';

const TAU = Math.PI * 2;
const GEO = [
  () => new THREE.OctahedronGeometry(0.4),
  () => new THREE.BoxGeometry(0.5, 0.5, 0.5),
  () => new THREE.TorusGeometry(0.3, 0.1, 14, 28),
  () => new THREE.ConeGeometry(0.34, 0.72, 4),
];

function material() {
  const m = new THREE.MeshStandardMaterial({
    color: 0x4a5663, metalness: 0.8, roughness: 0.28,
  });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute float aPulse;\n' +
        'varying float vPulse;\nvoid main() {\n vPulse = aPulse;')
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vPulse;\nvoid main() {')
      .replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
        'totalEmissiveRadiance += vec3(.31,.75,.64) * vPulse * 1.8;');
  };
  return m;
}

export function makeNodes() {
  const group = new THREE.Group();
  const sets = RINGS.map((ring, k) => {
    const geo = GEO[k]();
    const pulse = new THREE.InstancedBufferAttribute(
      new Float32Array(ring.n), 1);
    geo.setAttribute('aPulse', pulse);
    const mesh = new THREE.InstancedMesh(geo, material(), ring.n);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { ring, mesh, pulse };
  });
  const dummy = new THREE.Object3D();
  function update(t, conv, sweepA) {
    sets.forEach(({ ring, mesh, pulse }, k) => {
      const ps = nodePositions(ring, t);
      const rk = 1 - 0.96 * conv;
      ps.forEach(([x, y, a], i) => {
        dummy.position.set(x * rk, Math.sin(t * 0.8 + i) * 0.05, y * rk);
        if (k === 2) dummy.rotation.set(Math.PI / 2, 0, t * 0.5 + i);
        else dummy.rotation.set(0, k === 1 ? -a : t * 0.4 + i, 0);
        const s = Math.max(0.0001, 1 - conv * 1.15);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        const d = ((a - sweepA + Math.PI) % TAU + TAU) % TAU - Math.PI;
        pulse.array[i] = d < 0 ? Math.exp(d * 2.4) : Math.exp(-d * d * 30);
      });
      mesh.instanceMatrix.needsUpdate = true; pulse.needsUpdate = true;
    });
  }
  return { group, update };
}
