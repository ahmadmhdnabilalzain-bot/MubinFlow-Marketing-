// What a maker may place from our own library: any registered shader,
// by name, on a canvas. The code puts the shader's source and a small
// runner into the page; a maker writes no GLSL and loads nothing.
import fs from 'node:fs';

const load = async () => ({
  ...await import('../../../packages/shader-library/src/index.ts'),
  ...await import('../../../packages/shader-library/src/glsl.ts') });

/** One line a shader, for the maker to choose from. */
export async function shaderLines() {
  const lib = await load();
  return lib.MARKETING_SHADERS.map((d) => `${d.id}: ${d.about}`).join('\n');
}

const BLOCKS = new URL('../../../org/web-blocks.json', import.meta.url);

/** Every web block of our library (3D scenes and motion among them), the
 * small motion pieces and the shaders: one line each, none left out. */
export async function pieceLines() {
  const { blocks } = JSON.parse(fs.readFileSync(BLOCKS, 'utf8'));
  const rows = blocks.map((b) => {
    const ids = b.id === 'ui-motion-piece'
      ? ` Pieces: ${b.props?.properties?.id?.enum?.join(', ')}.` : '';
    return `${b.id} (${b.family}): ${[b.what].flat().join(' ')}${ids}`;
  });
  return `${rows.join('\n')}\n\nShaders:\n${await shaderLines()}`;
}

const RUNNER = `(function(){
var still=matchMedia('(prefers-reduced-motion: reduce)');
function rgb(h){return [1,3,5].map(function(i){
return parseInt(h.substr(i,2),16)/255})}
document.querySelectorAll('canvas[data-lib-shader]').forEach(function(c){
var d=LIB[c.getAttribute('data-lib-shader')];if(!d)return;
var gl=c.getContext('webgl2');if(!gl)return;
var p=gl.createProgram();[[gl.VERTEX_SHADER,d.v],[gl.FRAGMENT_SHADER,d.f]]
.forEach(function(s){var o=gl.createShader(s[0]);gl.shaderSource(o,s[1]);
gl.compileShader(o);gl.attachShader(p,o)});gl.linkProgram(p);
gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(
[-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
var l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);
gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
var u=function(n){return gl.getUniformLocation(p,n)};
var own=(c.getAttribute('data-colours')||'').split(',')
.filter(function(x){return /^#[0-9a-f]{6}$/i.test(x.trim())});
var cols=[];for(var i=0;i<5;i++){var h=own[i%own.length];
cols=cols.concat(rgb(h?h.trim():d.c[i]))}
function draw(t){var w=c.clientWidth,h=c.clientHeight;
if(c.width!==w){c.width=w;c.height=h}gl.viewport(0,0,c.width,c.height);
gl.uniform3fv(u('u_c'),new Float32Array(cols));
gl.uniform2f(u('u_res'),c.width,c.height);
gl.uniform1f(u('u_a'),(t/1000*d.s/12*6.2831853)%6.2831853);
gl.uniform1f(u('u_scale'),d.sc);gl.uniform1f(u('u_i'),d.i);
gl.uniform1f(u('u_x'),d.x);gl.uniform3f(u('u_p'),0,0,0);
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(!still.matches)requestAnimationFrame(draw)}
requestAnimationFrame(draw)})})();`;

/** The page with every shader it names put in; unknown names throw. */
export async function withShaders(html) {
  const names = [...new Set([...html.matchAll(
    /data-lib-shader=["']([\w-]+)["']/g)].map((m) => m[1]))];
  if (!names.length) return html;
  const lib = await load();
  const rows = Object.fromEntries(names.map((id) => {
    const def = lib.marketingShaderById(id);
    const s = lib.marketingShaderDefaults(lib.marketingShaderSchema(def));
    const c = [0, 1, 2, 3, 4].map((i) => String(s[`colour${i}`]));
    return [id, { v: lib.VERTEX, f: lib.marketingFragment(def.body), c,
      s: Number(s.speed), sc: Number(s.scale), i: Number(s.intensity),
      x: Number(s[def.extra.key]) }];
  }));
  const script = `<script>var LIB=${JSON.stringify(rows)
    .replaceAll('<', '\\u003c')};${RUNNER}</script>`;
  return html.includes('</body>') ? html.replace('</body>',
    () => `${script}</body>`) : html + script;
}
