(()=>{function yr(e=document){try{let t=e.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function je(e=window){let t=r=>e.matchMedia(r).matches,n=e.navigator;return{reducedMotion:t("(prefers-reduced-motion: reduce)"),coarsePointer:t("(pointer: coarse)"),saveData:n.connection?.saveData===!0||t("(prefers-reduced-data: reduce)"),webgl:yr(e.document),lowMemory:(n.deviceMemory??8)<=2,width:e.innerWidth,dpr:e.devicePixelRatio||1}}var U=!1,Q=new Map,Ve=2e9,Ye=!1,Ke=new Set,Ee=0,Ze=0;function Je(){if(Ye)return;Ye=!0;let e=window.requestAnimationFrame.bind(window),t=window.cancelAnimationFrame.bind(window);window.requestAnimationFrame=n=>U?(Q.set(Ve+=1,n),Ve):e(r=>n(r-Ee)),window.cancelAnimationFrame=n=>{Q.delete(n)||t(n)},window.__mfRaf=e,window.__mfHeld=()=>Q.size}function _r(e){U=e;let t=window.__mfRaf;if(e)Ze=performance.now();else{Ee+=performance.now()-Ze;let n=Q;Q=new Map,n.forEach(r=>t(o=>r(o-Ee)))}for(let n of document.getAnimations())if(n instanceof CSSAnimation)try{e?n.pause():n.play()}catch{}for(let n of document.querySelectorAll("video"))e&&!n.paused?(Ke.add(n),n.pause()):!e&&Ke.delete(n)&&n.play().catch(()=>{});document.documentElement.toggleAttribute("data-mf-paused",e)}var Er="[data-mf-pause]{position:fixed;inset-block-end:16px;inset-inline-end:16px;z-index:2147483000;min-block-size:44px;min-inline-size:44px;padding:0 16px;border-radius:22px;border:1px solid rgba(255,255,255,.7);background:rgba(0,0,0,.78);color:#fff;font:600 14px/1 system-ui,-apple-system,sans-serif;cursor:pointer}[data-mf-pause]:focus-visible{outline:3px solid #fff;outline-offset:3px}";function Qe(e,t){if(document.querySelector("[data-mf-pause]")?.remove(),!e)return null;let n=document.documentElement.lang==="ar"?"ar":"en",r=i=>t[i]?.[n]??(i==="play"?"Play":"Pause"),o=document.createElement("button");o.type="button",o.setAttribute("data-mf-pause",""),o.setAttribute("aria-pressed",String(U));let a=()=>{o.textContent=r(U?"play":"pause"),o.setAttribute("aria-pressed",String(U))};if(a(),o.addEventListener("click",()=>{_r(!U),a()}),!document.querySelector("style[data-mf-pause-css]")){let i=document.createElement("style");i.setAttribute("data-mf-pause-css",""),i.textContent=Er,document.head.append(i)}return document.body.append(o),o}var we=(e,t,n="")=>{e.setAttribute("data-mf-state",t),n&&e.setAttribute("data-mf-why",n.slice(0,120))};async function wr(e,t,n,r){let o=e.getAttribute("data-mf-block")??"",a=t[o];if(!a)return we(e,"fallback","no adapter");try{let i=JSON.parse(e.getAttribute("data-mf-props")||"{}");e.style.position||="relative",e.style.isolation="isolate";let s=await a(e,i,r,n[e.getAttribute("data-mf-at")??""]);return we(e,"mounted"),s}catch(i){console.warn(`[mf] ${o} kept its fallback: ${i?.message??i}`),we(e,"fallback",String(i?.message??i))}}var kr="[data-mf-block] :is(a[href],button,input,select,textarea,summary){position:relative;z-index:1}";function Sr(){if(document.querySelector("style[data-mf-stack]"))return;let e=document.createElement("style");e.setAttribute("data-mf-stack",""),e.textContent=kr,document.head.append(e)}function et(e,t,n={}){Je(),Sr();let r=matchMedia("(prefers-reduced-motion: reduce)"),o=window.__mf={reduced:r.matches,mounted:0,total:0,remounts:0,done:!1},a=[...document.querySelectorAll("[data-mf-block]")];o.total=a.length;let i=new Map,s=new Map(a.map(l=>[l,[...l.childNodes].map(u=>u.cloneNode(!0))])),c=l=>{let u={...je(),reducedMotion:l};return o.reduced=l,o.done=!1,Promise.all(a.map(async m=>{i.set(m,await wr(m,e,t,u))})).then(()=>{o.mounted=a.filter(m=>m.getAttribute("data-mf-state")==="mounted").length,o.done=!0,Qe(!l&&a.some(m=>m.querySelector("canvas")),n)})};r.addEventListener?.("change",l=>{for(let u of a){try{i.get(u)?.dispose?.()}catch{}u.replaceChildren(...s.get(u).map(m=>m.cloneNode(!0)))}o.remounts+=1,c(l.matches)}),c(r.matches)}var $=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","add"];var ke=e=>$.indexOf(e);var tt=`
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
`;var Mr=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;function _(e){if(e==="transparent")return[0,0,0,0];let t=Mr.exec(e);if(!t)return null;let n=t[1];n.length<=4&&(n=[...n].map(o=>o+o).join(""));let r=o=>parseInt(n.slice(o,o+2),16)/255;return[r(0),r(2),r(4),n.length===8?r(6):1]}var Se=new Map,Tr=/^[a-z][a-z0-9-]*$/,Rr=/^[a-z][A-Za-z0-9]*$/;function B(e){if(!Tr.test(e.id))throw new Error(`effect id "${e.id}" is not kebab`);if(Se.has(e.id))throw new Error(`effect "${e.id}" exists`);if(!/vec4\s+fx\s*\(\s*vec4\s+\w+\s*,\s*vec2\s+\w+\s*\)/.test(e.glsl))throw new Error(`effect "${e.id}" has no vec4 fx(vec4, vec2)`);let t=e.passes??1;if(!Number.isInteger(t)||t<1||t>8)throw new Error(`effect "${e.id}" passes must be 1 to 8`);for(let n of e.params)if(!Rr.test(n.key))throw new Error(`effect "${e.id}" param "${n.key}" is not a name`);Se.set(e.id,e)}var A=e=>Se.get(e);var rt=e=>e.passes??1;function Lr(e,t,n){let r=`effect ${e}: ${t.key}`;if(t.kind==="float")return typeof n!="number"||!Number.isFinite(n)?`${r} must be a number`:n<t.min||n>t.max?`${r} ${n} is outside ${t.min} to ${t.max}`:n;if(t.kind==="colour"){let o=typeof n=="string"?_(n):null;return o?[o[0],o[1],o[2]]:`${r} must be a hex colour`}return typeof n=="object"&&n.length===2&&n.every(o=>Number.isFinite(o))?[n[0],n[1]]:`${r} must be two numbers`}function ee(e,t={}){let n=new Set(e.params.map(o=>o.key));for(let o of Object.keys(t))if(!n.has(o))return{ok:!1,reason:`effect ${e.id} has no param "${o}"`};let r={};for(let o of e.params){let a=Lr(e.id,o,t[o.key]??o.default);if(typeof a=="string")return{ok:!1,reason:a};r[o.key]=a}return{ok:!0,values:r}}function nt(e){return e.params.map(t=>`uniform ${t.kind==="float"?"float":t.kind==="colour"?"vec3":"vec2"} u_${t.key};`).join(`
`)}var ue=`#version 300 es
precision highp float;
`,te=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,Ar=`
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
`,ot=ue+Ar+`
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
}`;function at(e){return ue+`
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform int u_pass;
${nt(e)}
out vec4 o;
vec4 px(vec2 uv) { return texture(u_tex, uv); }
${e.glsl}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = fx(px(uv), uv);
}`}var it=ue+tt+`
uniform sampler2D u_base, u_top;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_opacity;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = comp(texture(u_base, uv), texture(u_top, uv), u_mode, u_opacity);
}`,st=ue+`
uniform sampler2D u_tex;
uniform vec2 u_res;
out vec4 o;
void main() { o = texture(u_tex, gl_FragCoord.xy / u_res); }`;function Pr(e,t,n){let r=e.createShader(t);if(!r)throw new Error("no shader object");if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let o=e.getShaderInfoLog(r)??"";throw e.deleteShader(r),new Error(`shader failed: ${o}`)}return r}function re(e,t,n){let r=e.createProgram();if(!r)throw new Error("no program object");let o=[];try{for(let[s,c]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]])o.push(Pr(e,s,c)),e.attachShader(r,o.at(-1));if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(r)??""}`)}catch(s){throw e.deleteProgram(r),s}finally{for(let s of o)e.deleteShader(s)}let a=new Map;return{p:r,loc:s=>(a.has(s)||a.set(s,e.getUniformLocation(r,s)),a.get(s))}}function Me(e){let t=e.createTexture();if(!t)throw new Error("no texture object");e.bindTexture(e.TEXTURE_2D,t);for(let[n,r]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,n,r);return t}function ct(e,t,n){let r=Me(e);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,n,0,e.RGBA,e.UNSIGNED_BYTE,null);let o=e.createFramebuffer();if(!o)throw new Error("no framebuffer object");if(e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw new Error("framebuffer incomplete");return{tex:r,fbo:o}}function z(e,t,n){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,n)}function ut(e,t,n,r){e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,n,r),e.drawArrays(e.TRIANGLES,0,3)}var Te=["cover","contain","fill","none"];function N(e,t,n={}){let r=n.scale??1,[o,a]=n.offset??[0,0],i=n.fit??"cover",s=t.w,c=t.h;if(i!=="fill"){let l=i==="cover"?Math.max(t.w/e.w,t.h/e.h):i==="contain"?Math.min(t.w/e.w,t.h/e.h):1;s=e.w*l,c=e.h*l}return{cx:t.w/2+o*t.w,cy:t.h/2+a*t.h,w:s*r,h:c*r,rot:(n.rotation??0)*Math.PI/180}}function le(e){return e?e.fit!==void 0&&!Te.includes(e.fit)?`fit "${e.fit}" is not one of ${Te.join(", ")}`:e.scale!==void 0&&!(e.scale>0&&e.scale<=20)?`scale ${e.scale} is outside 0 (not included) to 20`:e.offset!==void 0&&!(Array.isArray(e.offset)&&e.offset.length===2&&e.offset.every(t=>Number.isFinite(t)&&Math.abs(t)<=5))?"offset must be two numbers, each within 5 canvas sizes":e.rotation!==void 0&&!Number.isFinite(e.rotation)?"rotation must be a number of degrees":null:null}var O=(e,t,n,r)=>({key:e,kind:"float",default:t,min:n,max:r}),Fr=[{id:"grayscale",label:"Grayscale",params:[O("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  float l = dot(c.rgb, vec3(.2126, .7152, .0722));
  return vec4(mix(c.rgb, vec3(l), u_amount), c.a);
}`},{id:"invert",label:"Invert",params:[O("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, 1. - c.rgb, u_amount), c.a);
}`},{id:"tint",label:"Tint",params:[{key:"colour",kind:"colour",default:"#ff8800"},O("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, c.rgb * u_colour, u_amount), c.a);
}`},{id:"brightness-contrast",label:"Brightness and contrast",params:[O("brightness",0,-1,1),O("contrast",1,0,4)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec3 v = (c.rgb - .5) * u_contrast + .5 + u_brightness;
  return vec4(clamp(v, 0., 1.), c.a);
}`},{id:"pixelate",label:"Pixelate",params:[O("size",8,1,128)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 g = u_res / u_size;
  return px((floor(uv * g) + .5) / g);
}`},{id:"blur",label:"Blur (two passes)",passes:2,params:[O("radius",8,0,64)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * u_radius / u_res / 4.;
  vec4 s = vec4(c.rgb * c.a, c.a) * .227027;
  float w[4] = float[4](.1945946, .1216216, .054054, .016216);
  for (int i = 0; i < 4; i++) {
    vec4 a = px(uv + d * float(i + 1)), b = px(uv - d * float(i + 1));
    s += (vec4(a.rgb * a.a, a.a) + vec4(b.rgb * b.a, b.a)) * w[i];
  }
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}`}],lt=!1;function H(){if(!lt){lt=!0;for(let e of Fr)B(e)}}var T={layers:16,effectsPerLayer:8,passes:64,size:4096,textSize:1024,textChars:2e3},G=e=>({ok:!1,reason:e});function ft(e,t=""){if(e?.kind==="solid"&&!_(e.colour))return`${t}"${e.colour}" is not a hex colour`;if(e?.kind==="canvas"&&!(e.canvas&&e.canvas.width>0&&e.canvas.height>0))return`${t}the canvas has no size yet`;if(e?.kind!=="text")return null;let{size:n,weight:r}=e;return n!==void 0&&!(typeof n=="number"&&n>=1&&n<=T.textSize)?`${t}text size ${n} is outside 1 to ${T.textSize}`:r!==void 0&&!(typeof r=="number"&&r>=1&&r<=1e3)?`${t}text weight ${r} is outside 1 to 1000`:e.text.length>T.textChars?`${t}text of ${e.text.length} characters; at most ${T.textChars}`:null}function Cr(e){let t=`layer "${e.id}"`;if(e.blend!==void 0&&!$.includes(e.blend))return`${t}: blend "${e.blend}" is not one of ${$.join(", ")}`;if(e.opacity!==void 0&&!(e.opacity>=0&&e.opacity<=1))return`${t}: opacity ${e.opacity} is outside 0 to 1`;let n=ft(e.source)??ft(e.mask?.source,"mask ");if(n)return`${t}: ${n}`;let r=le(e.sizing)??le(e.mask?.sizing);return r?`${t}: ${r}`:Ir(e,t)}function Ir(e,t){let n=e.effects??[];if(n.length>T.effectsPerLayer)return`${t}: ${n.length} effects; at most ${T.effectsPerLayer}`;for(let r of n){let o=A(r.id);if(!o)return`${t}: no effect "${r.id}"`;let a=ee(o,r.params);if(!a.ok)return`${t}: ${a.reason}`}return null}function Re(e){H();let t=r=>!Number.isInteger(r)||r<1||r>T.size;if(t(e.width)||t(e.height))return G(`size ${e.width} x ${e.height}: each side is a whole number from 1 to ${T.size}`);if(e.layers.length===0)return G("the stack has no layers");if(e.layers.length>T.layers)return G(`${e.layers.length} layers; at most ${T.layers}`);let n=new Set;for(let r of e.layers){if(n.has(r.id))return G(`two layers are called "${r.id}"`);n.add(r.id);let o=Cr(r);if(o)return G(o)}return e.background&&!_(e.background)?G(`background "${e.background}" is not a hex colour`):ne(e).passes>T.passes?G(`${ne(e).passes} passes; at most ${T.passes}`):{ok:!0}}var fe=e=>e==="L0"?"L1":e==="L1"?"L0":e==="A0"?"A1":"A0";function ne(e){H();let t=[{op:"clear",write:"A0"}],n="A0";return e.layers.forEach((r,o)=>{if(r.visible===!1)return;let a="L0";t.push({op:"layer",layer:o,write:a}),(r.effects??[]).forEach((i,s)=>{let c=rt(A(i.id));for(let l=0;l<c;l++)t.push({op:"effect",layer:o,effect:s,pass:l,read:a,write:fe(a)}),a=fe(a)}),t.push({op:"composite",layer:o,top:a,read:n,write:fe(n)}),n=fe(n)}),t.push({op:"present",read:n}),{steps:t,passes:t.length-1,final:n}}var mt=4096;function Pe(e){let t=e.size??96,n=`${e.weight??700} ${t}px ${e.family??"sans-serif"}`,r=e.text.split(`
`),o=document.createElement("canvas"),a=o.getContext("2d");a.font=n;let i=Math.ceil(t*.25),s=Math.max(...r.map(m=>a.measureText(m).width)),c=Math.ceil(s)+i*2,l=Math.ceil(r.length*t*1.3)+i*2,u=Math.min(1,mt/c,mt/l);return o.width=Math.max(1,Math.ceil(c*u)),o.height=Math.max(1,Math.ceil(l*u)),a.scale(u,u),a.font=n,a.fillStyle=e.colour??"#ffffff",a.textAlign="center",a.textBaseline="middle",a.direction=e.dir??"ltr",r.forEach((m,d)=>a.fillText(m,c/2,i+(d+.5)*t*1.3)),o}function Le(e,t,n){e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n)}var Ae=e=>({w:e.naturalWidth||e.width,h:e.naturalHeight||e.height});function Fe(e,t,n){if(t.kind==="solid")return{tex:null,size:n,colour:_(t.colour),refresh:()=>{},free:()=>{}};let r=Me(e),o=()=>e.deleteTexture(r);if(t.kind==="video"){let i=t.video,s={tex:r,colour:null,free:o,size:{w:i.videoWidth||n.w,h:i.videoHeight||n.h},refresh:()=>{i.readyState<2||(s.size={w:i.videoWidth,h:i.videoHeight},Le(e,r,i))}};return s}if(t.kind==="canvas"){let i=t.canvas,s={tex:r,colour:null,free:o,size:Ae(i),refresh:(c=0)=>{t.paint?.(c),!(!i.width||!i.height)&&(s.size=Ae(i),Le(e,r,i))}};return s.refresh(0),s}let a=t.kind==="text"?Pe(t):t.image;return Le(e,r,a),{tex:r,size:Ae(a),colour:null,refresh:()=>{},free:o}}var dt=(e,t,n)=>N(e.size,t,n);function pt(e,t,n,r,o,a){e.uniform4f(t.loc(`u_${n}rect`),o.cx,o.cy,o.w,o.h),e.uniform2f(t.loc(`u_${n}rot`),Math.cos(o.rot),Math.sin(o.rot));let i=r.colour??[0,0,0,0];e.uniform4f(t.loc(`u_${n===""?"":"m"}colour`),...i),e.uniform1i(t.loc(`u_${n===""?"":"m"}solid`),r.colour?1:0),e.uniform1i(t.loc(n===""?"u_src":"u_mask"),a),z(e,a,r.tex)}function $r(e,t,n,r){let o=t.loc(`u_${n}`);typeof r=="number"?e.uniform1f(o,r):r.length===2?e.uniform2f(o,r[0],r[1]):e.uniform3f(o,r[0],r[1],r[2])}var Ce=class{constructor(t,n){this.gl=t;this.spec=n;this.cv={w:n.width,h:n.height},this.plan=ne(n),this.bg=_(n.background??"#000000");try{for(let r of["L0","L1","A0","A1"])this.bufs[r]=ct(t,this.cv.w,this.cv.h);this.layerP=re(t,te,ot),this.compP=re(t,te,it),this.presentP=re(t,te,st),n.layers.forEach(r=>{if(this.slots.push({src:Fe(t,r.source,this.cv),mask:r.mask?Fe(t,r.mask.source,this.cv):null}),r.visible!==!1)for(let o of r.effects??[])this.effectProg(o.id)})}catch(r){throw this.dispose(),r}}gl;spec;cv;plan;bufs={};layerP;compP;presentP;fxP=new Map;slots=[];bg;gone=!1;draw(t){if(this.gone)return 0;for(let n of this.plan.steps)this.run(n,t);return this.plan.passes}dispose(){if(this.gone)return;this.gone=!0;let t=this.gl;for(let n of Object.values(this.bufs))t.deleteTexture(n.tex),t.deleteFramebuffer(n.fbo);for(let n of[this.layerP,this.compP,this.presentP,...this.fxP.values()])n&&t.deleteProgram(n.p);for(let n of this.slots)n.src.free(),n.mask?.free();this.fxP.clear(),this.slots=[]}res(t){this.gl.uniform2f(t.loc("u_res"),this.cv.w,this.cv.h)}out(t){ut(this.gl,t?this.bufs[t].fbo:null,this.cv.w,this.cv.h)}run(t,n){let r=this.gl;t.op==="clear"?(r.bindFramebuffer(r.FRAMEBUFFER,this.bufs[t.write].fbo),r.clearColor(...this.bg),r.clear(r.COLOR_BUFFER_BIT)):t.op==="layer"?this.layerPass(t,n):t.op==="effect"?this.effectPass(t,n):t.op==="composite"?this.compositePass(t):this.present(t)}layerPass(t,n){let r=this.gl,o=this.layerP,a=this.spec.layers[t.layer],i=this.slots[t.layer];i.src.refresh(n),i.mask?.refresh(n),r.useProgram(o.p),this.res(o),pt(r,o,"",i.src,dt(i.src,this.cv,a.sizing),0),r.uniform1i(o.loc("u_hasMask"),a.mask?1:0),a.mask&&i.mask?(pt(r,o,"m",i.mask,dt(i.mask,this.cv,a.mask.sizing),1),r.uniform1i(o.loc("u_luma"),a.mask.mode==="luma"?1:0),r.uniform1i(o.loc("u_invert"),a.mask.invert?1:0)):z(r,1,null),this.out(t.write)}effectProg(t){return this.fxP.has(t)||this.fxP.set(t,re(this.gl,te,at(A(t)))),this.fxP.get(t)}effectPass(t,n){let r=this.gl,o=this.spec.layers[t.layer].effects[t.effect],a=ee(A(o.id),o.params);if(!a.ok)throw new Error(a.reason);let i=this.effectProg(o.id);r.useProgram(i.p),this.res(i),r.uniform1f(i.loc("u_time"),n),r.uniform1i(i.loc("u_pass"),t.pass);for(let[s,c]of Object.entries(a.values))$r(r,i,s,c);r.uniform1i(i.loc("u_tex"),0),z(r,0,this.bufs[t.read].tex),this.out(t.write)}compositePass(t){let n=this.gl,r=this.compP,o=this.spec.layers[t.layer];n.useProgram(r.p),this.res(r),n.uniform1i(r.loc("u_mode"),ke(o.blend??"normal")),n.uniform1f(r.loc("u_opacity"),o.opacity??1),n.uniform1i(r.loc("u_base"),0),n.uniform1i(r.loc("u_top"),1),z(n,0,this.bufs[t.read].tex),z(n,1,this.bufs[t.top].tex),this.out(t.write)}present(t){let n=this.gl,r=this.presentP;n.useProgram(r.p),this.res(r),n.uniform1i(r.loc("u_tex"),0),z(n,0,this.bufs[t.read].tex),this.out(null)}};function Ie(e,t){return new Ce(e,t)}var Dr={normal:"source-over",multiply:"multiply",screen:"screen",overlay:"overlay",darken:"darken",lighten:"lighten","color-dodge":"color-dodge","color-burn":"color-burn","hard-light":"hard-light","soft-light":"soft-light",difference:"difference",exclusion:"exclusion",add:"lighter"};function Br(e){let t=document.createElement("canvas");return t.width=e.w,t.height=e.h,t}function ht(e,t,n){let r=Br(n),o=r.getContext("2d");if(e.kind==="solid"){let l=_(e.colour)??[0,0,0,0],u=N(n,n,t);return o.save(),o.translate(u.cx,u.cy),o.rotate(u.rot),o.fillStyle=`rgba(${l[0]*255},${l[1]*255},${l[2]*255},${l[3]})`,o.fillRect(-u.w/2,-u.h/2,u.w,u.h),o.restore(),r}let a=e.kind==="text"?Pe(e):e.kind==="video"?e.video:e.kind==="canvas"?(e.paint?.(0),e.canvas):e.image,i=a.videoWidth||a.width,s=a.videoHeight||a.height,c=N({w:i,h:s},n,t);return o.save(),o.translate(c.cx,c.cy),o.rotate(c.rot),o.drawImage(a,-c.w/2,-c.h/2,c.w,c.h),o.restore(),r}function zr(e,t,n){let r=t.mask,o=ht(r.source,r.sizing,n),a=o.getContext("2d"),i=a.getImageData(0,0,n.w,n.h),s=i.data;for(let l=0;l<s.length;l+=4){let u=s[l]*.2126+s[l+1]*.7152+s[l+2]*.0722,m=r.mode==="luma"?u/255*s[l+3]:s[l+3];s[l+3]=r.invert?255-m:m}a.putImageData(i,0,0);let c=e.getContext("2d");c.globalCompositeOperation="destination-in",c.drawImage(o,0,0)}function bt(e,t){let n={w:t.width,h:t.height};e.width=n.w,e.height=n.h;let r=e.getContext("2d");r.clearRect(0,0,n.w,n.h);let o=t.background??"#000000";o!=="transparent"&&(r.fillStyle=o,r.fillRect(0,0,n.w,n.h));for(let a of t.layers){if(a.visible===!1)continue;let i=ht(a.source,a.sizing,n);a.mask&&zr(i,a,n),r.globalAlpha=a.opacity??1,r.globalCompositeOperation=Dr[a.blend??"normal"],r.drawImage(i,0,0)}r.globalAlpha=1,r.globalCompositeOperation="source-over"}var Or="; effects are not drawn in a still",Gr="WebGL2 is not available",$e=e=>{e?.getExtension("WEBGL_lose_context")?.loseContext()};function Ur(e,t){let n=null;try{return n=e.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1}),n?{r:Ie(n,t),gl:n}:{why:Gr}}catch(r){return $e(n),{why:`WebGL2 failed: ${r.message}`}}}function Nr(e){if(e.getContext("2d")!==null)return e;let t=document.createElement("canvas");for(let n of Array.from(e.attributes))t.setAttribute(n.name,n.value);return e.replaceWith(t),$e(e.getContext("webgl2")??e.getContext("webgl")),t}function Hr(e,t,n){let r=Nr(e.canvas),o=t.layers.some(a=>a.effects?.length);return e.mode="still",e.canvas=r,e.reason=n+(o?Or:""),e.draw=()=>bt(r,t),e.draw(0),e}function oe(e,t,n={}){let r=Re(t),o=0,a=0,i={mode:"refused",reason:null,canvas:e,draw:()=>{},passes:()=>o,play(){let c=l=>{i.draw(l/1e3),a=requestAnimationFrame(c)};i.stop(),a=requestAnimationFrame(c)},stop(){a&&cancelAnimationFrame(a),a=0},dispose(){i.stop(),i.draw=()=>{}}};if(!r.ok)return{...i,reason:r.reason};e.width=t.width,e.height=t.height;let s=n.forceStill?{why:"WebGL2 was switched off"}:Ur(e,t);return"why"in s?Hr(i,t,s.why):(i.mode="webgl",i.draw=c=>{o=s.r.draw(c)},i.dispose=()=>{i.stop(),i.draw=()=>{},s.r.dispose(),$e(s.gl)},i)}var W=(e,t,n={})=>({type:"string",default:e,description:t,...n}),De=(e,t,n,r)=>({type:"number",default:e,minimum:t,maximum:n,description:r});var Be=(e,t,n)=>({type:"string",default:e,enum:t,description:n}),gt=e=>({type:"object",properties:e,additionalProperties:!1}),Wr="^#[0-9a-fA-F]{6}$",qr="@payroll/marketing-layer-stack",Xr=[{id:"layer-stack",package:qr,family:"layers",kind:"mount",mount:"mountStack",what:"Layers of picture, video, 3D scene, text or colour laid over one canvas with blend modes, masks and effect passes.",props:gt({width:De(1280,64,4096,"Canvas width in pixels"),height:De(720,64,4096,"Canvas height in pixels"),layers:{type:"array",minItems:1,maxItems:16,description:"Bottom to top; effects come from fx blocks",default:[{id:"base",kind:"solid",colour:"#10151c",blend:"normal",opacity:1}],items:gt({id:W("layer","Unique layer name"),kind:Be("solid",["image","video","text","solid","scene"],"What the layer holds"),colour:W("#10151c","Fill for a solid",{pattern:Wr}),scene:Be("sdf-solid",["sdf-solid","env-scene"],"For a scene layer: the 3D scene drawn in the same mount"),family:W("sky","Scene layer, env-scene: which world"),shape:W("gem","Scene layer, sdf-solid: which shape"),material:W("glass","Scene layer, sdf-solid: which material"),effect:W("","An effect id applied to this layer, such as gaussian-blur or bloom; empty for none"),blend:Be("normal",$,"Blend mode"),opacity:De(1,0,1,"Layer opacity")})}}),budget:{gzipBytes:9e3,frameMs:8},reducedMotion:"One composed still; animated effects hold a frame.",rtl:{supported:!0,how:"Text layers shape Arabic by the font."},fallback:"A flat <img> of the composed still under the canvas.",needs:["picture"]}];var g=(e,t,n,r)=>({key:e,kind:"float",default:t,min:n,max:r}),ae=(e,t,n)=>({key:e,kind:"vec2",default:[t,n]}),L=`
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
`;var me=16,q=[0,1,2,2,3],ze=96,de=12,jr={cost:{passes:2,taps:2*(2*me+1)},effect:{id:"gaussian-blur",label:"Gaussian blur",passes:2,params:[g("radius",12,0,48)],glsl:L+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (u_radius / ${me}.) / u_res;
  float k = 3. / ${me}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${me}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + d * float(i)) + pm(uv - d * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}`}},Vr={cost:{passes:q.length,taps:4*q.length},effect:{id:"fast-blur",label:"Fast blur",passes:q.length,params:[g("radius",12,0,64)],glsl:L+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float k[${q.length}] = float[${q.length}](${q.map(e=>`${e}.`).join(", ")});
  vec2 d = vec2((k[u_pass] + .5) * u_radius / 15.7) / u_res;
  return unpm((pm(uv + d) + pm(uv - d)
    + pm(uv + vec2(d.x, -d.y)) + pm(uv + vec2(-d.x, d.y))) * .25);
}`}},Yr={cost:{passes:1,taps:ze},effect:{id:"bokeh-blur",label:"Bokeh blur",params:[g("radius",14,0,48),g("highlights",3,0,8)],glsl:L+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float j = ign(uv * u_res) * 6.2831853;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 0; i < ${ze}; i++) {
    float a = float(i) * 2.399963 + j;
    float r = u_radius * sqrt((float(i) + .5) / ${ze}.);
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float w = 1. + u_highlights * pow(luma(t.rgb), 4.);
    s += vec4(t.rgb * t.a, t.a) * w;
    ws += w;
  }
  return unpm(s / ws);
}`}},Kr={cost:{passes:2,taps:2*(2*de+1)},effect:{id:"progressive-blur",label:"Progressive blur",passes:2,params:[g("radius",24,0,48),g("position",.5,0,1),g("band",.12,0,.5),g("falloff",.3,.02,1),g("angle",0,-90,90)],glsl:L+`
vec4 fx(vec4 c, vec2 uv) {
  float a = radians(u_angle);
  vec2 q = (uv - .5) * u_res / u_res.y;
  float d = abs(dot(q, vec2(-sin(a), cos(a))) + (u_position - .5));
  float amt = u_radius * smoothstep(0., 1.,
    max(d - u_band, 0.) / u_falloff);
  if (amt < .01) return c;
  vec2 st = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (amt / ${de}.) / u_res;
  float k = 3. / ${de}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${de}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + st * float(i)) + pm(uv - st * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}`}},vt=[jr,Vr,Yr,Kr];var X=64,Zr={cost:{passes:1,taps:X},effect:{id:"radial-blur",label:"Radial (spin) blur",params:[g("angle",14,0,90),ae("centre",.5,.5)],glsl:L+`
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
}`}},Jr={cost:{passes:1,taps:X},effect:{id:"zoom-blur",label:"Zoom blur",params:[g("strength",.25,0,1),ae("centre",.5,.5)],glsl:L+`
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
}`}},xt=[Zr,Jr];var ie=96,yt=3,_t=L+`
vec4 gather(vec2 uv, float radius, float thr) {
  float j = ign(uv * u_res) * 6.2831853;
  vec4 g = vec4(0.);
  for (int i = 0; i < ${ie}; i++) {
    float u = (float(i) + .5) / ${ie}.;
    float r = radius * sqrt(-log(1. - u * (1. - exp(-${yt}.))) / ${yt}.);
    float a = float(i) * 2.399963 + j;
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float k = clamp((luma(t.rgb) - thr) / max(1. - thr, .05), 0., 1.);
    g += vec4(t.rgb * t.a, t.a) * k;
  }
  return g / ${ie}.;
}
vec4 screenOn(vec4 c, vec4 g) {
  vec4 p = vec4(c.rgb * c.a, c.a);
  return unpm(1. - (1. - p) * (1. - clamp(g, 0., 1.)));
}
`,Qr=[g("threshold",.7,0,1),g("intensity",2,0,10)],en={cost:{passes:1,taps:ie+1},effect:{id:"bloom",label:"Bloom",params:[g("radius",24,1,128),...Qr],glsl:_t+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  return screenOn(c, gather(uv, u_radius, u_threshold) * u_intensity);
}`}},tn={cost:{passes:1,taps:ie+1},effect:{id:"halation",label:"Halation",params:[g("radius",40,1,128),{key:"tint",kind:"colour",default:"#ff4a1a"},g("threshold",.72,0,1),g("intensity",2.5,0,10)],glsl:_t+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  vec4 g = gather(uv, u_radius, u_threshold);
  float e = luma(g.rgb) * u_intensity;
  return screenOn(c, vec4(u_tint * e, g.a * u_intensity));
}`}},Et=[en,tn];var Oe=9,wt={cost:{passes:1,taps:Oe},effect:{id:"chromatic-aberration",label:"Chromatic aberration",params:[g("amount",8,0,64),g("radial",1,0,1),g("angle",0,-180,180),ae("centre",.5,.5)],glsl:L+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_amount < .01) return c;
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  vec2 fixd = vec2(cos(radians(u_angle)), sin(radians(u_angle)));
  vec2 off = mix(fixd, q / (.5 * length(u_res)), u_radial) * u_amount;
  vec3 s = vec3(0.), w = vec3(0.), al = vec3(0.);
  for (int i = 0; i < ${Oe}; i++) {
    float t = float(i) / ${Oe-1}. * 2. - 1.;
    vec4 p = pm(uv + off * t / u_res);
    vec3 k = vec3(smoothstep(-.4, .9, t), exp(-3. * t * t),
      (1.-smoothstep(-.9,.4, t)));
    s += p.rgb * k; al += p.a * k; w += k;
  }
  s /= w; al /= w;
  float a = max(al.r, max(al.g, al.b));
  return a > .0001 ? vec4(clamp(s / a, 0., 1.), a) : vec4(0.);
}`}};var kt=[...vt,...xt,...Et,wt],rn=kt.map(e=>e.effect.id);function pe(){H();for(let e of kt)A(e.effect.id)||B(e.effect);return rn}var j="float a = u_res.x / u_res.y;",Ge=e=>`vec2 d = vec2((uv.x - ${e}.x) * a, uv.y - ${e}.y);`,St=e=>`px(vec2(d.x / a + ${e}.x, d.y + ${e}.y))`,nn=e=>`vec2(d.x / a + ${e}.x, d.y + ${e}.y)`,Mt=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ge("u_centre")}
  float t = clamp(1. - length(d) / u_radius, 0., 1.);
  float g = u_strength * t * t, s = sin(g), k = cos(g);
  d = vec2(d.x * k - d.y * s, d.x * s + d.y * k);
  return ${St("u_centre")};
}`,Tt=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ge("u_centre")}
  vec2 m;
  if (u_unwrap >= .5) {
    float th = (uv.x - .5) * 6.283185307179586, r = uv.y * .5;
    d = vec2(r * sin(th), r * cos(th));
    m = ${nn("u_centre")};
  } else {
    m = vec2(atan(d.x, d.y) / 6.283185307179586 + .5, length(d) / .5);
  }
  return px(uv + (m - uv) * u_amount);
}`,Rt=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  ${Ge("u_centre")}
  float g = radians(u_angle);
  vec2 ax = vec2(cos(g), sin(g)), pe = vec2(-ax.y, ax.x);
  float across = dot(d, pe);
  float w = exp(-pow(across / u_width, 2.));
  float l = dot(d, ax) / (1. + u_amount * w);
  d = ax * l + pe * across;
  return ${St("u_centre")};
}`,Lt=`vec4 fx(vec4 c, vec2 uv) {
  ${j}
  float x = uv.x * a, y = uv.y, k = u_scale * 6.283185307179586;
  float t = u_time * u_speed;
  float ox = sin(y * k + t) + .5 * sin(y * k * 2.1 - t * 1.7 + 1.3);
  float oy = cos(x * k * 1.13 + t * 1.3)
    + .5 * cos(x * k * 2.3 + t * .9 + 2.1);
  return px(vec2(uv.x + ox * u_amount / a, uv.y + oy * u_amount));
}`,At=`vec4 fx(vec4 c, vec2 uv) {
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
}`,Pt=`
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
}`;var x=(e,t,n,r)=>({key:e,kind:"float",default:t,min:n,max:r}),he={key:"centre",kind:"vec2",default:[.5,.5]},Ft=[{id:"distort-liquify",label:"Liquify",glsl:Lt,params:[x("amount",.03,0,.2),x("scale",3,.5,12),x("speed",.6,-4,4)]},{id:"distort-swirl",label:"Swirl",glsl:Mt,params:[he,x("radius",.5,.05,1.5),x("strength",4,-12,12)]},{id:"distort-polar",label:"Polar",glsl:Tt,params:[he,x("amount",1,0,1),x("unwrap",0,0,1)]},{id:"distort-stretch",label:"Stretch",glsl:Rt,params:[he,x("angle",0,-180,180),x("amount",2.5,-.9,8),x("width",.12,.02,1)]},{id:"distort-flow",label:"Flow field",glsl:At,params:[x("amount",.05,0,.3),x("scale",2,.5,8),x("speed",.5,-4,4),x("smear",.6,0,1)]},{id:"distort-shatter",label:"Shatter",glsl:Pt,params:[he,x("cells",9,2,40),x("amount",.5,0,1),x("spin",.5,0,1),x("shade",.35,0,1)]}];function be(){for(let e of Ft)A(e.id)||B(e);return Ft.map(e=>e.id)}var on=new Set(["input","img","br","hr","source","meta","link","wbr"]),an={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"\u2019",lsquo:"\u2018",rdquo:"\u201D",ldquo:"\u201C",sbquo:"\u201A",bdquo:"\u201E",mdash:"\u2014",ndash:"\u2013",hellip:"\u2026",middot:"\xB7",bull:"\u2022",copy:"\xA9",reg:"\xAE",trade:"\u2122",laquo:"\xAB",raquo:"\xBB",times:"\xD7",deg:"\xB0",euro:"\u20AC"},Ct=e=>e.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(t,n)=>{if(n[0]==="#"){let r=n[1].toLowerCase()==="x"?parseInt(n.slice(2),16):parseInt(n.slice(1),10);return Number.isInteger(r)&&r>0&&r<=1114111&&!(r>=55296&&r<=57343)?String.fromCodePoint(r):t}return an[n.toLowerCase()]??t});function sn(e){let t={},n=/([^\s=/>"']+)(?:\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+))?/g;for(let r=n.exec(e);r;r=n.exec(e))t[r[1].toLowerCase()]=Ct(r[3]??r[4]??r[2]??"");return t}function It(e){let t={tag:"#",attrs:{},kids:[]},n=[t],r=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+|</g;for(let o=r.exec(e);o;o=r.exec(e)){let a=n[n.length-1];if(o[2]===void 0)o[0].startsWith("<!--")||a.kids.push(Ct(o[0]));else if(o[1]){let i=n.map(s=>s.tag).lastIndexOf(o[2].toLowerCase());i>0&&(n.length=i)}else{let i={tag:o[2].toLowerCase(),attrs:sn(o[3]),kids:[]};a.kids.push(i),!on.has(i.tag)&&!/\/\s*$/.test(o[3])&&n.push(i)}}return t.kids}var cn=new Set(["script","style","input","select","option","button","textarea"]);function b(e,t=cn){let n=[];for(let r of e)typeof r=="string"?n.push(r):t.has(r.tag)||n.push(" ",b(r.kids,t)," ");return n.join("").replace(/\s+/g," ").trim()}function y(e,...t){let n=[];for(let r of e)typeof r!="string"&&(t.includes(r.tag)&&n.push(r),n.push(...y(r.kids,...t)));return n}var E=e=>({ok:!0,props:e}),R=e=>({ok:!1,why:e});var Ue=e=>e.replace(/\s+/g," ").trim(),un=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,$t={orb:'orbs used to mean "smart"',thinking:'"thinking" dots where nothing is being made',"loader-dots":'"thinking" dots where nothing is being made',"assistant-pill":'a pill that stands for "smart" and does nothing'};function ln(e,t,n){let r=n.id??"loader-bar";if($t[r])return R(`${e}: "${r}" is refused by the UI bans (ui-bans-2, part C): ${$t[r]}`);let o=y(t,"p","h2","h3","h4","strong","span","small","figcaption","caption").map(s=>b(s.kids)).filter(Boolean),a=String(n.label??"")||o[0]||b(t.filter(s=>typeof s=="string"));if(!a)return R(`${e}: the piece needs the client's own words (the label prop, or a first line in the fallback)`);if(r==="glow-card")return o.length<2?R(`${e}: glow-card needs two lines in its fallback (a title and a note), both the client's own`):E({label:o[0],note:o[1]});if(r!=="chart-bars")return E({label:a});let i=y(t,"li").map(s=>({name:b(s.kids),v:un(s.attrs["data-value"])}));return i.length<2||i.some(s=>!s.name||s.v===void 0)?R(`${e}: chart-bars needs two or more <li data-value="0-100">name</li> bars of the client's own figures`):E({label:a,names:i.map(s=>s.name),values:i.map(s=>s.v)})}function fn(e,t,n){let r=Ue(String(n.text??""));if(!r)return R(`${e}: "text" must be the client's own headline (the sample "Dubai" is never used)`);let o=Ue(b(t));return o===r?E({text:r}):R(`${e}: the fallback must read the same headline as "text" ("${r}"); it reads "${o}"`)}function mn(e,t,n){let r=n.layers??[],o=u=>r.filter(m=>m.kind===u).length,a=r.find(u=>u.kind==="scene"&&!["sdf-solid","env-scene"].includes(u.scene??"sdf-solid"));if(a)return R(`${e}: scene layer "${a.id}" must name sdf-solid or env-scene`);let i=y(t,"video").map(u=>u.attrs.src??y(u.kids,"source")[0]?.attrs.src??"");if(i.length<o("video")||i.some(u=>!u))return R(`${e}: ${o("video")} video layer(s) need that many <video src="..."> of the order's own clips in the fallback`);let s=y(t,"img").map(u=>u.attrs.src??""),c=y(t,"p","h2","h3","h4","figcaption").map(u=>b(u.kids)).filter(Boolean);if(s.length<o("image")||s.some(u=>!u))return R(`${e}: ${o("image")} image layer(s) need that many <img src="..."> of the order's own pictures in the fallback`);if(c.length<o("text"))return R(`${e}: ${o("text")} text layer(s) need that many lines of the client's own words in the fallback`);let l=y(t,"img").map(u=>Ue(u.attrs.alt??""));return E({images:s.slice(0,o("image")),words:c.slice(0,o("text")),alts:l.filter(Boolean),videos:i.slice(0,o("video")),files:[...s.slice(0,o("image")),...i.slice(0,o("video"))]})}var Ne={"ui-motion-piece":ln,"text-preset":fn,"layer-stack":mn};var He=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,C=(e,...t)=>y(e,...t)[0],I=(e,t)=>R(`${e} needs ${t} in its fallback markup`),zt=(e,t)=>{let n=b(t);return n||I(e,"the client's own label text")},Ot=e=>typeof e!="string";function Dt(e,t){let n=zt(e,t);if(Ot(n))return n;let r=y(t,"input").some(o=>"checked"in o.attrs);return E({label:n,defaultChecked:r})}function Bt(e,t,n){let r=zt(e,t);if(Ot(r))return r;let o=y(t,"input").find(s=>s.attrs.type===n);if(!o)return I(e,`an <input type="${n}">`);let a={};for(let s of["min","max","step"]){let c=He(o.attrs[s]);c!==void 0&&(a[s]=c)}let i=He(o.attrs.value);return E({label:r,tune:a,...i===void 0?{}:{defaultValue:i}})}function dn(e,t){let n=C(t,"input"),r=C(t,"label"),o=r?b(r.kids):b(t);if(!o)return I(e,"a <label> with the client's own words");let a=C(t,"small","p"),i=["tel","email"].includes(n?.attrs.type??"")?n.attrs.type:"text";return E({label:o,type:i,ltr:i!=="text",...a?{hint:b(a.kids)}:{},...n?.attrs.value?{defaultValue:n.attrs.value}:{}})}function pn(e,t){let n=y(t,"option").map(a=>({label:b(a.kids),value:a.attrs.value??b(a.kids),on:"selected"in a.attrs})),r=C(t,"label","legend");if(n.length<2||!r||!b(r.kids))return I(e,"a <label> and a <select> of at least two <option>s");let o=n.find(a=>a.on);return E({label:b(r.kids),options:n.map(({label:a,value:i})=>({label:a,value:i})),...o?{defaultValue:o.value}:{}})}function hn(e,t){let n=C(t,"button","a","abbr"),r=C(t,"span","small","p")?.kids??[],o=b(r)||n?.attrs.title||"",a=n?b(n.kids,new Set(["script","style"])):"";return!a||!o?I(e,"a <button> (the trigger) and a <span> (the tip)"):E({trigger:a,tip:o})}function bn(e,t){let n=y(t,"a","li","button").map(a=>({e:a,v:He(b(a.kids))})).filter(a=>a.v!==void 0);if(!n.length)return I(e,"page numbers as links (1 2 3 ...)");let r=Math.max(...n.map(a=>a.v)),o=n.find(a=>"aria-current"in a.e.attrs);return E({total:r,...o?{defaultPage:o.v}:{}})}function gn(e,t){let n=y(t,"li").map(r=>({label:b(r.kids),href:C(r.kids,"a")?.attrs.href})).filter(r=>r.label).map(r=>r.href?r:{label:r.label});return n.length<2?I(e,"two or more <li> steps of the path"):E({items:n})}function vn(e,t){let n=y(t,"details").map(r=>({title:b(C(r.kids,"summary")?.kids??[]),body:b(r.kids.filter(o=>typeof o=="string"||o.tag!=="summary"))})).filter(r=>r.title&&r.body);return n.length?E({items:n}):I(e,"<details><summary>question</summary>answer</details>")}function xn(e,t){let[n,r]=y(t,"button").map(i=>b(i.kids)),o=C(t,"h2","h3","h4"),a=b(t.filter(i=>typeof i=="string"||!["button","h2","h3","h4"].includes(i.tag)));return!n||!o||!a?I(e,"a <button> to open, a heading and the text"):E({open:n,title:b(o.kids),body:a,...r?{confirm:r}:{}})}var Gt={"ui-micro-switch":Dt,"ui-micro-checkbox":Dt,"ui-micro-range":(e,t)=>Bt(e,t,"range"),"ui-micro-stepper":(e,t)=>Bt(e,t,"number"),"ui-micro-input":dn,"ui-micro-selector":pn,"ui-micro-tooltip":hn,"ui-micro-pagination":bn,"ui-micro-breadcrumb":gn,"ui-micro-accordion":vn,"ui-micro-modal":xn};function Ut(e,t,n={}){let r=Gt[e]??Ne[e];return r?r(e,It(t),n):E({})}var Qa=[...Object.keys(Gt),...Object.keys(Ne)];function Nt(e){return new Promise((t,n)=>{let r=document.createElement("video");r.muted=!0,r.loop=!0,r.playsInline=!0,r.preload="auto";let o=setTimeout(()=>n(new Error(`the clip ${e} did not load`)),4e3);r.onloadeddata=()=>{clearTimeout(o),t(r)},r.onerror=()=>{clearTimeout(o),n(new Error(`the clip ${e} did not load`))},r.src=e})}async function Ht(e,t,n,r){let o=globalThis.__mfScenes;if(!o)throw new Error("this page carries no scene layers");return o(e,t,n,r)}function Wt(e,t,n){let r=document.createElement("div");r.hidden=!0,r.setAttribute("data-mf-fallback",""),r.append(...e.childNodes);let o=document.createElement("div");o.setAttribute("dir",/^ar(-|$)/i.test(t)?"rtl":"ltr"),o.setAttribute("lang",t),e.append(r,o);try{if(n(o),!o.firstElementChild)throw new Error("nothing was drawn")}catch(a){throw e.replaceChildren(...r.childNodes),a}return o}function V(e,t){let n=0,r=!0,o=!0,a=c=>{n=0,!(!r||!o||document.hidden)&&(t(c),r&&(n=requestAnimationFrame(a)))},i=()=>{r&&!n&&o&&!document.hidden&&(n=requestAnimationFrame(a))},s=typeof IntersectionObserver>"u"?null:new IntersectionObserver(c=>{o=c.some(l=>l.isIntersecting),i()});return s?.observe(e),document.addEventListener("visibilitychange",i),i(),()=>{r=!1,cancelAnimationFrame(n),n=0,s?.disconnect(),document.removeEventListener("visibilitychange",i)}}function ge(e,t){let n=!1,r=o=>{o.preventDefault(),n||(n=!0,t())};return e.addEventListener("webglcontextlost",r),()=>e.removeEventListener("webglcontextlost",r)}function Y(e){for(let t of["webgl2","webgl"]){let n=e.getContext(t);if(n){n.getExtension("WEBGL_lose_context")?.loseContext();return}}}function se(e,t,n=2){let r=e.getBoundingClientRect(),o=Math.min(n,Math.min(devicePixelRatio||1,2)),a=Math.max(1,r.width*o),i=Math.max(1,r.height*o),s=Math.min(1,t/Math.max(a,i));return{width:Math.max(1,Math.round(a*s)),height:Math.max(1,Math.round(i*s))}}var yn=/[\u0600-\u06ff]/,_n=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>n(new Error(`the picture ${e} did not load`)),r.src=e}),qt=async(e,t,n)=>{let r=Ut("layer-stack",e.innerHTML,t);if(!r.ok)throw new Error(r.why);pe(),be();let o=await Promise.all(r.props.images.map(_n)),a=await Promise.all(r.props.videos.map(Nt)),i=await Promise.all(t.layers.filter(p=>p.kind==="scene").map(p=>Ht(p,t.width,t.height,n.reducedMotion))),s=0,c=0,l=0,u=0,m=r.props.words,d=p=>{if(p.kind==="image")return{kind:"image",image:o[s++]};if(p.kind==="text"){let S=m[c++];return{kind:"text",text:S,colour:p.colour,dir:yn.test(S)?"rtl":"ltr"}}return p.kind==="video"?{kind:"video",video:a[l++]}:p.kind==="scene"?i[u++].source:{kind:"solid",colour:p.colour}},h=t.layers.map(p=>({id:p.id,blend:p.blend,opacity:p.opacity,sizing:{fit:"cover"},source:d(p),...p.effect?{effects:[{id:p.effect}]}:{}})),v=m[0]??r.props.alts[0]??e.getAttribute("aria-label")??"",F=e.closest("[lang]")?.getAttribute("lang")??"en",k;Wt(e,F,p=>{let S=document.createElement("canvas");S.width=t.width,S.height=t.height,S.style.cssText="display:block;width:100%;height:auto",v?(S.setAttribute("role","img"),S.setAttribute("aria-label",v)):S.setAttribute("aria-hidden","true"),p.append(S);let M=oe(S,{width:t.width,height:t.height,layers:h});if(M.mode==="refused")throw new Error(M.reason??"refused");M.draw(0),k=M});let w=k,ce=!n.reducedMotion&&w.mode==="webgl"&&(a.length>0||i.length>0||h.some(p=>p.effects?.length));a.forEach(p=>{ce&&p.play().catch(()=>{})});let _e=ce?V(e,p=>w.draw(p/1e3)):()=>{};return{dispose(){_e(),w.dispose(),i.forEach(p=>p.dispose()),a.forEach(p=>p.pause())}}};var Xt={decay:.9,zoom:1.01,rotate:1.5,driftX:0,driftY:0,shift:0,inject:.35,base:0,colour:"#ffffff",radius:.05,strength:1};var K=8,En={decay:[0,.995],zoom:[.9,1.1],rotate:[-10,10],driftX:[-.05,.05],driftY:[-.05,.05],shift:[-30,30],inject:[0,1],base:[0,1],radius:[.005,.3],strength:[0,1]};function We(e){for(let[t,[n,r]]of Object.entries(En)){let o=e[t];if(!Number.isFinite(o)||o<n||o>r)return`feedback ${t} ${o} is outside ${n} to ${r}`}return _(e.colour)?null:"feedback colour is not hex"}function jt(e){return e.length>K?`at most ${K} segments`:e.every(n=>[n.x0,n.y0,n.x1,n.y1].every(r=>Number.isFinite(r)))?null:"a segment has a point that is not a number"}var ve=e=>Math.min(1,Math.max(0,e));function wn(e,t){let n=t*Math.PI/180,r=Math.cos(n),o=Math.sin(n),a=1/Math.sqrt(3),i=(e[0]+e[1]+e[2])*a,s=[a*(e[2]-e[1]),a*(e[0]-e[2]),a*(e[1]-e[0])];return[0,1,2].map(c=>ve(e[c]*r+s[c]*o+a*i*(1-r)))}var xe=class{constructor(t,n){this.w=t;this.h=n;this.s=new Float32Array(t*n*3)}w;h;s;reset(){this.s.fill(0)}read(t,n,r,o){if(o[0]=o[1]=o[2]=0,n<0||n>1||r<0||r>1)return;let a=n*this.w-.5,i=(1-r)*this.h-.5,s=Math.floor(a),c=Math.floor(i),l=a-s,u=i-c;for(let[m,d,h]of[[0,0,(1-l)*(1-u)],[1,0,l*(1-u)],[0,1,(1-l)*u],[1,1,l*u]]){let v=Math.min(this.w-1,Math.max(0,s+m)),k=(Math.min(this.h-1,Math.max(0,c+d))*this.w+v)*3;for(let w=0;w<3;w++)o[w]+=t[k+w]*h}}step(t,n,r){let{w:o,h:a}=this,i=o/a,s=this.s.slice(),c=_(r.colour)??[1,1,1,1],l=r.rotate*Math.PI/180,u=[0,0,0];for(let m=0;m<a;m++)for(let d=0;d<o;d++){let h=(d+.5)/o,v=1-(m+.5)/a,F=(h-.5)*i,k=v-.5,w=(F*Math.cos(l)+k*Math.sin(l))/r.zoom,ce=(-F*Math.sin(l)+k*Math.cos(l))/r.zoom;this.read(s,w/i+.5-r.driftX,ce+.5-r.driftY,u);let _e=wn(u.map(M=>M*r.decay),r.shift),p=kn(h*i,v,n,i,r),S=(m*o+d)*3;for(let M=0;M<3;M++){let xr=ve((t?t[S+M]*r.inject:0)+c[M]*p);this.s[S+M]=1-(1-_e[M])*(1-xr)}}}frame(t,n){let r=new Uint8ClampedArray(this.w*this.h*4);for(let o=0;o<this.w*this.h;o++){for(let a=0;a<3;a++){let i=t?t[o*3+a]*n.base:0;r[o*4+a]=Math.round((1-(1-i)*(1-this.s[o*3+a]))*255)}r[o*4+3]=255}return r}};function kn(e,t,n,r,o){let a=0;for(let i of n){let s=i.x0*r,c=i.y0,l=i.x1*r,u=i.y1,m=l-s,d=u-c,h=m*m+d*d,v=h>0?ve(((e-s)*m+(t-c)*d)/h):0,F=Math.hypot(e-s-m*v,t-c-d*v);a+=o.strength*Math.exp(-((F/o.radius)**2))}return ve(a)}var Yt=`#version 300 es
precision highp float;
`,Sn=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,Mn=Yt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res, u_drift;
uniform float u_decay, u_zoom, u_rot, u_inject, u_shift, u_radius, u_str;
uniform vec3 u_col;
uniform vec4 u_seg[${K}];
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
  for (int i = 0; i < ${K}; i++) {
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
}`,Tn=Yt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res;
uniform float u_base;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 b = texture(u_src, uv).rgb * u_base;
  o = vec4(1. - (1. - b) * (1. - texture(u_prev, uv).rgb), 1.);
}`;function Vt(e,t){let n=e.createProgram();for(let[r,o]of[[e.VERTEX_SHADER,Sn],[e.FRAGMENT_SHADER,t]]){let a=e.createShader(r);if(e.shaderSource(a,o),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(`shader failed: ${e.getShaderInfoLog(a)??""}`);e.attachShader(n,a)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(n)??""}`);return{p:n,loc:r=>e.getUniformLocation(n,r)}}function qe(e,t,n,r){let o=e.createTexture();e.bindTexture(e.TEXTURE_2D,o);for(let[a,i]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,a,i);return r&&e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,n,0,e.RGBA,e.HALF_FLOAT,null),o}var ye=class{constructor(t,n,r){this.canvas=t;this.w=n;this.h=r;let o=t.getContext("webgl2",{preserveDrawingBuffer:!0});if(!o)throw new Error("WebGL2 is not available");if(!o.getExtension("EXT_color_buffer_float"))throw new Error("float render targets are not available");this.gl=o,this.step=Vt(o,Mn),this.show=Vt(o,Tn),this.t=[qe(o,n,r,!0),qe(o,n,r,!0)],this.f=this.t.map(a=>{let i=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,i),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,a,0),i}),this.srcTex=qe(o,1,1,!1),this.setSource(null),this.reset()}canvas;w;h;gl;step;show;t;f;srcTex;cur=0;reset(){let t=this.gl;for(let n of this.f)t.bindFramebuffer(t.FRAMEBUFFER,n),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)}setSource(t){let n=this.gl;n.bindTexture(n.TEXTURE_2D,this.srcTex),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0),t?n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,t):n.texImage2D(n.TEXTURE_2D,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1)}bind(t,n){let r=this.gl;r.useProgram(t.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,n),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,this.srcTex),r.uniform1i(t.loc("u_prev"),0),r.uniform1i(t.loc("u_src"),1),r.uniform2f(t.loc("u_res"),this.w,this.h)}frame(t,n){let r=this.gl,o=this.step,a=1-this.cur;r.viewport(0,0,this.w,this.h),r.bindFramebuffer(r.FRAMEBUFFER,this.f[a]),this.bind(o,this.t[this.cur]);let i=_(n.colour)??[1,1,1,1];r.uniform1f(o.loc("u_decay"),n.decay),r.uniform1f(o.loc("u_zoom"),n.zoom),r.uniform1f(o.loc("u_rot"),n.rotate*Math.PI/180),r.uniform1f(o.loc("u_shift"),n.shift*Math.PI/180),r.uniform1f(o.loc("u_inject"),n.inject),r.uniform1f(o.loc("u_radius"),n.radius),r.uniform1f(o.loc("u_str"),n.strength),r.uniform2f(o.loc("u_drift"),n.driftX,n.driftY),r.uniform3f(o.loc("u_col"),i[0],i[1],i[2]),r.uniform1i(o.loc("u_n"),t.length);let s=new Float32Array(K*4);t.forEach((c,l)=>s.set([c.x0,c.y0,c.x1,c.y1],l*4)),r.uniform4fv(o.loc("u_seg"),s),r.drawArrays(r.TRIANGLES,0,3),this.cur=a,r.bindFramebuffer(r.FRAMEBUFFER,null),this.bind(this.show,this.t[a]),r.uniform1f(this.show.loc("u_base"),n.base),r.drawArrays(r.TRIANGLES,0,3)}read(){let t=this.gl,n=new Uint8Array(this.w*this.h*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,this.w,this.h,t.RGBA,t.UNSIGNED_BYTE,n);let r=new Uint8ClampedArray(n.length),o=this.w*4;for(let a=0;a<this.h;a++)r.set(n.subarray((this.h-1-a)*o,(this.h-a)*o),a*o);return r}};var Xe=2048;function Kt(e,t,n){if(!e)return null;let r=document.createElement("canvas");r.width=t,r.height=n;let o=r.getContext("2d");o.drawImage(e,0,0,t,n);let a=o.getImageData(0,0,t,n).data,i=new Float32Array(t*n*3);for(let s=0;s<t*n;s++)for(let c=0;c<3;c++)i[s*3+c]=a[s*4+c]/255;return i}function Rn(e,t){let n=()=>{};return{canvas:e,mode:"refused",reason:t,step:n,reset:n,setParams:()=>t,setSource:n,read:()=>new Uint8ClampedArray(0)}}function Ln(e,t){let{width:n,height:r}=e;return!Number.isInteger(n)||!Number.isInteger(r)||n<1||r<1||n>Xe||r>Xe?`size ${n} x ${r} is outside 1 to ${Xe}`:We(t)}function An(e,t){let{width:n,height:r}=t,o=null,a=t.forceCpu?"the CPU engine was asked for":null;try{t.forceCpu||(o=new ye(e,n,r))}catch(s){a=s.message}let i=e;return!o&&!e.getContext("2d")&&(i=document.createElement("canvas"),i.width=n,i.height=r,e.replaceWith(i)),{gpu:o,why:a,shown:i}}function Zt(e,t){let{width:n,height:r}=t,o={...Xt,...t.params},a=Ln(t,o);if(a)return Rn(e,a);e.width=n,e.height=r;let{gpu:i,why:s,shown:c}=An(e,t),l=new xe(n,r),u=Kt(t.source??null,n,r);i?.setSource(t.source??null);let m=d=>{l.step(u,d,o);let h=new Uint8ClampedArray(l.frame(u,o));c.getContext("2d").putImageData(new ImageData(h,n,r),0,0)};return{canvas:c,mode:i?"webgl":"cpu",reason:i?null:s,step(d=[]){let h=jt(d);if(h)throw new Error(h);i?i.frame(d,o):m(d)},setParams(d){let h={...o,...d},v=We(h);return v||(o=h),v},setSource(d){u=Kt(d,n,r),i?.setSource(d)},reset(){l.reset(),i?.reset()},read:()=>i?i.read():c.getContext("2d").getImageData(0,0,n,r).data}}async function Z(e){let t=e.querySelector("img");if(!t)throw new Error("the mount holds no picture");try{await t.decode()}catch{throw new Error("the picture did not load")}if(!t.naturalWidth)throw new Error("the picture is empty");return t}function J(e,t){let n=document.createElement("canvas");return n.setAttribute("aria-hidden","true"),n.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:contain;pointer-events:none",e.prepend(n),t.style.opacity="0",n}function D(e,t){e.style.opacity="",t.remove()}var Jt=async(e,t,n)=>{let r=await Z(e);if(n.reducedMotion)return;let o=J(e,r),{width:a,height:i}=se(e,640,1),s=Zt(o,{width:a,height:i,source:r,params:{decay:t.decay,zoom:t.zoom,rotate:t.rotate,inject:t.inject,colour:t.colour,radius:t.radius}});if(s.mode==="refused")throw D(r,o),new Error(s.reason??"refused");s.canvas!==o&&(s.canvas.style.cssText=o.style.cssText);let c=null,l=null,u=k=>{let w=e.getBoundingClientRect();return{x:(k.clientX-w.left)/w.width,y:1-(k.clientY-w.top)/w.height}},m=k=>{l=u(k)},d=()=>{c=l=null};e.addEventListener("pointermove",m),e.addEventListener("pointerleave",d);let h=V(e,()=>{let k=c&&l?[{x0:c.x,y0:c.y,x1:l.x,y1:l.y}]:[];c=l,s.step(k)}),v=()=>{e.removeEventListener("pointermove",m),e.removeEventListener("pointerleave",d)},F=ge(s.canvas,()=>{h(),v(),D(r,s.canvas)});return{dispose(){h(),F(),v(),Y(s.canvas)}}};var Qt=e=>async(t,n,r)=>{let o=await Z(t);e();let a=J(t,o),{width:i,height:s}=se(t,1280,1.5),c=oe(a,{width:i,height:s,layers:[{id:"picture",source:{kind:"image",image:o},sizing:{fit:"cover"},effects:[{id:n.effect,params:n.params??{}}]}]});if(c.mode!=="webgl")throw c.dispose(),D(o,c.canvas),new Error(c.reason??"the stack did not mount");return r.reducedMotion?c.draw(0):c.play(),{dispose:()=>c.dispose()}},er=Qt(pe),tr=Qt(be);var rr=`vec3 env(vec3 d){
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
float rimOf(vec3 n,vec3 rd){return 1.-clamp(dot(n,-rd),0.,1.);}`,Pn=`vec3 pageAt(vec3 pe,vec3 dir){
float k=(BACKZ-pe.z)/min(dir.z,-.05);
vec3 pb=pe+dir*k;
vec2 pp=FOC*pb.xy/(CAMZ-pb.z);
return backdrop(pp*min(u_res.x,u_res.y)/u_res*.5+.5);}`,nr={clay:`vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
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
return tint*env(reflect(rd,n))*(.85+.4*fr)*(.6+.4*ao);}`,glass:`${Pn}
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
return c+u_c[3]*pow(1.-clamp(n.z,0.,1.),2.)*.35;}`};var or={sphere:"float shp(vec3 p){return length(p)-.85;}",torus:`float shp(vec3 p){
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
return (b-.015)*.55;}`},ar=`vec3 warp(vec3 q){
float c=cos(u_twist*q.y),s=sin(u_twist*q.y);
q.xz=mat2(c,-s,s,c)*q.xz;
c=cos(u_bend*q.x);s=sin(u_bend*q.x);
q.xy=mat2(c,-s,s,c)*q.xy;
q.xz/=max(1.+u_taper*q.y,.25);
return q;}
float lipschitz(){
return 1./(1.+.8*abs(u_twist)+.6*abs(u_bend)+.8*abs(u_taper));}`;var ir=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(p*2.-1.,0.,1.);}`,sr=["u_res","u_t","u_size","u_spin","u_tilt","u_twist","u_bend","u_taper","u_light","u_steps","u_ior","u_disp","u_flat","u_debug","u_hasBack","u_hasMatcap","u_c","u_back","u_matcap"],Fn=`#version 300 es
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
return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`,Cn=`float map(vec3 p){
return shp(warp(p*R/u_size))*u_size*LIP;}
vec3 nrm(vec3 p){vec2 e=vec2(1.,-1.)*.0009;
return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)
+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 backdrop(vec2 uv){
return u_hasBack>.5?texture(u_back,uv).rgb:u_c[4];}`,In=`float march(vec3 ro,vec3 rd,out float dm,out float tc,
out int n){
float br=1.9*u_size;float t=max(CAMZ-br,.5);
float tmax=CAMZ+br;dm=1e9;tc=t;n=0;
for(int i=0;i<96;i++){
if(float(i)>=u_steps||t>tmax)break;
float d=map(ro+rd*t);n=i+1;
if(d<dm){dm=d;tc=t;}
if(d<.0008*t)return t;
t+=d*.9;}
return -1.;}`,$n=`void main(){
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
o=u_flat>.5?vec4(col*cov,cov):vec4(mix(bg,col,cov),1.);}`;function cr(e,t){return[Fn,or[e],ar,Cn,rr,nr[t],In,$n].join(`
`)}var ur=["sphere","torus","gem","blob","star","link","ribbon"],lr=["clay","lacquer","metal","glass","matcap"];var Dn=/^#[0-9a-f]{6}$/i,Bn=["#111111","#2b3fff","#7d8cff","#f7c948","#f4f6f8"],P=(e,t,n,r,o)=>({kind:"range",key:e,min:t,max:n,step:r,default:o}),fr=[{kind:"choice",key:"shape",options:ur,default:"sphere"},{kind:"choice",key:"material",options:lr,default:"clay"},...Bn.map((e,t)=>({kind:"colour",key:`colour${t}`,default:e})),P("size",.5,1.5,.05,1),P("spin",0,2,.05,.4),P("tilt",-1.6,1.6,.05,.3),P("twist",-3,3,.1,0),P("bend",-1.5,1.5,.05,0),P("taper",-.8,.8,.05,0),P("light",-3.14,3.14,.05,.6),P("ior",1.1,2,.05,1.45),P("dispersion",0,.1,.005,.03),P("steps",16,96,1,48),P("maxDpr",1,2,.25,1.5),{kind:"toggle",key:"transparent",default:!1}];function zn(){return Object.fromEntries(fr.map(e=>[e.key,e.default]))}function On(e,t){let n=()=>new Error(`bad value for ${e.key}`);switch(e.kind){case"choice":if(typeof t!="string"||!e.options.includes(t))throw n();return t;case"colour":if(typeof t!="string"||!Dn.test(t))throw n();return t.toLowerCase();case"range":if(typeof t!="number"||!Number.isFinite(t))throw n();return Math.min(e.max,Math.max(e.min,t));case"toggle":if(typeof t!="boolean")throw n();return t}}function mr(e={}){if(e===null||typeof e!="object"||Array.isArray(e))throw new Error("settings must be an object");let t=zn(),n=new Map(fr.map(r=>[r.key,r]));for(let[r,o]of Object.entries(e)){let a=n.get(r);if(!a)throw new Error(`unknown setting ${r}`);t[r]=On(a,o)}return t}function dr(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw new Error(`shader: ${e.getShaderInfoLog(r)??"failed"}`);return r}function Gn(e,t,n){let r=e.createProgram();if(e.attachShader(r,dr(e,e.VERTEX_SHADER,ir)),e.attachShader(r,dr(e,e.FRAGMENT_SHADER,cr(t,n))),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link: ${e.getProgramInfoLog(r)??"failed"}`);let o=Object.fromEntries(sr.map(a=>[a,e.getUniformLocation(r,a==="u_c"?"u_c[0]":a)]));return{prog:r,at:o}}var Un=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function pr(e,t){let n=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,n);for(let[r,o]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,r,o);return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([244,246,248,255])),n}function hr(e,t,n,r){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r)}function br(e){let t=new Map,n=pr(e,0),r=pr(e,1),o=!1,a=!1,i=(s,c)=>{let l=`${s}/${c}`;return t.has(l)||t.set(l,Gn(e,s,c)),t.get(l)};return{draw(s,c={},l=!1){let u=mr(c),m=i(u.shape,u.material);e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.useProgram(m.prog);let d=(h,v)=>e.uniform1f(m.at[h],v);e.uniform2f(m.at.u_res,e.drawingBufferWidth,e.drawingBufferHeight),e.uniform3fv(m.at.u_c,[0,1,2,3,4].flatMap(h=>Un(u[`colour${h}`]))),d("u_t",s),d("u_size",u.size),d("u_spin",u.spin),d("u_tilt",u.tilt),d("u_twist",u.twist),d("u_bend",u.bend),d("u_taper",u.taper),d("u_light",u.light),d("u_steps",u.steps),d("u_ior",u.ior),d("u_disp",u.dispersion),d("u_flat",u.transparent?1:0),d("u_debug",l?1:0),d("u_hasBack",o?1:0),d("u_hasMatcap",a?1:0),e.uniform1i(m.at.u_back,0),e.uniform1i(m.at.u_matcap,1),e.drawArrays(e.TRIANGLES,0,3)},setBackdrop(s){o=s!==null,s&&hr(e,0,n,s)},setMatcap(s){a=s!==null,s&&hr(e,1,r,s)},programs:()=>t.size,dispose(){for(let s of t.values())e.deleteProgram(s.prog);t.clear(),e.deleteTexture(n),e.deleteTexture(r)}}}function Nn(e,t,n,r,o=6e5){let a=Math.max(1,e*t),i=Math.sqrt(o/a);return Math.max(.5,Math.min(n,r,i))}function gr(e,t,n,r){let o=Nn(e,t,n,r),a=Math.max(1,Math.round(e*o))*Math.max(1,Math.round(t*o))<=6e5?Math.round:Math.floor;return{width:Math.max(1,a(e*o)),height:Math.max(1,a(t*o)),dpr:o}}var vr=async(e,t,n)=>{let r=await Z(e),o=J(e,r);try{let a=e.getBoundingClientRect(),i=gr(a.width,a.height,Math.min(devicePixelRatio||1,2),Math.min(t.maxDpr,2));o.width=i.width,o.height=i.height;let s=o.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0});if(!s)throw new Error("WebGL2 is not available");let c=br(s);if(c.setBackdrop(r),c.draw(0,t),n.reducedMotion)return{dispose(){c.dispose(),Y(o)}};let l=V(e,m=>c.draw(m/1e3,t)),u=ge(o,()=>{l(),D(r,o)});return{dispose(){l(),u(),c.dispose(),Y(o)}}}catch(a){throw Y(o),D(r,o),a}};et({"blur-lens-effects":er,"distort-effects":tr,"distort-feedback":Jt,"layer-stack":qt,"sdf-solid":vr},{},{pause:{en:"Pause",ar:"\u0625\u064A\u0642\u0627\u0641 \u0645\u0624\u0642\u062A"},play:{en:"Play",ar:"\u062A\u0634\u063A\u064A\u0644"}});})();
