import {
  Renderer, Camera, Transform, Plane, Program, Mesh, Texture,
} from 'ogl';
import { vertex, fragment } from '../lib/shaders.js';

// three declares these for ShaderMaterial; OGL does not
const HEAD = `attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix, projectionMatrix;
`;
const DIST = 1000; // camera distance: 1 world unit == 1 CSS px at z=0

export function createEngine(canvas, { segments = 24 } = {}) {
  const renderer = new Renderer({
    canvas, alpha: true, premultipliedAlpha: false, antialias: true,
  });
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { near: 10, far: 4000 });
  camera.position.z = DIST;
  const scene = new Transform();
  const geometry = new Plane(gl, {
    width: 1, height: 1, widthSegments: segments, heightSegments: segments,
  });
  const meshes = [];
  let time = 0;

  const resize = (vw, vh, dpr) => {
    renderer.dpr = dpr;
    renderer.setSize(vw, vh);
    camera.perspective({
      fov: 2 * Math.atan(vh / 2 / DIST) * 180 / Math.PI,
      aspect: vw / vh,
    });
  };

  const plane = (img) => {
    const texture = new Texture(gl, { image: img, generateMipmaps: true });
    const program = new Program(gl, {
      vertex: HEAD + vertex, fragment, transparent: true, cullFace: null,
      uniforms: {
        uTex: { value: texture },
        uImg: { value: [img.naturalWidth, img.naturalHeight] },
        uSize: { value: [1, 1] }, uMouse: { value: [0.5, 0.5] },
        uVel: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 },
        uAlpha: { value: 1 }, uRadius: { value: 0 },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);
    meshes.push(mesh);
    return { set: (r, u) => apply(mesh, r, u) };
  };

  const apply = (mesh, r, u) => {
    mesh.visible = r.visible && u.alpha > 0.001;
    mesh.position.set(r.x, r.y, u.z || 0);
    mesh.scale.set(r.w, r.h, 1);
    mesh.rotation.set(u.rotX || 0, u.rotY || 0, 0);
    const v = mesh.program.uniforms;
    v.uSize.value = [r.w, r.h];
    v.uVel.value = u.vel; v.uHover.value = u.hover;
    v.uMouse.value = u.mouse; v.uAlpha.value = u.alpha;
    v.uRadius.value = u.radius; v.uTime.value = time;
  };

  const render = (now) => {
    time = now / 1000;
    renderer.render({ scene, camera });
  };
  const dispose = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { resize, plane, render, dispose, name: 'ogl' };
}
