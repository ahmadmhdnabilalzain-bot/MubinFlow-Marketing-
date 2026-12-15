// Runs in a browser page driven by tools/bake-env.mjs. Builds the
// prefiltered room environment once and returns its raw half floats:
// mip levels 1 to 5 (128 px down to 8 px), six faces each, RGBA. Level
// 0 is left out: src/lib/env.js rebuilds it from level 1 (the 0.04
// blur already makes level 0 smooth) and the file is a quarter of
// the size.
import { DataUtils, PMREMGenerator, WebGLRenderer } from 'three';
import { RoomEnvironment } from '@add/environments/RoomEnvironment.js';

function readLevel(gl, tex, size, level) {
  const out = new Uint16Array(6 * size * size * 4);
  const px = new Float32Array(size * size * 4);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  for (let face = 0; face < 6; face += 1) {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, tex, level);
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, px);
    px.forEach((v, i) => {
      out[face * px.length + i] = DataUtils.toHalfFloat(v);
    });
  }
  gl.deleteFramebuffer(fb);
  return out;
}

const SIZE = 256;   // PMREMGenerator never goes below 256

window.bake = () => {
  const canvas = document.createElement('canvas');
  const renderer = new WebGLRenderer({ canvas });
  const gl = renderer.getContext();
  gl.getExtension('EXT_color_buffer_float');
  const pm = new PMREMGenerator(renderer);
  const target = pm.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: SIZE });
  const tex = renderer.properties.get(target.texture).__webglTexture;
  const levels = Math.log2(SIZE) - 3 + 1;
  const parts = [];
  for (let l = 1; l < levels; l += 1) {
    parts.push(readLevel(gl, tex, SIZE >> l, l));
  }
  const all = new Uint16Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((o, p) => { all.set(p, o); return o + p.length; }, 0);
  return Array.from(new Uint8Array(all.buffer));
};
