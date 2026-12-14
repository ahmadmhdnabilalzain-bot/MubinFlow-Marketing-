// Seeded fragment-shader ground: warped paper fibre + ink bloom.
// One quad, one pass. Static by default; animates only when allowed.
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t,seed;uniform vec3 ink,paper,accent;
float h(vec2 p){return fract(sin(dot(p+seed,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
void main(){vec2 uv=gl_FragCoord.xy/r.y;
vec2 q=vec2(fbm(uv*2.+t*.02),fbm(uv*2.+5.2-t*.015));
float f=fbm(uv*2.4+q*2.2);
float band=smoothstep(.46,.5,f)-smoothstep(.5,.54,f);
float body=smoothstep(.52,.82,f);
vec3 c=mix(paper,ink,body*.92);
c=mix(c,accent,band*.9);
float g=h(gl_FragCoord.xy)*.06;
gl_FragColor=vec4(c+g-.03,1);}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function mountGround(canvas, o = {}) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  gl.uniform1f(u('seed'), o.seed ?? 3);
  gl.uniform3fv(u('ink'), rgb(o.ink ?? '#0e1a2b'));
  gl.uniform3fv(u('paper'), rgb(o.paper ?? '#f2ead8'));
  gl.uniform3fv(u('accent'), rgb(o.accent ?? '#ff5a36'));
  const draw = (t) => {
    const dpr = Math.min(devicePixelRatio, o.maxDpr ?? 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u('r'), w, h);
    gl.uniform1f(u('t'), t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  draw(o.t ?? 0);
  return { draw };
}
