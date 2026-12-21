(()=>{function cr(e=document){try{let t=e.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function $e(e=window){let t=r=>e.matchMedia(r).matches,o=e.navigator;return{reducedMotion:t("(prefers-reduced-motion: reduce)"),coarsePointer:t("(pointer: coarse)"),saveData:o.connection?.saveData===!0||t("(prefers-reduced-data: reduce)"),webgl:cr(e.document),lowMemory:(o.deviceMemory??8)<=2,width:e.innerWidth,dpr:e.devicePixelRatio||1}}var de=(e,t,o="")=>{e.setAttribute("data-mf-state",t),o&&e.setAttribute("data-mf-why",o.slice(0,120))};async function ur(e,t,o,r){let n=e.getAttribute("data-mf-block")??"",a=t[n];if(!a)return de(e,"fallback","no adapter");try{let i=JSON.parse(e.getAttribute("data-mf-props")||"{}");e.style.position||="relative",e.style.isolation="isolate";let s=await a(e,i,r,o[e.getAttribute("data-mf-at")??""]);return de(e,"mounted"),s}catch(i){console.warn(`[mf] ${n} kept its fallback: ${i?.message??i}`),de(e,"fallback",String(i?.message??i))}}function Be(e,t){let o=matchMedia("(prefers-reduced-motion: reduce)"),r=window.__mf={reduced:o.matches,mounted:0,total:0,remounts:0,done:!1},n=[...document.querySelectorAll("[data-mf-block]")];r.total=n.length;let a=new Map,i=new Map(n.map(c=>[c,[...c.childNodes].map(u=>u.cloneNode(!0))])),s=c=>{let u={...$e(),reducedMotion:c};return r.reduced=c,r.done=!1,Promise.all(n.map(async l=>{a.set(l,await ur(l,e,t,u))})).then(()=>{r.mounted=n.filter(l=>l.getAttribute("data-mf-state")==="mounted").length,r.done=!0})};o.addEventListener?.("change",c=>{for(let u of n){try{a.get(u)?.dispose?.()}catch{}u.replaceChildren(...i.get(u).map(l=>l.cloneNode(!0)))}r.remounts+=1,s(c.matches)}),s(o.matches)}var F=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","add"];var pe=e=>F.indexOf(e);var De=`
float hl(float b, float s) {
  return s <= .5 ? b * 2. * s : b + (2. * s - 1.) - b * (2. * s - 1.);
}
float sl(float b, float s) {
  float d = b <= .25 ? ((16. * b - 12.) * b + 4.) * b : sqrt(b);
  return s <= .5 ? b - (1. - 2. * s) * b * (1. - b)
    : b + (2. * s - 1.) * (d - b);
}
float bl(int m, float b, float s) {
  if (m == 0) return s;
  if (m == 1) return b * s;
  if (m == 2) return b + s - b * s;
  if (m == 3) return hl(s, b);
  if (m == 4) return min(b, s);
  if (m == 5) return max(b, s);
  if (m == 6) return b == 0. ? 0. : s >= 1. ? 1. : min(1., b / (1. - s));
  if (m == 7) return b >= 1. ? 1. : s <= 0. ? 0.
    : 1. - min(1., (1. - b) / s);
  if (m == 8) return hl(b, s);
  if (m == 9) return sl(b, s);
  if (m == 10) return abs(b - s);
  if (m == 11) return b + s - 2. * b * s;
  return min(1., b + s);
}
vec4 comp(vec4 B, vec4 S, int m, float op) {
  float as = S.a * op;
  float ar = as + B.a * (1. - as);
  if (ar <= 0.) return vec4(0.);
  vec3 x = vec3(bl(m, B.r, S.r), bl(m, B.g, S.g), bl(m, B.b, S.b));
  vec3 c = ((1. - as) * B.a * B.rgb + as * (1. - B.a) * S.rgb
    + as * B.a * x) / ar;
  return vec4(c, ar);
}
`;var lr=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;function x(e){if(e==="transparent")return[0,0,0,0];let t=lr.exec(e);if(!t)return null;let o=t[1];o.length<=4&&(o=[...o].map(n=>n+n).join(""));let r=n=>parseInt(o.slice(n,n+2),16)/255;return[r(0),r(2),r(4),o.length===8?r(6):1]}var he=new Map,fr=/^[a-z][a-z0-9-]*$/,mr=/^[a-z][A-Za-z0-9]*$/;function $(e){if(!fr.test(e.id))throw new Error(`effect id "${e.id}" is not kebab`);if(he.has(e.id))throw new Error(`effect "${e.id}" exists`);if(!/vec4\s+fx\s*\(\s*vec4\s+\w+\s*,\s*vec2\s+\w+\s*\)/.test(e.glsl))throw new Error(`effect "${e.id}" has no vec4 fx(vec4, vec2)`);let t=e.passes??1;if(!Number.isInteger(t)||t<1||t>8)throw new Error(`effect "${e.id}" passes must be 1 to 8`);for(let o of e.params)if(!mr.test(o.key))throw new Error(`effect "${e.id}" param "${o.key}" is not a name`);he.set(e.id,e)}var R=e=>he.get(e);var ze=e=>e.passes??1;function dr(e,t,o){let r=`effect ${e}: ${t.key}`;if(t.kind==="float")return typeof o!="number"||!Number.isFinite(o)?`${r} must be a number`:o<t.min||o>t.max?`${r} ${o} is outside ${t.min} to ${t.max}`:o;if(t.kind==="colour"){let n=typeof o=="string"?x(o):null;return n?[n[0],n[1],n[2]]:`${r} must be a hex colour`}return typeof o=="object"&&o.length===2&&o.every(n=>Number.isFinite(n))?[o[0],o[1]]:`${r} must be two numbers`}function V(e,t={}){let o=new Set(e.params.map(n=>n.key));for(let n of Object.keys(t))if(!o.has(n))return{ok:!1,reason:`effect ${e.id} has no param "${n}"`};let r={};for(let n of e.params){let a=dr(e.id,n,t[n.key]??n.default);if(typeof a=="string")return{ok:!1,reason:a};r[n.key]=a}return{ok:!0,values:r}}function Ge(e){return e.params.map(t=>`uniform ${t.kind==="float"?"float":t.kind==="colour"?"vec3":"vec2"} u_${t.key};`).join(`
`)}var re=`#version 300 es
precision highp float;
`,Y=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,pr=`
bool place(vec4 r, vec2 rot, vec2 p, out vec2 uv) {
  vec2 d = p - r.xy;
  vec2 q = vec2(d.x * rot.x + d.y * rot.y, -d.x * rot.y + d.y * rot.x);
  uv = q / r.zw + .5;
  return all(greaterThanEqual(uv, vec2(0.)))
    && all(lessThanEqual(uv, vec2(1.)));
}
vec4 look(sampler2D t, bool flat_, vec4 col, vec4 r, vec2 rot, vec2 p) {
  vec2 uv;
  if (!place(r, rot, p, uv)) return vec4(0.);
  return flat_ ? col : texture(t, uv);
}
`,Oe=re+pr+`
uniform vec2 u_res;
uniform sampler2D u_src, u_mask;
uniform vec4 u_rect, u_mrect, u_colour, u_mcolour;
uniform vec2 u_rot, u_mrot;
uniform bool u_solid, u_msolid, u_hasMask, u_luma, u_invert;
out vec4 o;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec4 c = look(u_src, u_solid, u_colour, u_rect, u_rot, p);
  if (u_hasMask) {
    vec4 m = look(u_mask, u_msolid, u_mcolour, u_mrect, u_mrot, p);
    float v = u_luma ? dot(m.rgb, vec3(.2126, .7152, .0722)) * m.a : m.a;
    c.a *= u_invert ? 1. - v : v;
  }
  o = c;
}`;function Ue(e){return re+`
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform int u_pass;
${Ge(e)}
out vec4 o;
vec4 px(vec2 uv) { return texture(u_tex, uv); }
${e.glsl}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = fx(px(uv), uv);
}`}var Ne=re+De+`
uniform sampler2D u_base, u_top;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_opacity;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = comp(texture(u_base, uv), texture(u_top, uv), u_mode, u_opacity);
}`,He=re+`
uniform sampler2D u_tex;
uniform vec2 u_res;
out vec4 o;
void main() { o = texture(u_tex, gl_FragCoord.xy / u_res); }`;function hr(e,t,o){let r=e.createShader(t);if(!r)throw new Error("no shader object");if(e.shaderSource(r,o),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let n=e.getShaderInfoLog(r)??"";throw e.deleteShader(r),new Error(`shader failed: ${n}`)}return r}function K(e,t,o){let r=e.createProgram();if(!r)throw new Error("no program object");let n=[];try{for(let[s,c]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,o]])n.push(hr(e,s,c)),e.attachShader(r,n.at(-1));if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(r)??""}`)}catch(s){throw e.deleteProgram(r),s}finally{for(let s of n)e.deleteShader(s)}let a=new Map;return{p:r,loc:s=>(a.has(s)||a.set(s,e.getUniformLocation(r,s)),a.get(s))}}function be(e){let t=e.createTexture();if(!t)throw new Error("no texture object");e.bindTexture(e.TEXTURE_2D,t);for(let[o,r]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,o,r);return t}function We(e,t,o){let r=be(e);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,o,0,e.RGBA,e.UNSIGNED_BYTE,null);let n=e.createFramebuffer();if(!n)throw new Error("no framebuffer object");if(e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw new Error("framebuffer incomplete");return{tex:r,fbo:n}}function B(e,t,o){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,o)}function qe(e,t,o,r){e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,o,r),e.drawArrays(e.TRIANGLES,0,3)}var ge=["cover","contain","fill","none"];function G(e,t,o={}){let r=o.scale??1,[n,a]=o.offset??[0,0],i=o.fit??"cover",s=t.w,c=t.h;if(i!=="fill"){let u=i==="cover"?Math.max(t.w/e.w,t.h/e.h):i==="contain"?Math.min(t.w/e.w,t.h/e.h):1;s=e.w*u,c=e.h*u}return{cx:t.w/2+n*t.w,cy:t.h/2+a*t.h,w:s*r,h:c*r,rot:(o.rotation??0)*Math.PI/180}}function oe(e){return e?e.fit!==void 0&&!ge.includes(e.fit)?`fit "${e.fit}" is not one of ${ge.join(", ")}`:e.scale!==void 0&&!(e.scale>0&&e.scale<=20)?`scale ${e.scale} is outside 0 (not included) to 20`:e.offset!==void 0&&!(Array.isArray(e.offset)&&e.offset.length===2&&e.offset.every(t=>Number.isFinite(t)&&Math.abs(t)<=5))?"offset must be two numbers, each within 5 canvas sizes":e.rotation!==void 0&&!Number.isFinite(e.rotation)?"rotation must be a number of degrees":null:null}var D=(e,t,o,r)=>({key:e,kind:"float",default:t,min:o,max:r}),br=[{id:"grayscale",label:"Grayscale",params:[D("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  float l = dot(c.rgb, vec3(.2126, .7152, .0722));
  return vec4(mix(c.rgb, vec3(l), u_amount), c.a);
}`},{id:"invert",label:"Invert",params:[D("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, 1. - c.rgb, u_amount), c.a);
}`},{id:"tint",label:"Tint",params:[{key:"colour",kind:"colour",default:"#ff8800"},D("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, c.rgb * u_colour, u_amount), c.a);
}`},{id:"brightness-contrast",label:"Brightness and contrast",params:[D("brightness",0,-1,1),D("contrast",1,0,4)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec3 v = (c.rgb - .5) * u_contrast + .5 + u_brightness;
  return vec4(clamp(v, 0., 1.), c.a);
}`},{id:"pixelate",label:"Pixelate",params:[D("size",8,1,128)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 g = u_res / u_size;
  return px((floor(uv * g) + .5) / g);
}`},{id:"blur",label:"Blur (two passes)",passes:2,params:[D("radius",8,0,64)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * u_radius / u_res / 4.;
  vec4 s = vec4(c.rgb * c.a, c.a) * .227027;
  float w[4] = float[4](.1945946, .1216216, .054054, .016216);
  for (int i = 0; i < 4; i++) {
    vec4 a = px(uv + d * float(i + 1)), b = px(uv - d * float(i + 1));
    s += (vec4(a.rgb * a.a, a.a) + vec4(b.rgb * b.a, b.a)) * w[i];
  }
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}`}],Xe=!1;function O(){if(!Xe){Xe=!0;for(let e of br)$(e)}}var E={layers:16,effectsPerLayer:8,passes:64,size:4096,textSize:1024,textChars:2e3},z=e=>({ok:!1,reason:e});function je(e,t=""){if(e?.kind==="solid"&&!x(e.colour))return`${t}"${e.colour}" is not a hex colour`;if(e?.kind!=="text")return null;let{size:o,weight:r}=e;return o!==void 0&&!(typeof o=="number"&&o>=1&&o<=E.textSize)?`${t}text size ${o} is outside 1 to ${E.textSize}`:r!==void 0&&!(typeof r=="number"&&r>=1&&r<=1e3)?`${t}text weight ${r} is outside 1 to 1000`:e.text.length>E.textChars?`${t}text of ${e.text.length} characters; at most ${E.textChars}`:null}function gr(e){let t=`layer "${e.id}"`;if(e.blend!==void 0&&!F.includes(e.blend))return`${t}: blend "${e.blend}" is not one of ${F.join(", ")}`;if(e.opacity!==void 0&&!(e.opacity>=0&&e.opacity<=1))return`${t}: opacity ${e.opacity} is outside 0 to 1`;let o=je(e.source)??je(e.mask?.source,"mask ");if(o)return`${t}: ${o}`;let r=oe(e.sizing)??oe(e.mask?.sizing);return r?`${t}: ${r}`:vr(e,t)}function vr(e,t){let o=e.effects??[];if(o.length>E.effectsPerLayer)return`${t}: ${o.length} effects; at most ${E.effectsPerLayer}`;for(let r of o){let n=R(r.id);if(!n)return`${t}: no effect "${r.id}"`;let a=V(n,r.params);if(!a.ok)return`${t}: ${a.reason}`}return null}function ve(e){O();let t=r=>!Number.isInteger(r)||r<1||r>E.size;if(t(e.width)||t(e.height))return z(`size ${e.width} x ${e.height}: each side is a whole number from 1 to ${E.size}`);if(e.layers.length===0)return z("the stack has no layers");if(e.layers.length>E.layers)return z(`${e.layers.length} layers; at most ${E.layers}`);let o=new Set;for(let r of e.layers){if(o.has(r.id))return z(`two layers are called "${r.id}"`);o.add(r.id);let n=gr(r);if(n)return z(n)}return e.background&&!x(e.background)?z(`background "${e.background}" is not a hex colour`):Z(e).passes>E.passes?z(`${Z(e).passes} passes; at most ${E.passes}`):{ok:!0}}var ne=e=>e==="L0"?"L1":e==="L1"?"L0":e==="A0"?"A1":"A0";function Z(e){O();let t=[{op:"clear",write:"A0"}],o="A0";return e.layers.forEach((r,n)=>{if(r.visible===!1)return;let a="L0";t.push({op:"layer",layer:n,write:a}),(r.effects??[]).forEach((i,s)=>{let c=ze(R(i.id));for(let u=0;u<c;u++)t.push({op:"effect",layer:n,effect:s,pass:u,read:a,write:ne(a)}),a=ne(a)}),t.push({op:"composite",layer:n,top:a,read:o,write:ne(o)}),o=ne(o)}),t.push({op:"present",read:o}),{steps:t,passes:t.length-1,final:o}}var Ve=4096;function xe(e){let t=e.size??96,o=`${e.weight??700} ${t}px ${e.family??"sans-serif"}`,r=e.text.split(`
`),n=document.createElement("canvas"),a=n.getContext("2d");a.font=o;let i=Math.ceil(t*.25),s=Math.max(...r.map(d=>a.measureText(d).width)),c=Math.ceil(s)+i*2,u=Math.ceil(r.length*t*1.3)+i*2,l=Math.min(1,Ve/c,Ve/u);return n.width=Math.max(1,Math.ceil(c*l)),n.height=Math.max(1,Math.ceil(u*l)),a.scale(l,l),a.font=o,a.fillStyle=e.colour??"#ffffff",a.textAlign="center",a.textBaseline="middle",a.direction=e.dir??"ltr",r.forEach((d,f)=>a.fillText(d,c/2,i+(f+.5)*t*1.3)),n}function Ye(e,t,o){e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o)}var xr=e=>({w:e.naturalWidth||e.width,h:e.naturalHeight||e.height});function ye(e,t,o){if(t.kind==="solid")return{tex:null,size:o,colour:x(t.colour),refresh:()=>{},free:()=>{}};let r=be(e),n=()=>e.deleteTexture(r);if(t.kind==="video"){let i=t.video,s={tex:r,colour:null,free:n,size:{w:i.videoWidth||o.w,h:i.videoHeight||o.h},refresh:()=>{i.readyState<2||(s.size={w:i.videoWidth,h:i.videoHeight},Ye(e,r,i))}};return s}let a=t.kind==="text"?xe(t):t.image;return Ye(e,r,a),{tex:r,size:xr(a),colour:null,refresh:()=>{},free:n}}var Ke=(e,t,o)=>G(e.size,t,o);function Ze(e,t,o,r,n,a){e.uniform4f(t.loc(`u_${o}rect`),n.cx,n.cy,n.w,n.h),e.uniform2f(t.loc(`u_${o}rot`),Math.cos(n.rot),Math.sin(n.rot));let i=r.colour??[0,0,0,0];e.uniform4f(t.loc(`u_${o===""?"":"m"}colour`),...i),e.uniform1i(t.loc(`u_${o===""?"":"m"}solid`),r.colour?1:0),e.uniform1i(t.loc(o===""?"u_src":"u_mask"),a),B(e,a,r.tex)}function yr(e,t,o,r){let n=t.loc(`u_${o}`);typeof r=="number"?e.uniform1f(n,r):r.length===2?e.uniform2f(n,r[0],r[1]):e.uniform3f(n,r[0],r[1],r[2])}var _e=class{constructor(t,o){this.gl=t;this.spec=o;this.cv={w:o.width,h:o.height},this.plan=Z(o),this.bg=x(o.background??"#000000");try{for(let r of["L0","L1","A0","A1"])this.bufs[r]=We(t,this.cv.w,this.cv.h);this.layerP=K(t,Y,Oe),this.compP=K(t,Y,Ne),this.presentP=K(t,Y,He),o.layers.forEach(r=>{if(this.slots.push({src:ye(t,r.source,this.cv),mask:r.mask?ye(t,r.mask.source,this.cv):null}),r.visible!==!1)for(let n of r.effects??[])this.effectProg(n.id)})}catch(r){throw this.dispose(),r}}gl;spec;cv;plan;bufs={};layerP;compP;presentP;fxP=new Map;slots=[];bg;gone=!1;draw(t){if(this.gone)return 0;for(let o of this.plan.steps)this.run(o,t);return this.plan.passes}dispose(){if(this.gone)return;this.gone=!0;let t=this.gl;for(let o of Object.values(this.bufs))t.deleteTexture(o.tex),t.deleteFramebuffer(o.fbo);for(let o of[this.layerP,this.compP,this.presentP,...this.fxP.values()])o&&t.deleteProgram(o.p);for(let o of this.slots)o.src.free(),o.mask?.free();this.fxP.clear(),this.slots=[]}res(t){this.gl.uniform2f(t.loc("u_res"),this.cv.w,this.cv.h)}out(t){qe(this.gl,t?this.bufs[t].fbo:null,this.cv.w,this.cv.h)}run(t,o){let r=this.gl;t.op==="clear"?(r.bindFramebuffer(r.FRAMEBUFFER,this.bufs[t.write].fbo),r.clearColor(...this.bg),r.clear(r.COLOR_BUFFER_BIT)):t.op==="layer"?this.layerPass(t):t.op==="effect"?this.effectPass(t,o):t.op==="composite"?this.compositePass(t):this.present(t)}layerPass(t){let o=this.gl,r=this.layerP,n=this.spec.layers[t.layer],a=this.slots[t.layer];a.src.refresh(),a.mask?.refresh(),o.useProgram(r.p),this.res(r),Ze(o,r,"",a.src,Ke(a.src,this.cv,n.sizing),0),o.uniform1i(r.loc("u_hasMask"),n.mask?1:0),n.mask&&a.mask?(Ze(o,r,"m",a.mask,Ke(a.mask,this.cv,n.mask.sizing),1),o.uniform1i(r.loc("u_luma"),n.mask.mode==="luma"?1:0),o.uniform1i(r.loc("u_invert"),n.mask.invert?1:0)):B(o,1,null),this.out(t.write)}effectProg(t){return this.fxP.has(t)||this.fxP.set(t,K(this.gl,Y,Ue(R(t)))),this.fxP.get(t)}effectPass(t,o){let r=this.gl,n=this.spec.layers[t.layer].effects[t.effect],a=V(R(n.id),n.params);if(!a.ok)throw new Error(a.reason);let i=this.effectProg(n.id);r.useProgram(i.p),this.res(i),r.uniform1f(i.loc("u_time"),o),r.uniform1i(i.loc("u_pass"),t.pass);for(let[s,c]of Object.entries(a.values))yr(r,i,s,c);r.uniform1i(i.loc("u_tex"),0),B(r,0,this.bufs[t.read].tex),this.out(t.write)}compositePass(t){let o=this.gl,r=this.compP,n=this.spec.layers[t.layer];o.useProgram(r.p),this.res(r),o.uniform1i(r.loc("u_mode"),pe(n.blend??"normal")),o.uniform1f(r.loc("u_opacity"),n.opacity??1),o.uniform1i(r.loc("u_base"),0),o.uniform1i(r.loc("u_top"),1),B(o,0,this.bufs[t.read].tex),B(o,1,this.bufs[t.top].tex),this.out(t.write)}present(t){let o=this.gl,r=this.presentP;o.useProgram(r.p),this.res(r),o.uniform1i(r.loc("u_tex"),0),B(o,0,this.bufs[t.read].tex),this.out(null)}};function Ee(e,t){return new _e(e,t)}var _r={normal:"source-over",multiply:"multiply",screen:"screen",overlay:"overlay",darken:"darken",lighten:"lighten","color-dodge":"color-dodge","color-burn":"color-burn","hard-light":"hard-light","soft-light":"soft-light",difference:"difference",exclusion:"exclusion",add:"lighter"};function Er(e){let t=document.createElement("canvas");return t.width=e.w,t.height=e.h,t}function Je(e,t,o){let r=Er(o),n=r.getContext("2d");if(e.kind==="solid"){let u=x(e.colour)??[0,0,0,0],l=G(o,o,t);return n.save(),n.translate(l.cx,l.cy),n.rotate(l.rot),n.fillStyle=`rgba(${u[0]*255},${u[1]*255},${u[2]*255},${u[3]})`,n.fillRect(-l.w/2,-l.h/2,l.w,l.h),n.restore(),r}let a=e.kind==="text"?xe(e):e.kind==="video"?e.video:e.image,i=a.videoWidth||a.width,s=a.videoHeight||a.height,c=G({w:i,h:s},o,t);return n.save(),n.translate(c.cx,c.cy),n.rotate(c.rot),n.drawImage(a,-c.w/2,-c.h/2,c.w,c.h),n.restore(),r}function wr(e,t,o){let r=t.mask,n=Je(r.source,r.sizing,o),a=n.getContext("2d"),i=a.getImageData(0,0,o.w,o.h),s=i.data;for(let u=0;u<s.length;u+=4){let l=s[u]*.2126+s[u+1]*.7152+s[u+2]*.0722,d=r.mode==="luma"?l/255*s[u+3]:s[u+3];s[u+3]=r.invert?255-d:d}a.putImageData(i,0,0);let c=e.getContext("2d");c.globalCompositeOperation="destination-in",c.drawImage(n,0,0)}function Qe(e,t){let o={w:t.width,h:t.height};e.width=o.w,e.height=o.h;let r=e.getContext("2d");r.clearRect(0,0,o.w,o.h);let n=t.background??"#000000";n!=="transparent"&&(r.fillStyle=n,r.fillRect(0,0,o.w,o.h));for(let a of t.layers){if(a.visible===!1)continue;let i=Je(a.source,a.sizing,o);a.mask&&wr(i,a,o),r.globalAlpha=a.opacity??1,r.globalCompositeOperation=_r[a.blend??"normal"],r.drawImage(i,0,0)}r.globalAlpha=1,r.globalCompositeOperation="source-over"}var kr="; effects are not drawn in a still",Sr="WebGL2 is not available",we=e=>{e?.getExtension("WEBGL_lose_context")?.loseContext()};function Mr(e,t){let o=null;try{return o=e.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1}),o?{r:Ee(o,t),gl:o}:{why:Sr}}catch(r){return we(o),{why:`WebGL2 failed: ${r.message}`}}}function Rr(e){if(e.getContext("2d")!==null)return e;let t=document.createElement("canvas");for(let o of Array.from(e.attributes))t.setAttribute(o.name,o.value);return e.replaceWith(t),we(e.getContext("webgl2")??e.getContext("webgl")),t}function Tr(e,t,o){let r=Rr(e.canvas),n=t.layers.some(a=>a.effects?.length);return e.mode="still",e.canvas=r,e.reason=o+(n?kr:""),e.draw=()=>Qe(r,t),e.draw(0),e}function J(e,t,o={}){let r=ve(t),n=0,a=0,i={mode:"refused",reason:null,canvas:e,draw:()=>{},passes:()=>n,play(){let c=u=>{i.draw(u/1e3),a=requestAnimationFrame(c)};i.stop(),a=requestAnimationFrame(c)},stop(){a&&cancelAnimationFrame(a),a=0},dispose(){i.stop(),i.draw=()=>{}}};if(!r.ok)return{...i,reason:r.reason};e.width=t.width,e.height=t.height;let s=o.forceStill?{why:"WebGL2 was switched off"}:Mr(e,t);return"why"in s?Tr(i,t,s.why):(i.mode="webgl",i.draw=c=>{n=s.r.draw(c)},i.dispose=()=>{i.stop(),i.draw=()=>{},s.r.dispose(),we(s.gl)},i)}var et=(e,t,o={})=>({type:"string",default:e,description:t,...o}),ke=(e,t,o,r)=>({type:"number",default:e,minimum:t,maximum:o,description:r});var tt=(e,t,o)=>({type:"string",default:e,enum:t,description:o}),rt=e=>({type:"object",properties:e,additionalProperties:!1}),Lr="^#[0-9a-fA-F]{6}$",Ar="@payroll/marketing-layer-stack",Pr=[{id:"layer-stack",package:Ar,family:"layers",kind:"mount",mount:"mountStack",what:"Layers of picture, video, text or colour laid over one canvas with blend modes, masks and effect passes.",props:rt({width:ke(1280,64,4096,"Canvas width in pixels"),height:ke(720,64,4096,"Canvas height in pixels"),layers:{type:"array",minItems:1,maxItems:16,description:"Bottom to top; effects come from fx blocks",default:[{id:"base",kind:"solid",colour:"#10151c",blend:"normal",opacity:1}],items:rt({id:et("layer","Unique layer name"),kind:tt("solid",["image","video","text","solid"],"What the layer holds"),colour:et("#10151c","Fill for a solid",{pattern:Lr}),blend:tt("normal",F,"Blend mode"),opacity:ke(1,0,1,"Layer opacity")})}}),budget:{gzipBytes:9e3,frameMs:8},reducedMotion:"One composed still; animated effects hold a frame.",rtl:{supported:!0,how:"Text layers shape Arabic by the font."},fallback:"A flat <img> of the composed still under the canvas.",needs:["picture"]}];var Fr=new Set(["input","img","br","hr","source","meta","link","wbr"]),Cr={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"\u2019",lsquo:"\u2018",rdquo:"\u201D",ldquo:"\u201C",sbquo:"\u201A",bdquo:"\u201E",mdash:"\u2014",ndash:"\u2013",hellip:"\u2026",middot:"\xB7",bull:"\u2022",copy:"\xA9",reg:"\xAE",trade:"\u2122",laquo:"\xAB",raquo:"\xBB",times:"\xD7",deg:"\xB0",euro:"\u20AC"},ot=e=>e.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(t,o)=>{if(o[0]==="#"){let r=o[1].toLowerCase()==="x"?parseInt(o.slice(2),16):parseInt(o.slice(1),10);return Number.isInteger(r)&&r>0&&r<=1114111&&!(r>=55296&&r<=57343)?String.fromCodePoint(r):t}return Cr[o.toLowerCase()]??t});function Ir(e){let t={},o=/([^\s=/>"']+)(?:\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+))?/g;for(let r=o.exec(e);r;r=o.exec(e))t[r[1].toLowerCase()]=ot(r[3]??r[4]??r[2]??"");return t}function nt(e){let t={tag:"#",attrs:{},kids:[]},o=[t],r=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+|</g;for(let n=r.exec(e);n;n=r.exec(e)){let a=o[o.length-1];if(n[2]===void 0)n[0].startsWith("<!--")||a.kids.push(ot(n[0]));else if(n[1]){let i=o.map(s=>s.tag).lastIndexOf(n[2].toLowerCase());i>0&&(o.length=i)}else{let i={tag:n[2].toLowerCase(),attrs:Ir(n[3]),kids:[]};a.kids.push(i),!Fr.has(i.tag)&&!/\/\s*$/.test(n[3])&&o.push(i)}}return t.kids}var $r=new Set(["script","style","input","select","option","button","textarea"]);function h(e,t=$r){let o=[];for(let r of e)typeof r=="string"?o.push(r):t.has(r.tag)||o.push(" ",h(r.kids,t)," ");return o.join("").replace(/\s+/g," ").trim()}function _(e,...t){let o=[];for(let r of e)typeof r!="string"&&(t.includes(r.tag)&&o.push(r),o.push(..._(r.kids,...t)));return o}var y=e=>({ok:!0,props:e}),w=e=>({ok:!1,why:e});var Se=e=>e.replace(/\s+/g," ").trim(),Br=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,at={orb:'orbs used to mean "smart"',thinking:'"thinking" dots where nothing is being made',"loader-dots":'"thinking" dots where nothing is being made',"assistant-pill":'a pill that stands for "smart" and does nothing'};function Dr(e,t,o){let r=o.id??"loader-bar";if(at[r])return w(`${e}: "${r}" is refused by the UI bans (ui-bans-2, part C): ${at[r]}`);let n=_(t,"p","h2","h3","h4","strong","span","small","figcaption","caption").map(s=>h(s.kids)).filter(Boolean),a=String(o.label??"")||n[0]||h(t.filter(s=>typeof s=="string"));if(!a)return w(`${e}: the piece needs the client's own words (the label prop, or a first line in the fallback)`);if(r==="glow-card")return n.length<2?w(`${e}: glow-card needs two lines in its fallback (a title and a note), both the client's own`):y({label:n[0],note:n[1]});if(r!=="chart-bars")return y({label:a});let i=_(t,"li").map(s=>({name:h(s.kids),v:Br(s.attrs["data-value"])}));return i.length<2||i.some(s=>!s.name||s.v===void 0)?w(`${e}: chart-bars needs two or more <li data-value="0-100">name</li> bars of the client's own figures`):y({label:a,names:i.map(s=>s.name),values:i.map(s=>s.v)})}function zr(e,t,o){let r=Se(String(o.text??""));if(!r)return w(`${e}: "text" must be the client's own headline (the sample "Dubai" is never used)`);let n=Se(h(t));return n===r?y({text:r}):w(`${e}: the fallback must read the same headline as "text" ("${r}"); it reads "${n}"`)}function Gr(e,t,o){let r=o.layers??[],n=c=>r.filter(u=>u.kind===c).length;if(n("video"))return w(`${e}: a video layer is not placed on a page yet; use image, text or solid layers`);let a=_(t,"img").map(c=>c.attrs.src??""),i=_(t,"p","h2","h3","h4","figcaption").map(c=>h(c.kids)).filter(Boolean);if(a.length<n("image")||a.some(c=>!c))return w(`${e}: ${n("image")} image layer(s) need that many <img src="..."> of the order's own pictures in the fallback`);if(i.length<n("text"))return w(`${e}: ${n("text")} text layer(s) need that many lines of the client's own words in the fallback`);let s=_(t,"img").map(c=>Se(c.attrs.alt??""));return y({images:a.slice(0,n("image")),words:i.slice(0,n("text")),alts:s.filter(Boolean),files:a.slice(0,n("image"))})}var Me={"ui-motion-piece":Dr,"text-preset":zr,"layer-stack":Gr};var Re=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,L=(e,...t)=>_(e,...t)[0],A=(e,t)=>w(`${e} needs ${t} in its fallback markup`),ct=(e,t)=>{let o=h(t);return o||A(e,"the client's own label text")},ut=e=>typeof e!="string";function it(e,t){let o=ct(e,t);if(ut(o))return o;let r=_(t,"input").some(n=>"checked"in n.attrs);return y({label:o,defaultChecked:r})}function st(e,t,o){let r=ct(e,t);if(ut(r))return r;let n=_(t,"input").find(s=>s.attrs.type===o);if(!n)return A(e,`an <input type="${o}">`);let a={};for(let s of["min","max","step"]){let c=Re(n.attrs[s]);c!==void 0&&(a[s]=c)}let i=Re(n.attrs.value);return y({label:r,tune:a,...i===void 0?{}:{defaultValue:i}})}function Or(e,t){let o=L(t,"input"),r=L(t,"label"),n=r?h(r.kids):h(t);if(!n)return A(e,"a <label> with the client's own words");let a=L(t,"small","p"),i=["tel","email"].includes(o?.attrs.type??"")?o.attrs.type:"text";return y({label:n,type:i,ltr:i!=="text",...a?{hint:h(a.kids)}:{},...o?.attrs.value?{defaultValue:o.attrs.value}:{}})}function Ur(e,t){let o=_(t,"option").map(a=>({label:h(a.kids),value:a.attrs.value??h(a.kids),on:"selected"in a.attrs})),r=L(t,"label","legend");if(o.length<2||!r||!h(r.kids))return A(e,"a <label> and a <select> of at least two <option>s");let n=o.find(a=>a.on);return y({label:h(r.kids),options:o.map(({label:a,value:i})=>({label:a,value:i})),...n?{defaultValue:n.value}:{}})}function Nr(e,t){let o=L(t,"button","a","abbr"),r=L(t,"span","small","p")?.kids??[],n=h(r)||o?.attrs.title||"",a=o?h(o.kids,new Set(["script","style"])):"";return!a||!n?A(e,"a <button> (the trigger) and a <span> (the tip)"):y({trigger:a,tip:n})}function Hr(e,t){let o=_(t,"a","li","button").map(a=>({e:a,v:Re(h(a.kids))})).filter(a=>a.v!==void 0);if(!o.length)return A(e,"page numbers as links (1 2 3 ...)");let r=Math.max(...o.map(a=>a.v)),n=o.find(a=>"aria-current"in a.e.attrs);return y({total:r,...n?{defaultPage:n.v}:{}})}function Wr(e,t){let o=_(t,"li").map(r=>({label:h(r.kids),href:L(r.kids,"a")?.attrs.href})).filter(r=>r.label).map(r=>r.href?r:{label:r.label});return o.length<2?A(e,"two or more <li> steps of the path"):y({items:o})}function qr(e,t){let o=_(t,"details").map(r=>({title:h(L(r.kids,"summary")?.kids??[]),body:h(r.kids.filter(n=>typeof n=="string"||n.tag!=="summary"))})).filter(r=>r.title&&r.body);return o.length?y({items:o}):A(e,"<details><summary>question</summary>answer</details>")}function Xr(e,t){let[o,r]=_(t,"button").map(i=>h(i.kids)),n=L(t,"h2","h3","h4"),a=h(t.filter(i=>typeof i=="string"||!["button","h2","h3","h4"].includes(i.tag)));return!o||!n||!a?A(e,"a <button> to open, a heading and the text"):y({open:o,title:h(n.kids),body:a,...r?{confirm:r}:{}})}var lt={"ui-micro-switch":it,"ui-micro-checkbox":it,"ui-micro-range":(e,t)=>st(e,t,"range"),"ui-micro-stepper":(e,t)=>st(e,t,"number"),"ui-micro-input":Or,"ui-micro-selector":Ur,"ui-micro-tooltip":Nr,"ui-micro-pagination":Hr,"ui-micro-breadcrumb":Wr,"ui-micro-accordion":qr,"ui-micro-modal":Xr};function ft(e,t,o={}){let r=lt[e]??Me[e];return r?r(e,nt(t),o):y({})}var ca=[...Object.keys(lt),...Object.keys(Me)];function mt(e,t,o){let r=document.createElement("div");r.hidden=!0,r.setAttribute("data-mf-fallback",""),r.append(...e.childNodes);let n=document.createElement("div");n.setAttribute("dir",/^ar(-|$)/i.test(t)?"rtl":"ltr"),n.setAttribute("lang",t),e.append(r,n);try{if(o(n),!n.firstElementChild)throw new Error("nothing was drawn")}catch(a){throw e.replaceChildren(...r.childNodes),a}return n}var jr=/[\u0600-\u06ff]/,Vr=e=>new Promise((t,o)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>o(new Error(`the picture ${e} did not load`)),r.src=e}),dt=async(e,t,o)=>{let r=ft("layer-stack",e.innerHTML,t);if(!r.ok)throw new Error(r.why);let n=await Promise.all(r.props.images.map(Vr)),a=0,i=0,s=r.props.words,c=f=>{if(f.kind==="image")return{kind:"image",image:n[a++]};if(f.kind==="text"){let p=s[i++];return{kind:"text",text:p,colour:f.colour,dir:jr.test(p)?"rtl":"ltr"}}return{kind:"solid",colour:f.colour}},u=t.layers.map(f=>({id:f.id,blend:f.blend,opacity:f.opacity,sizing:{fit:"cover"},source:c(f)})),l=s[0]??r.props.alts[0]??e.getAttribute("aria-label")??"",d=e.closest("[lang]")?.getAttribute("lang")??"en";mt(e,d,f=>{let p=document.createElement("canvas");p.width=t.width,p.height=t.height,p.style.cssText="display:block;width:100%;height:auto",l?(p.setAttribute("role","img"),p.setAttribute("aria-label",l)):p.setAttribute("aria-hidden","true"),f.append(p);let g=J(p,{width:t.width,height:t.height,layers:u},{forceStill:o.reducedMotion});if(g.mode==="refused")throw new Error(g.reason??"refused");g.draw(0)})};var pt={decay:.9,zoom:1.01,rotate:1.5,driftX:0,driftY:0,shift:0,inject:.35,base:0,colour:"#ffffff",radius:.05,strength:1};var U=8,Yr={decay:[0,.995],zoom:[.9,1.1],rotate:[-10,10],driftX:[-.05,.05],driftY:[-.05,.05],shift:[-30,30],inject:[0,1],base:[0,1],radius:[.005,.3],strength:[0,1]};function Te(e){for(let[t,[o,r]]of Object.entries(Yr)){let n=e[t];if(!Number.isFinite(n)||n<o||n>r)return`feedback ${t} ${n} is outside ${o} to ${r}`}return x(e.colour)?null:"feedback colour is not hex"}function ht(e){return e.length>U?`at most ${U} segments`:e.every(o=>[o.x0,o.y0,o.x1,o.y1].every(r=>Number.isFinite(r)))?null:"a segment has a point that is not a number"}var ae=e=>Math.min(1,Math.max(0,e));function Kr(e,t){let o=t*Math.PI/180,r=Math.cos(o),n=Math.sin(o),a=1/Math.sqrt(3),i=(e[0]+e[1]+e[2])*a,s=[a*(e[2]-e[1]),a*(e[0]-e[2]),a*(e[1]-e[0])];return[0,1,2].map(c=>ae(e[c]*r+s[c]*n+a*i*(1-r)))}var ie=class{constructor(t,o){this.w=t;this.h=o;this.s=new Float32Array(t*o*3)}w;h;s;reset(){this.s.fill(0)}read(t,o,r,n){if(n[0]=n[1]=n[2]=0,o<0||o>1||r<0||r>1)return;let a=o*this.w-.5,i=(1-r)*this.h-.5,s=Math.floor(a),c=Math.floor(i),u=a-s,l=i-c;for(let[d,f,p]of[[0,0,(1-u)*(1-l)],[1,0,u*(1-l)],[0,1,(1-u)*l],[1,1,u*l]]){let g=Math.min(this.w-1,Math.max(0,s+d)),S=(Math.min(this.h-1,Math.max(0,c+f))*this.w+g)*3;for(let M=0;M<3;M++)n[M]+=t[S+M]*p}}step(t,o,r){let{w:n,h:a}=this,i=n/a,s=this.s.slice(),c=x(r.colour)??[1,1,1,1],u=r.rotate*Math.PI/180,l=[0,0,0];for(let d=0;d<a;d++)for(let f=0;f<n;f++){let p=(f+.5)/n,g=1-(d+.5)/a,I=(p-.5)*i,S=g-.5,M=(I*Math.cos(u)+S*Math.sin(u))/r.zoom,nr=(-I*Math.sin(u)+S*Math.cos(u))/r.zoom;this.read(s,M/i+.5-r.driftX,nr+.5-r.driftY,l);let ar=Kr(l.map(P=>P*r.decay),r.shift),ir=Zr(p*i,g,o,i,r),Ie=(d*n+f)*3;for(let P=0;P<3;P++){let sr=ae((t?t[Ie+P]*r.inject:0)+c[P]*ir);this.s[Ie+P]=1-(1-ar[P])*(1-sr)}}}frame(t,o){let r=new Uint8ClampedArray(this.w*this.h*4);for(let n=0;n<this.w*this.h;n++){for(let a=0;a<3;a++){let i=t?t[n*3+a]*o.base:0;r[n*4+a]=Math.round((1-(1-i)*(1-this.s[n*3+a]))*255)}r[n*4+3]=255}return r}};function Zr(e,t,o,r,n){let a=0;for(let i of o){let s=i.x0*r,c=i.y0,u=i.x1*r,l=i.y1,d=u-s,f=l-c,p=d*d+f*f,g=p>0?ae(((e-s)*d+(t-c)*f)/p):0,I=Math.hypot(e-s-d*g,t-c-f*g);a+=n.strength*Math.exp(-((I/n.radius)**2))}return ae(a)}var gt=`#version 300 es
precision highp float;
`,Jr=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,Qr=gt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res, u_drift;
uniform float u_decay, u_zoom, u_rot, u_inject, u_shift, u_radius, u_str;
uniform vec3 u_col;
uniform vec4 u_seg[${U}];
uniform int u_n;
out vec4 o;
vec3 hue(vec3 c, float t) {
  float k = inversesqrt(3.), dt = (c.r + c.g + c.b) * k;
  vec3 cr = k * vec3(c.b - c.g, c.r - c.b, c.g - c.r);
  return clamp(c * cos(t) + cr * sin(t) + k * dt * (1. - cos(t)), 0., 1.);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float a = u_res.x / u_res.y;
  vec2 d = (uv - .5) * vec2(a, 1.);
  vec2 s = vec2(d.x * cos(u_rot) + d.y * sin(u_rot),
    -d.x * sin(u_rot) + d.y * cos(u_rot)) / u_zoom;
  vec2 su = vec2(s.x / a, s.y) + .5 - u_drift;
  bool in_ = all(greaterThanEqual(su, vec2(0.))) && all(lessThanEqual(su,
    vec2(1.)));
  vec3 r = in_ ? texture(u_prev, su).rgb * u_decay : vec3(0.);
  r = hue(r, u_shift);
  float b = 0.;
  vec2 p = vec2(uv.x * a, uv.y);
  for (int i = 0; i < ${U}; i++) {
    if (i >= u_n) break;
    vec2 e0 = vec2(u_seg[i].x * a, u_seg[i].y);
    vec2 e1 = vec2(u_seg[i].z * a, u_seg[i].w);
    vec2 e = e1 - e0;
    float len = dot(e, e);
    float t = len > 0. ? clamp(dot(p - e0, e) / len, 0., 1.) : 0.;
    b += u_str * exp(-pow(length(p - e0 - e * t) / u_radius, 2.));
  }
  vec3 add = clamp(texture(u_src, uv).rgb * u_inject + u_col
    * clamp(b, 0., 1.), 0., 1.);
  o = vec4(1. - (1. - r) * (1. - add), 1.);
}`,eo=gt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res;
uniform float u_base;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 b = texture(u_src, uv).rgb * u_base;
  o = vec4(1. - (1. - b) * (1. - texture(u_prev, uv).rgb), 1.);
}`;function bt(e,t){let o=e.createProgram();for(let[r,n]of[[e.VERTEX_SHADER,Jr],[e.FRAGMENT_SHADER,t]]){let a=e.createShader(r);if(e.shaderSource(a,n),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(`shader failed: ${e.getShaderInfoLog(a)??""}`);e.attachShader(o,a)}if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(o)??""}`);return{p:o,loc:r=>e.getUniformLocation(o,r)}}function Le(e,t,o,r){let n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n);for(let[a,i]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,a,i);return r&&e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,o,0,e.RGBA,e.HALF_FLOAT,null),n}var se=class{constructor(t,o,r){this.canvas=t;this.w=o;this.h=r;let n=t.getContext("webgl2",{preserveDrawingBuffer:!0});if(!n)throw new Error("WebGL2 is not available");if(!n.getExtension("EXT_color_buffer_float"))throw new Error("float render targets are not available");this.gl=n,this.step=bt(n,Qr),this.show=bt(n,eo),this.t=[Le(n,o,r,!0),Le(n,o,r,!0)],this.f=this.t.map(a=>{let i=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,i),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,a,0),i}),this.srcTex=Le(n,1,1,!1),this.setSource(null),this.reset()}canvas;w;h;gl;step;show;t;f;srcTex;cur=0;reset(){let t=this.gl;for(let o of this.f)t.bindFramebuffer(t.FRAMEBUFFER,o),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)}setSource(t){let o=this.gl;o.bindTexture(o.TEXTURE_2D,this.srcTex),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),t?o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t):o.texImage2D(o.TEXTURE_2D,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1)}bind(t,o){let r=this.gl;r.useProgram(t.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,o),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,this.srcTex),r.uniform1i(t.loc("u_prev"),0),r.uniform1i(t.loc("u_src"),1),r.uniform2f(t.loc("u_res"),this.w,this.h)}frame(t,o){let r=this.gl,n=this.step,a=1-this.cur;r.viewport(0,0,this.w,this.h),r.bindFramebuffer(r.FRAMEBUFFER,this.f[a]),this.bind(n,this.t[this.cur]);let i=x(o.colour)??[1,1,1,1];r.uniform1f(n.loc("u_decay"),o.decay),r.uniform1f(n.loc("u_zoom"),o.zoom),r.uniform1f(n.loc("u_rot"),o.rotate*Math.PI/180),r.uniform1f(n.loc("u_shift"),o.shift*Math.PI/180),r.uniform1f(n.loc("u_inject"),o.inject),r.uniform1f(n.loc("u_radius"),o.radius),r.uniform1f(n.loc("u_str"),o.strength),r.uniform2f(n.loc("u_drift"),o.driftX,o.driftY),r.uniform3f(n.loc("u_col"),i[0],i[1],i[2]),r.uniform1i(n.loc("u_n"),t.length);let s=new Float32Array(U*4);t.forEach((c,u)=>s.set([c.x0,c.y0,c.x1,c.y1],u*4)),r.uniform4fv(n.loc("u_seg"),s),r.drawArrays(r.TRIANGLES,0,3),this.cur=a,r.bindFramebuffer(r.FRAMEBUFFER,null),this.bind(this.show,this.t[a]),r.uniform1f(this.show.loc("u_base"),o.base),r.drawArrays(r.TRIANGLES,0,3)}read(){let t=this.gl,o=new Uint8Array(this.w*this.h*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,this.w,this.h,t.RGBA,t.UNSIGNED_BYTE,o);let r=new Uint8ClampedArray(o.length),n=this.w*4;for(let a=0;a<this.h;a++)r.set(o.subarray((this.h-1-a)*n,(this.h-a)*n),a*n);return r}};var Ae=2048;function vt(e,t,o){if(!e)return null;let r=document.createElement("canvas");r.width=t,r.height=o;let n=r.getContext("2d");n.drawImage(e,0,0,t,o);let a=n.getImageData(0,0,t,o).data,i=new Float32Array(t*o*3);for(let s=0;s<t*o;s++)for(let c=0;c<3;c++)i[s*3+c]=a[s*4+c]/255;return i}function to(e,t){let o=()=>{};return{canvas:e,mode:"refused",reason:t,step:o,reset:o,setParams:()=>t,setSource:o,read:()=>new Uint8ClampedArray(0)}}function ro(e,t){let{width:o,height:r}=e;return!Number.isInteger(o)||!Number.isInteger(r)||o<1||r<1||o>Ae||r>Ae?`size ${o} x ${r} is outside 1 to ${Ae}`:Te(t)}function oo(e,t){let{width:o,height:r}=t,n=null,a=t.forceCpu?"the CPU engine was asked for":null;try{t.forceCpu||(n=new se(e,o,r))}catch(s){a=s.message}let i=e;return!n&&!e.getContext("2d")&&(i=document.createElement("canvas"),i.width=o,i.height=r,e.replaceWith(i)),{gpu:n,why:a,shown:i}}function xt(e,t){let{width:o,height:r}=t,n={...pt,...t.params},a=ro(t,n);if(a)return to(e,a);e.width=o,e.height=r;let{gpu:i,why:s,shown:c}=oo(e,t),u=new ie(o,r),l=vt(t.source??null,o,r);i?.setSource(t.source??null);let d=f=>{u.step(l,f,n);let p=new Uint8ClampedArray(u.frame(l,n));c.getContext("2d").putImageData(new ImageData(p,o,r),0,0)};return{canvas:c,mode:i?"webgl":"cpu",reason:i?null:s,step(f=[]){let p=ht(f);if(p)throw new Error(p);i?i.frame(f,n):d(f)},setParams(f){let p={...n,...f},g=Te(p);return g||(n=p),g},setSource(f){l=vt(f,o,r),i?.setSource(f)},reset(){u.reset(),i?.reset()},read:()=>i?i.read():c.getContext("2d").getImageData(0,0,o,r).data}}function ce(e,t){let o=0,r=!0,n=!0,a=c=>{o=0,!(!r||!n||document.hidden)&&(t(c),r&&(o=requestAnimationFrame(a)))},i=()=>{r&&!o&&n&&!document.hidden&&(o=requestAnimationFrame(a))},s=typeof IntersectionObserver>"u"?null:new IntersectionObserver(c=>{n=c.some(u=>u.isIntersecting),i()});return s?.observe(e),document.addEventListener("visibilitychange",i),i(),()=>{r=!1,cancelAnimationFrame(o),o=0,s?.disconnect(),document.removeEventListener("visibilitychange",i)}}function ue(e,t){let o=!1,r=n=>{n.preventDefault(),o||(o=!0,t())};return e.addEventListener("webglcontextlost",r),()=>e.removeEventListener("webglcontextlost",r)}function N(e){for(let t of["webgl2","webgl"]){let o=e.getContext(t);if(o){o.getExtension("WEBGL_lose_context")?.loseContext();return}}}function Q(e,t,o=2){let r=e.getBoundingClientRect(),n=Math.min(o,Math.min(devicePixelRatio||1,2)),a=Math.max(1,r.width*n),i=Math.max(1,r.height*n),s=Math.min(1,t/Math.max(a,i));return{width:Math.max(1,Math.round(a*s)),height:Math.max(1,Math.round(i*s))}}async function H(e){let t=e.querySelector("img");if(!t)throw new Error("the mount holds no picture");try{await t.decode()}catch{throw new Error("the picture did not load")}if(!t.naturalWidth)throw new Error("the picture is empty");return t}function W(e,t){let o=document.createElement("canvas");return o.setAttribute("aria-hidden","true"),o.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:contain;pointer-events:none",e.prepend(o),t.style.opacity="0",o}function C(e,t){e.style.opacity="",t.remove()}var yt=async(e,t,o)=>{let r=await H(e);if(o.reducedMotion)return;let n=W(e,r),{width:a,height:i}=Q(e,640,1),s=xt(n,{width:a,height:i,source:r,params:{decay:t.decay,zoom:t.zoom,rotate:t.rotate,inject:t.inject,colour:t.colour,radius:t.radius}});if(s.mode==="refused")throw C(r,n),new Error(s.reason??"refused");s.canvas!==n&&(s.canvas.style.cssText=n.style.cssText);let c=null,u=null,l=S=>{let M=e.getBoundingClientRect();return{x:(S.clientX-M.left)/M.width,y:1-(S.clientY-M.top)/M.height}},d=S=>{u=l(S)},f=()=>{c=u=null};e.addEventListener("pointermove",d),e.addEventListener("pointerleave",f);let p=ce(e,()=>{let S=c&&u?[{x0:c.x,y0:c.y,x1:u.x,y1:u.y}]:[];c=u,s.step(S)}),g=()=>{e.removeEventListener("pointermove",d),e.removeEventListener("pointerleave",f)},I=ue(s.canvas,()=>{p(),g(),C(r,s.canvas)});return{dispose(){p(),I(),g(),N(s.canvas)}}};var b=(e,t,o,r)=>({key:e,kind:"float",default:t,min:o,max:r}),ee=(e,t,o)=>({key:e,kind:"vec2",default:[t,o]}),k=`
vec4 pm(vec2 p) { vec4 s = px(p); return vec4(s.rgb * s.a, s.a); }
vec4 unpm(vec4 s) {
  return s.a > .0001 ? vec4(clamp(s.rgb / s.a, 0., 1.), s.a) : vec4(0.);
}
float ign(vec2 f) {
  return fract(52.9829189 * fract(dot(f, vec2(.06711056, .00583715))));
}
float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec2 rot2(vec2 q, float a) {
  return vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
}
`;var le=16,q=[0,1,2,2,3],Pe=96,fe=12,no={cost:{passes:2,taps:2*(2*le+1)},effect:{id:"gaussian-blur",label:"Gaussian blur",passes:2,params:[b("radius",12,0,48)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (u_radius / ${le}.) / u_res;
  float k = 3. / ${le}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${le}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + d * float(i)) + pm(uv - d * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}`}},ao={cost:{passes:q.length,taps:4*q.length},effect:{id:"fast-blur",label:"Fast blur",passes:q.length,params:[b("radius",12,0,64)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float k[${q.length}] = float[${q.length}](${q.map(e=>`${e}.`).join(", ")});
  vec2 d = vec2((k[u_pass] + .5) * u_radius / 15.7) / u_res;
  return unpm((pm(uv + d) + pm(uv - d)
    + pm(uv + vec2(d.x, -d.y)) + pm(uv + vec2(-d.x, d.y))) * .25);
}`}},io={cost:{passes:1,taps:Pe},effect:{id:"bokeh-blur",label:"Bokeh blur",params:[b("radius",14,0,48),b("highlights",3,0,8)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float j = ign(uv * u_res) * 6.2831853;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 0; i < ${Pe}; i++) {
    float a = float(i) * 2.399963 + j;
    float r = u_radius * sqrt((float(i) + .5) / ${Pe}.);
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float w = 1. + u_highlights * pow(luma(t.rgb), 4.);
    s += vec4(t.rgb * t.a, t.a) * w;
    ws += w;
  }
  return unpm(s / ws);
}`}},so={cost:{passes:2,taps:2*(2*fe+1)},effect:{id:"progressive-blur",label:"Progressive blur",passes:2,params:[b("radius",24,0,48),b("position",.5,0,1),b("band",.12,0,.5),b("falloff",.3,.02,1),b("angle",0,-90,90)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  float a = radians(u_angle);
  vec2 q = (uv - .5) * u_res / u_res.y;
  float d = abs(dot(q, vec2(-sin(a), cos(a))) + (u_position - .5));
  float amt = u_radius * smoothstep(0., 1.,
    max(d - u_band, 0.) / u_falloff);
  if (amt < .01) return c;
  vec2 st = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (amt / ${fe}.) / u_res;
  float k = 3. / ${fe}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${fe}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + st * float(i)) + pm(uv - st * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}`}},_t=[no,ao,io,so];var X=64,co={cost:{passes:1,taps:X},effect:{id:"radial-blur",label:"Radial (spin) blur",params:[b("angle",14,0,90),ee("centre",.5,.5)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  float arc = radians(u_angle);
  int n = int(clamp(length(q) * arc / 2.5, 1., ${X}.));
  if (u_angle < .01 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${X}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n) - .5;
    s += pm((o + rot2(q, t * arc)) / u_res);
  }
  return unpm(s / float(n));
}`}},uo={cost:{passes:1,taps:X},effect:{id:"zoom-blur",label:"Zoom blur",params:[b("strength",.25,0,1),ee("centre",.5,.5)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  int n = int(clamp(length(q) * u_strength / 2.5, 1., ${X}.));
  if (u_strength < .001 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${X}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n);
    s += pm((o + q * (1. - u_strength * t)) / u_res);
  }
  return unpm(s / float(n));
}`}},Et=[co,uo];var te=96,wt=3,kt=k+`
vec4 gather(vec2 uv, float radius, float thr) {
  float j = ign(uv * u_res) * 6.2831853;
  vec4 g = vec4(0.);
  for (int i = 0; i < ${te}; i++) {
    float u = (float(i) + .5) / ${te}.;
    float r = radius * sqrt(-log(1. - u * (1. - exp(-${wt}.))) / ${wt}.);
    float a = float(i) * 2.399963 + j;
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float k = clamp((luma(t.rgb) - thr) / max(1. - thr, .05), 0., 1.);
    g += vec4(t.rgb * t.a, t.a) * k;
  }
  return g / ${te}.;
}
vec4 screenOn(vec4 c, vec4 g) {
  vec4 p = vec4(c.rgb * c.a, c.a);
  return unpm(1. - (1. - p) * (1. - clamp(g, 0., 1.)));
}
`,lo=[b("threshold",.7,0,1),b("intensity",2,0,10)],fo={cost:{passes:1,taps:te+1},effect:{id:"bloom",label:"Bloom",params:[b("radius",24,1,128),...lo],glsl:kt+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  return screenOn(c, gather(uv, u_radius, u_threshold) * u_intensity);
}`}},mo={cost:{passes:1,taps:te+1},effect:{id:"halation",label:"Halation",params:[b("radius",40,1,128),{key:"tint",kind:"colour",default:"#ff4a1a"},b("threshold",.72,0,1),b("intensity",2.5,0,10)],glsl:kt+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  vec4 g = gather(uv, u_radius, u_threshold);
  float e = luma(g.rgb) * u_intensity;
  return screenOn(c, vec4(u_tint * e, g.a * u_intensity));
}`}},St=[fo,mo];var Fe=9,Mt={cost:{passes:1,taps:Fe},effect:{id:"chromatic-aberration",label:"Chromatic aberration",params:[b("amount",8,0,64),b("radial",1,0,1),b("angle",0,-180,180),ee("centre",.5,.5)],glsl:k+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_amount < .01) return c;
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  vec2 fixd = vec2(cos(radians(u_angle)), sin(radians(u_angle)));
  vec2 off = mix(fixd, q / (.5 * length(u_res)), u_radial) * u_amount;
  vec3 s = vec3(0.), w = vec3(0.), al = vec3(0.);
  for (int i = 0; i < ${Fe}; i++) {
    float t = float(i) / ${Fe-1}. * 2. - 1.;
    vec4 p = pm(uv + off * t / u_res);
    vec3 k = vec3(smoothstep(-.4, .9, t), exp(-3. * t * t),
      (1.-smoothstep(-.9,.4, t)));
    s += p.rgb * k; al += p.a * k; w += k;
  }
  s /= w; al /= w;
  float a = max(al.r, max(al.g, al.b));
  return a > .0001 ? vec4(clamp(s / a, 0., 1.), a) : vec4(0.);
}`}};var Rt=[..._t,...Et,...St,Mt],po=Rt.map(e=>e.effect.id);function Tt(){O();for(let e of Rt)R(e.effect.id)||$(e.effect);return po}var j="float a = u_res.x / u_res.y;",Ce=e=>`vec2 d = vec2((uv.x - ${e}.x) * a, uv.y - ${e}.y);`,Lt=e=>`px(vec2(d.x / a + ${e}.x, d.y + ${e}.y))`,ho=e=>`vec2(d.x / a + ${e}.x, d.y + ${e}.y)`,At=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ce("u_centre")}
  float t = clamp(1. - length(d) / u_radius, 0., 1.);
  float g = u_strength * t * t, s = sin(g), k = cos(g);
  d = vec2(d.x * k - d.y * s, d.x * s + d.y * k);
  return ${Lt("u_centre")};
}`,Pt=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ce("u_centre")}
  vec2 m;
  if (u_unwrap >= .5) {
    float th = (uv.x - .5) * 6.283185307179586, r = uv.y * .5;
    d = vec2(r * sin(th), r * cos(th));
    m = ${ho("u_centre")};
  } else {
    m = vec2(atan(d.x, d.y) / 6.283185307179586 + .5, length(d) / .5);
  }
  return px(uv + (m - uv) * u_amount);
}`,Ft=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ce("u_centre")}
  float g = radians(u_angle);
  vec2 ax = vec2(cos(g), sin(g)), pe = vec2(-ax.y, ax.x);
  float across = dot(d, pe);
  float w = exp(-pow(across / u_width, 2.));
  float l = dot(d, ax) / (1. + u_amount * w);
  d = ax * l + pe * across;
  return ${Lt("u_centre")};
}`,Ct=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  float x = uv.x * a, y = uv.y, k = u_scale * 6.283185307179586;
  float t = u_time * u_speed;
  float ox = sin(y * k + t) + .5 * sin(y * k * 2.1 - t * 1.7 + 1.3);
  float oy = cos(x * k * 1.13 + t * 1.3)
    + .5 * cos(x * k * 2.3 + t * .9 + 2.1);
  return px(vec2(uv.x + ox * u_amount / a, uv.y + oy * u_amount));
}`,It=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  vec2 f = vec2(0.);
  float an[3] = float[3](.6, 2.1, 3.9);
  for (int i = 0; i < 3; i++) {
    vec2 dir = vec2(cos(an[i]), sin(an[i]));
    float arg = dot(vec2(uv.x * a, uv.y), dir) * u_scale * 6.283185307179586
      + u_time * u_speed * (1. + float(i) * .37) + float(i) * 1.9;
    f += cos(arg) * vec2(dir.y, -dir.x);
  }
  f = f / 3. * u_amount / vec2(a, 1.);
  vec4 s = vec4(0.);
  for (int j = 0; j < 5; j++) {
    float k = 1. + u_smear * (float(j) / 4. - .5) * 2.;
    vec4 t = px(uv + f * k);
    s += vec4(t.rgb * t.a, t.a);
  }
  s /= 5.;
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}`,$t=`
vec2 hash2(vec2 id) {
  vec2 p = fract(id * vec2(.1031, .103));
  p += dot(p, p.yx + 33.33);
  return fract((p.xx + p.yx) * p.yx);
}
vec2 seedOf(vec2 id) { return id + .5 + (hash2(id) - .5) * .8; }
vec2 nearestId(vec2 q) {
  vec2 cq = floor(q), best = cq;
  float bd = 1e9;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = cq + vec2(i, j);
    float d = distance(q, seedOf(id));
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}
vec4 fx(vec4 c, vec2 uv) {
  ${j}
  vec2 pt = vec2(uv.x * a, uv.y) * u_cells;
  vec2 cc = u_centre * vec2(a, 1.) * u_cells;
  vec2 cp = floor(pt);
  vec4 best = vec4(0.);
  float bz = -1.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = cp + vec2(i, j), s = seedOf(id), h = hash2(id + 17.);
    vec2 dir = s - cc;
    float n = max(length(dir), 1e-6);
    float k = u_amount * (.35 + .65 * h.x) * .9;
    float ang = (h.y - .5) * 2. * u_spin * u_amount;
    vec2 r = pt - s - dir / n * k;
    vec2 q = s + vec2(r.x * cos(ang) - r.y * sin(ang),
      r.x * sin(ang) + r.y * cos(ang));
    if (nearestId(q) != id || h.x <= bz) continue;
    vec2 uq = vec2(q.x / u_cells / a, q.y / u_cells);
    if (uq.x < 0. || uq.x > 1. || uq.y < 0. || uq.y > 1.) continue;
    bz = h.x;
    vec4 t = px(uq);
    best = vec4(t.rgb * (1. - u_shade * u_amount * h.y), t.a);
  }
  return best;
}`;var v=(e,t,o,r)=>({key:e,kind:"float",default:t,min:o,max:r}),me={key:"centre",kind:"vec2",default:[.5,.5]},Bt=[{id:"distort-liquify",label:"Liquify",glsl:Ct,params:[v("amount",.03,0,.2),v("scale",3,.5,12),v("speed",.6,-4,4)]},{id:"distort-swirl",label:"Swirl",glsl:At,params:[me,v("radius",.5,.05,1.5),v("strength",4,-12,12)]},{id:"distort-polar",label:"Polar",glsl:Pt,params:[me,v("amount",1,0,1),v("unwrap",0,0,1)]},{id:"distort-stretch",label:"Stretch",glsl:Ft,params:[me,v("angle",0,-180,180),v("amount",2.5,-.9,8),v("width",.12,.02,1)]},{id:"distort-flow",label:"Flow field",glsl:It,params:[v("amount",.05,0,.3),v("scale",2,.5,8),v("speed",.5,-4,4),v("smear",.6,0,1)]},{id:"distort-shatter",label:"Shatter",glsl:$t,params:[me,v("cells",9,2,40),v("amount",.5,0,1),v("spin",.5,0,1),v("shade",.35,0,1)]}];function Dt(){for(let e of Bt)R(e.id)||$(e);return Bt.map(e=>e.id)}var zt=e=>async(t,o,r)=>{let n=await H(t);e();let a=W(t,n),{width:i,height:s}=Q(t,1280,1.5),c=J(a,{width:i,height:s,layers:[{id:"picture",source:{kind:"image",image:n},sizing:{fit:"cover"},effects:[{id:o.effect,params:o.params??{}}]}]});if(c.mode!=="webgl")throw c.dispose(),C(n,c.canvas),new Error(c.reason??"the stack did not mount");return r.reducedMotion?c.draw(0):c.play(),{dispose:()=>c.dispose()}},Gt=zt(Tt),Ot=zt(Dt);var Ut=`vec3 env(vec3 d){
float y=smoothstep(-.6,.9,d.y);
vec3 c=mix(u_c[0]*.6,u_c[4],y);
c+=vec3(1.,.97,.9)*smoothstep(.55,.9,dot(d,
normalize(vec3(.5,.7,.5))))*1.1;
c+=u_c[3]*smoothstep(.7,.95,dot(d,
normalize(vec3(-.8,.2,.4))))*.6;
return c;}
float occlusion(vec3 p,vec3 n){
float s=0.,w=1.;
for(int i=1;i<=3;i++){float h=.06*float(i);
s+=w*(h-map(p+n*h));w*=.6;}
return clamp(1.-1.6*s,0.,1.);}
float rimOf(vec3 n,vec3 rd){return 1.-clamp(dot(n,-rd),0.,1.);}`,bo=`vec3 pageAt(vec3 pe,vec3 dir){
float k=(BACKZ-pe.z)/min(dir.z,-.05);
vec3 pb=pe+dir*k;
vec2 pp=FOC*pb.xy/(CAMZ-pb.z);
return backdrop(pp*min(u_res.x,u_res.y)/u_res*.5+.5);}`,Nt={clay:`vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
float dif=clamp(dot(n,L)*.55+.45,0.,1.);dif*=dif;
vec3 base=mix(u_c[1],u_c[2],.3);
vec3 sky=mix(vec3(.4),u_c[4],.5+.5*n.y);
vec3 c=base*(.18*sky+.82*dif)*ao;
return c+u_c[3]*pow(rimOf(n,rd),3.)*.07;}`,lacquer:`vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
float dif=clamp(dot(n,L)*.5+.5,0.,1.);
float fr=.04+.96*pow(rimOf(n,rd),5.);
float sp=pow(max(dot(reflect(-L,n),-rd),0.),90.);
vec3 body=u_c[1]*(.15+.85*dif)*ao*(1.-fr);
return body+env(reflect(rd,n))*fr*.9+vec3(1.)*sp*1.1;}`,metal:`vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
vec3 tint=mix(u_c[2],u_c[3],.35);
float fr=pow(rimOf(n,rd),4.);
return tint*env(reflect(rd,n))*(.85+.4*fr)*(.6+.4*ao);}`,glass:`${bo}
vec3 inside(vec3 p,vec3 n,vec3 rd,out vec3 pe,out vec3 ne){
vec3 ri=refract(rd,n,1./u_ior);
vec3 q=p-n*.004;float s=.01;
for(int i=0;i<28;i++){float d=-map(q+ri*s);
if(d<.0015)break;s+=max(d,.012);}
pe=q+ri*s;ne=nrm(pe);return ri;}
vec3 leave(vec3 pe,vec3 ne,vec3 ri,float ior){
vec3 ro=refract(ri,-ne,ior);
if(dot(ro,ro)<.01)return env(reflect(ri,-ne))*.8;
return pageAt(pe,ro);}
vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
vec3 pe,ne;vec3 ri=inside(p,n,rd,pe,ne);
vec3 c=vec3(leave(pe,ne,ri,u_ior*(1.-u_disp)).r,
leave(pe,ne,ri,u_ior).g,leave(pe,ne,ri,u_ior*(1.+u_disp)).b);
c*=mix(vec3(1.),u_c[2],.3);
float fr=.04+.96*pow(rimOf(n,rd),5.);
float sp=pow(max(dot(reflect(-L,n),-rd),0.),120.);
return mix(c,env(reflect(rd,n)),fr)+vec3(1.)*sp*.9;}`,matcap:`vec3 ramp(float x){x=clamp(x,0.,1.)*4.;
vec3 a=mix(u_c[0],u_c[1],clamp(x,0.,1.));
a=mix(a,u_c[2],clamp(x-1.,0.,1.));
a=mix(a,u_c[3],clamp(x-2.,0.,1.));
return mix(a,u_c[4],clamp(x-3.,0.,1.));}
vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
if(u_hasMatcap>.5)return texture(u_matcap,n.xy*.5+.5).rgb;
float h=pow(max(dot(n,normalize(vec3(-.35,.55,.75))),0.),28.);
vec3 c=ramp(.15+.55*(.5+.5*n.y)-.1*n.x);
c=mix(c,u_c[4],h*.85);
return c+u_c[3]*pow(1.-clamp(n.z,0.,1.),2.)*.35;}`};var Ht={sphere:"float shp(vec3 p){return length(p)-.85;}",torus:`float shp(vec3 p){
return length(vec2(length(p.xz)-.62,p.y))-.27;}`,gem:`float shp(vec3 p){
vec3 a=abs(p);
float oct=(a.x+a.y+a.z-1.05)*.57735;
float table=p.y-.42;
float girdle=(a.x+a.z)*.7071-.78;
return max(max(oct,table),girdle);}`,blob:`float smin(float a,float b,float k){
float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float shp(vec3 p){float t=u_t*.8;
vec3 o1=vec3(.36*sin(t),.3*cos(t*1.3),.2*sin(t*.7));
vec3 o2=vec3(-.34*cos(t*.9),-.28*sin(t),.24*cos(t*1.1));
vec3 o3=vec3(.12*sin(t*1.7),.42*cos(t*.6),-.3*sin(t*.8));
float d=length(p-o1)-.5;
d=smin(d,length(p-o2)-.46,.5);
d=smin(d,length(p-o3)-.4,.5);
return smin(d,length(p)-.42,.5);}`,star:`float star2(vec2 p,float R,float r){
float sec=TAU/5.;
float a=atan(p.x,p.y);
a=mod(a+sec*.5,sec)-sec*.5;
vec2 q=length(p)*vec2(sin(abs(a)),cos(a));
vec2 tip=vec2(0.,R);
vec2 e=r*vec2(sin(sec*.5),cos(sec*.5))-tip;
vec2 w=q-tip;
float h=clamp(dot(w,e)/dot(e,e),0.,1.);
return length(w-e*h)*sign(e.x*w.y-e.y*w.x);}
float shp(vec3 p){
float d=star2(p.xy,.88,.4);
vec2 w=vec2(d,abs(p.z)-.14);
return min(max(w.x,w.y),0.)+length(max(w,0.))-.06;}`,link:`float shp(vec3 p){
vec2 q=vec2(max(abs(p.y)-.36,0.),p.x);
return length(vec2(length(q)-.42,p.z))-.16;}`,ribbon:`float shp(vec3 p){
p.z+=.1*sin(p.x*2.6);
float a=p.x*1.9+.4;float c=cos(a),s=sin(a);
p.yz=mat2(c,-s,s,c)*p.yz;
vec3 d=abs(p)-vec3(1.,.32,.02);
float b=length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);
return (b-.015)*.55;}`},Wt=`vec3 warp(vec3 q){
float c=cos(u_twist*q.y),s=sin(u_twist*q.y);
q.xz=mat2(c,-s,s,c)*q.xz;
c=cos(u_bend*q.x);s=sin(u_bend*q.x);
q.xy=mat2(c,-s,s,c)*q.xy;
q.xz/=max(1.+u_taper*q.y,.25);
return q;}
float lipschitz(){
return 1./(1.+.8*abs(u_twist)+.6*abs(u_bend)+.8*abs(u_taper));}`;var qt=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(p*2.-1.,0.,1.);}`,Xt=["u_res","u_t","u_size","u_spin","u_tilt","u_twist","u_bend","u_taper","u_light","u_steps","u_ior","u_disp","u_flat","u_debug","u_hasBack","u_hasMatcap","u_c","u_back","u_matcap"],go=`#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_t,u_size,u_spin,u_tilt,u_twist,u_bend,u_taper;
uniform float u_light,u_steps,u_ior,u_disp,u_flat,u_debug;
uniform float u_hasBack,u_hasMatcap;
uniform vec3 u_c[5];
uniform sampler2D u_back,u_matcap;
out vec4 o;
const float TAU=6.2831853,FOC=2.4,CAMZ=3.2,BACKZ=-1.4;
mat3 R;vec3 L;float LIP;
mat3 rotY(float a){float c=cos(a),s=sin(a);
return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);
return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`,vo=`float map(vec3 p){
return shp(warp(p*R/u_size))*u_size*LIP;}
vec3 nrm(vec3 p){vec2 e=vec2(1.,-1.)*.0009;
return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)
+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 backdrop(vec2 uv){
return u_hasBack>.5?texture(u_back,uv).rgb:u_c[4];}`,xo=`float march(vec3 ro,vec3 rd,out float dm,out float tc,
out int n){
float br=1.9*u_size;float t=max(CAMZ-br,.5);
float tmax=CAMZ+br;dm=1e9;tc=t;n=0;
for(int i=0;i<96;i++){
if(float(i)>=u_steps||t>tmax)break;
float d=map(ro+rd*t);n=i+1;
if(d<dm){dm=d;tc=t;}
if(d<.0008*t)return t;
t+=d*.9;}
return -1.;}`,yo=`void main(){
float m=min(u_res.x,u_res.y);
vec2 uv=gl_FragCoord.xy/u_res;
vec2 p=(gl_FragCoord.xy*2.-u_res)/m;
R=rotX(u_tilt)*rotY(u_t*u_spin);LIP=lipschitz();
L=normalize(vec3(sin(u_light)*.8,.75,cos(u_light)*.8+.4));
vec3 ro=vec3(0.,0.,CAMZ),rd=normalize(vec3(p,-FOC));
float dm,tc;int n;float t=march(ro,rd,dm,tc,n);
if(u_debug>.5){o=vec4(vec3(float(n)/u_steps),1.);return;}
float px=tc*2./(m*FOC);
float cov=t>0.?1.:1.-smoothstep(0.,px*1.5,dm);
vec3 bg=backdrop(uv);
if(cov<=0.){o=u_flat>.5?vec4(0.):vec4(bg,1.);return;}
vec3 pos=ro+rd*(t>0.?t:tc);
vec3 col=clamp(shadeMat(pos,nrm(pos),rd),0.,1.);
o=u_flat>.5?vec4(col*cov,cov):vec4(mix(bg,col,cov),1.);}`;function jt(e,t){return[go,Ht[e],Wt,vo,Ut,Nt[t],xo,yo].join(`
`)}var Vt=["sphere","torus","gem","blob","star","link","ribbon"],Yt=["clay","lacquer","metal","glass","matcap"];var _o=/^#[0-9a-f]{6}$/i,Eo=["#111111","#2b3fff","#7d8cff","#f7c948","#f4f6f8"],T=(e,t,o,r,n)=>({kind:"range",key:e,min:t,max:o,step:r,default:n}),Kt=[{kind:"choice",key:"shape",options:Vt,default:"sphere"},{kind:"choice",key:"material",options:Yt,default:"clay"},...Eo.map((e,t)=>({kind:"colour",key:`colour${t}`,default:e})),T("size",.5,1.5,.05,1),T("spin",0,2,.05,.4),T("tilt",-1.6,1.6,.05,.3),T("twist",-3,3,.1,0),T("bend",-1.5,1.5,.05,0),T("taper",-.8,.8,.05,0),T("light",-3.14,3.14,.05,.6),T("ior",1.1,2,.05,1.45),T("dispersion",0,.1,.005,.03),T("steps",16,96,1,48),T("maxDpr",1,2,.25,1.5),{kind:"toggle",key:"transparent",default:!1}];function wo(){return Object.fromEntries(Kt.map(e=>[e.key,e.default]))}function ko(e,t){let o=()=>new Error(`bad value for ${e.key}`);switch(e.kind){case"choice":if(typeof t!="string"||!e.options.includes(t))throw o();return t;case"colour":if(typeof t!="string"||!_o.test(t))throw o();return t.toLowerCase();case"range":if(typeof t!="number"||!Number.isFinite(t))throw o();return Math.min(e.max,Math.max(e.min,t));case"toggle":if(typeof t!="boolean")throw o();return t}}function Zt(e={}){if(e===null||typeof e!="object"||Array.isArray(e))throw new Error("settings must be an object");let t=wo(),o=new Map(Kt.map(r=>[r.key,r]));for(let[r,n]of Object.entries(e)){let a=o.get(r);if(!a)throw new Error(`unknown setting ${r}`);t[r]=ko(a,n)}return t}function Jt(e,t,o){let r=e.createShader(t);if(e.shaderSource(r,o),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw new Error(`shader: ${e.getShaderInfoLog(r)??"failed"}`);return r}function So(e,t,o){let r=e.createProgram();if(e.attachShader(r,Jt(e,e.VERTEX_SHADER,qt)),e.attachShader(r,Jt(e,e.FRAGMENT_SHADER,jt(t,o))),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link: ${e.getProgramInfoLog(r)??"failed"}`);let n=Object.fromEntries(Xt.map(a=>[a,e.getUniformLocation(r,a==="u_c"?"u_c[0]":a)]));return{prog:r,at:n}}var Mo=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function Qt(e,t){let o=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,o);for(let[r,n]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,r,n);return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([244,246,248,255])),o}function er(e,t,o,r){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,o),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r)}function tr(e){let t=new Map,o=Qt(e,0),r=Qt(e,1),n=!1,a=!1,i=(s,c)=>{let u=`${s}/${c}`;return t.has(u)||t.set(u,So(e,s,c)),t.get(u)};return{draw(s,c={},u=!1){let l=Zt(c),d=i(l.shape,l.material);e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.useProgram(d.prog);let f=(p,g)=>e.uniform1f(d.at[p],g);e.uniform2f(d.at.u_res,e.drawingBufferWidth,e.drawingBufferHeight),e.uniform3fv(d.at.u_c,[0,1,2,3,4].flatMap(p=>Mo(l[`colour${p}`]))),f("u_t",s),f("u_size",l.size),f("u_spin",l.spin),f("u_tilt",l.tilt),f("u_twist",l.twist),f("u_bend",l.bend),f("u_taper",l.taper),f("u_light",l.light),f("u_steps",l.steps),f("u_ior",l.ior),f("u_disp",l.dispersion),f("u_flat",l.transparent?1:0),f("u_debug",u?1:0),f("u_hasBack",n?1:0),f("u_hasMatcap",a?1:0),e.uniform1i(d.at.u_back,0),e.uniform1i(d.at.u_matcap,1),e.drawArrays(e.TRIANGLES,0,3)},setBackdrop(s){n=s!==null,s&&er(e,0,o,s)},setMatcap(s){a=s!==null,s&&er(e,1,r,s)},programs:()=>t.size,dispose(){for(let s of t.values())e.deleteProgram(s.prog);t.clear(),e.deleteTexture(o),e.deleteTexture(r)}}}function Ro(e,t,o,r,n=6e5){let a=Math.max(1,e*t),i=Math.sqrt(n/a);return Math.max(.5,Math.min(o,r,i))}function rr(e,t,o,r){let n=Ro(e,t,o,r),a=Math.max(1,Math.round(e*n))*Math.max(1,Math.round(t*n))<=6e5?Math.round:Math.floor;return{width:Math.max(1,a(e*n)),height:Math.max(1,a(t*n)),dpr:n}}var or=async(e,t,o)=>{let r=await H(e),n=W(e,r);try{let a=e.getBoundingClientRect(),i=rr(a.width,a.height,Math.min(devicePixelRatio||1,2),Math.min(t.maxDpr,2));n.width=i.width,n.height=i.height;let s=n.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0});if(!s)throw new Error("WebGL2 is not available");let c=tr(s);if(c.setBackdrop(r),c.draw(0,t),o.reducedMotion)return{dispose(){c.dispose(),N(n)}};let u=ce(e,d=>c.draw(d/1e3,t)),l=ue(n,()=>{u(),C(r,n)});return{dispose(){u(),l(),c.dispose(),N(n)}}}catch(a){throw N(n),C(r,n),a}};Be({"blur-lens-effects":Gt,"distort-effects":Ot,"distort-feedback":yt,"layer-stack":dt,"sdf-solid":or},{});})();
