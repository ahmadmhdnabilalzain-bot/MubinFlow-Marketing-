// Text bent by a fragment shader: the raster is a texture and the
// pointer pulls a lens through it (refraction, a ripple and a small
// colour split). One triangle covers the canvas. Any failure to build
// returns null, and the caller leaves the plain text showing.
export const WARP_VERT = "attribute vec2 p;varying vec2 v;void main(){" +
  "v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
export const WARP_FRAG = `precision mediump float;
uniform sampler2D tex;uniform vec2 m;uniform vec2 a;uniform float k,t;
varying vec2 v;
void main(){
vec2 g=(v-m)*a;float r=length(g);
float f=exp(-r*r*14.)*k;
vec2 d=g/(r+1e-4)*f*.07/a;
float w=sin(r*38.-t*3.)*f*.012;
vec2 q=v-d+vec2(0.,w);float s=f*.004;
vec4 cr=texture2D(tex,q+vec2(s,0.)),cg=texture2D(tex,q),
cb=texture2D(tex,q-vec2(s,0.));
gl_FragColor=vec4(cr.r,cg.g,cb.b,max(cr.a,max(cg.a,cb.a)));}`;

export interface Warp {
  draw: (m: { x: number; y: number }, k: number, t: number) => void;
  dispose: () => void;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader");
  return s;
}

function link(gl: WebGLRenderingContext): WebGLProgram {
  const pr = gl.createProgram()!;
  gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, WARP_VERT));
  gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, WARP_FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return pr;
}

function upload(gl: WebGLRenderingContext, source: HTMLCanvasElement) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) {
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  return tex;
}

export function createWarp(canvas: HTMLCanvasElement,
  source: HTMLCanvasElement): Warp | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true,
    preserveDrawingBuffer: true, alpha: true }) as
    WebGLRenderingContext | null;
  if (!gl) return null;
  const free = (): void => {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  try {
    // A picture bigger than the GPU allows would draw nothing at all
    // while the words are clear: leave the plain text showing instead.
    const max = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
      ...(gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array));
    if (source.width > max || source.height > max) { free(); return null; }
    const pr = link(gl), tex = upload(gl, source);
    const u = (n: string) => gl.getUniformLocation(pr, n);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u("a"), canvas.width / canvas.height, 1);
    return {
      draw(m, k, t) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(u("m"), m.x, 1 - m.y);
        gl.uniform1f(u("k"), k); gl.uniform1f(u("t"), t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteTexture(tex); gl.deleteProgram(pr);
        free();
      },
    };
  } catch { free(); return null; }
}
