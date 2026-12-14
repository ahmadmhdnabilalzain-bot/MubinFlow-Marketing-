// One image slot: a canvas that grades a generated photograph.
// Created when the slot nears the viewport, released when far away,
// so a long page never holds more than a few GL contexts.
import { VERT, FRAG } from './shader.js';
import { LOOKS } from './looks.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function program(gl) {
  const sh = (t, src) => {
    const s = gl.createShader(t);
    gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'p');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return p;
}

function upload(gl, image) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
    gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

// Grade `image` onto `canvas` with a look. Returns { draw, free }.
export function gradeInto(canvas, image, look, colours, focus, seed = 1) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const pr = program(gl);
  const tex = upload(gl, image);
  const u = (n) => gl.getUniformLocation(pr, n);
  const ramp = look.ramp === 'inkaccent'
    ? [colours.ink, colours.accent] : [colours.ink, colours.paper];
  gl.uniform3fv(u('dark'), rgb(ramp[0]));
  gl.uniform3fv(u('light'), rgb(ramp[1]));
  gl.uniform2f(u('img'), image.naturalWidth, image.naturalHeight);
  gl.uniform2f(u('focus'), focus[0], focus[1]);
  for (const k of ['lo', 'hi', 'gamma', 'grain', 'seed']) {
    gl.uniform1f(u(k), k === 'seed' ? seed : look[k]);
  }
  const draw = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u('res'), w, h);
    gl.uniform1f(u('dot_'), look.dot * dpr);
    gl.uniform1f(u('reg'), look.reg * dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const free = () => {
    gl.deleteTexture(tex);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  return { draw, free };
}

export { LOOKS };
