import {
  WebGLRenderer, PerspectiveCamera, Scene, PlaneGeometry, ShaderMaterial,
  Mesh, Texture, LinearMipmapLinearFilter, Vector2,
} from 'three';
import { vertex, fragment } from '../lib/shaders.js';
import { reducedMotion } from '../lib/support.js';

const DIST = 1000; // 1 world unit == 1 CSS px at z=0

export function createEngine(canvas, { segments = 24 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const camera = new PerspectiveCamera(50, 1, 10, 4000);
  camera.position.z = DIST;
  const scene = new Scene();
  const geometry = new PlaneGeometry(1, 1, segments, segments);
  let time = 0;

  const resize = (vw, vh, dpr) => {
    renderer.setPixelRatio(Math.min(dpr, 2));
    renderer.setSize(vw, vh, false);
    camera.fov = 2 * Math.atan(vh / 2 / DIST) * 180 / Math.PI;
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
  };

  const plane = (img) => {
    const map = new Texture(img);
    // colorSpace stays NoColorSpace: the shader samples and outputs raw
    map.minFilter = LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    const material = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true,
      uniforms: {
        uTex: { value: map },
        uImg: { value: new Vector2(img.naturalWidth, img.naturalHeight) },
        uSize: { value: new Vector2(1, 1) },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uVel: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 },
        uAlpha: { value: 1 }, uRadius: { value: 0 },
      },
    });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);
    return { set: (r, u) => apply(mesh, r, u) };
  };

  const apply = (mesh, r, u) => {
    mesh.visible = r.visible && u.alpha > 0.001;
    mesh.position.set(r.x, r.y, u.z || 0);
    mesh.scale.set(r.w, r.h, 1);
    mesh.rotation.set(u.rotX || 0, u.rotY || 0, 0);
    const v = mesh.material.uniforms;
    v.uSize.value.set(r.w, r.h);
    v.uVel.value = u.vel; v.uHover.value = u.hover;
    v.uMouse.value.set(u.mouse[0], u.mouse[1]);
    v.uAlpha.value = u.alpha; v.uRadius.value = u.radius;
    v.uTime.value = time;
  };

  const render = (now) => {
    if (document.hidden) return;
    // Reduced motion freezes the shader clock: no ripple, no drift.
    time = reducedMotion() ? 0 : now / 1000;
    renderer.render(scene, camera);
  };
  const dispose = () => renderer.dispose();
  return { resize, plane, render, dispose, name: 'three' };
}
