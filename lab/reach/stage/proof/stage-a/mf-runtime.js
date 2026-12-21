(()=>{function Tr(e=document){try{let t=e.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function Ne(e=window){let t=o=>e.matchMedia(o).matches,r=e.navigator;return{reducedMotion:t("(prefers-reduced-motion: reduce)"),coarsePointer:t("(pointer: coarse)"),saveData:r.connection?.saveData===!0||t("(prefers-reduced-data: reduce)"),webgl:Tr(e.document),lowMemory:(r.deviceMemory??8)<=2,width:e.innerWidth,dpr:e.devicePixelRatio||1}}var ve=(e,t,r="")=>{e.setAttribute("data-mf-state",t),r&&e.setAttribute("data-mf-why",r.slice(0,120))};async function Lr(e,t,r,o){let n=e.getAttribute("data-mf-block")??"",a=t[n];if(!a)return ve(e,"fallback","no adapter");try{let i=JSON.parse(e.getAttribute("data-mf-props")||"{}");e.style.position||="relative",e.style.isolation="isolate",await a(e,i,o,r[e.getAttribute("data-mf-at")??""]),ve(e,"mounted")}catch(i){ve(e,"fallback",String(i?.message??i))}}function qe(e,t){let r=matchMedia("(prefers-reduced-motion: reduce)").matches,o={...Ne(),reducedMotion:r};window.__mf={reduced:r,mounted:0,total:0};let n=[...document.querySelectorAll("[data-mf-block]")],a=window.__mf;a.total=n.length,Promise.all(n.map(i=>Lr(i,e,t,o))).then(()=>{a.mounted=n.filter(i=>i.getAttribute("data-mf-state")==="mounted").length,a.done=!0})}var j=(e,t,r)=>e+(t-e)*r,ne=(e,t,r,o)=>{let n=Math.min(e.width-1,Math.max(0,t)),a=Math.min(e.height-1,Math.max(0,r));return e.data[(a*e.width+n)*4+o]??0};function Y(e,t,r){let o=Math.min(1,Math.max(0,t))*(e.width-1),n=Math.min(1,Math.max(0,r))*(e.height-1),a=Math.floor(o),i=Math.floor(n),s=o-a,c=n-i,u=l=>j(j(ne(e,a,i,l),ne(e,a+1,i,l),s),j(ne(e,a,i+1,l),ne(e,a+1,i+1,l),s),c);return[u(0),u(1),u(2)]}var Xe=(e,t)=>({width:e,height:t,data:new Float32Array(e*t*4)});function Ve(e){let t=new Uint8ClampedArray(new ArrayBuffer(e.data.length));for(let r=0;r<t.length;r++)t[r]=Math.round(Math.min(1,Math.max(0,e.data[r]??0))*255);return t}var Pr=(e,t,r)=>e.pinned[t]===1&&e.pinned[r]===1;function Cr(e,t,r,o,n){return e==="none"?!1:e==="top"?r===0:e==="sides"?t===0||t===o-1:e==="corners"?(t===0||t===o-1)&&(r===0||r===n-1):e.points.some(([a,i])=>a===t&&i===r)}function Fr(e,t,r,o){if(!(o<=0))for(let n=0;n<t.length;n++)t[n]&&(e[n*3]=r/2+(e[n*3]-r/2)*(1-o))}function je(e){if(e.cols<2||e.rows<2)throw new Error("cloth needs 2 by 2 points");let t=e.cols*e.rows,r=new Float32Array(t*3),o=new Uint8Array(t);for(let a=0;a<e.rows;a++)for(let i=0;i<e.cols;i++){let s=a*e.cols+i;r[s*3]=i/(e.cols-1)*e.width,r[s*3+1]=a/(e.rows-1)*e.height,o[s]=Cr(e.pins??"top",i,a,e.cols,e.rows)?1:0}Fr(r,o,e.width,e.slack??0);let n=e.wind??{x:0,z:0};return{cols:e.cols,rows:e.rows,width:e.width,height:e.height,pos:r,prev:new Float32Array(r),home:new Float32Array(r),pinned:o,gravity:e.gravity??900,wind:{x:n.x,z:n.z,gust:n.gust??0,pace:n.pace??1.3},damping:e.damping??.985,iterations:e.iterations??8,time:0}}function U(e,t,r,o,n){let a=e.pos,i=t*3,s=r*3,c=a[s]-a[i],u=a[s+1]-a[i+1],l=a[s+2]-a[i+2],f=Math.hypot(c,u,l)||1e-6,m=(f-o)/f*n,d=e.pinned[t]?0:e.pinned[r]?1:.5,h=e.pinned[r]?0:e.pinned[t]?1:.5;Pr(e,t,r)||(a[i]=a[i]+c*m*d,a[i+1]=a[i+1]+u*m*d,a[i+2]=a[i+2]+l*m*d,a[s]=a[s]-c*m*h,a[s+1]=a[s+1]-u*m*h,a[s+2]=a[s+2]-l*m*h)}function Ir(e){let t=e.width/(e.cols-1),r=e.height/(e.rows-1),o=Math.hypot(t,r);for(let n=0;n<e.rows;n++)for(let a=0;a<e.cols;a++){let i=n*e.cols+a;a<e.cols-1&&U(e,i,i+1,t,1),n<e.rows-1&&U(e,i,i+e.cols,r,1),a<e.cols-1&&n<e.rows-1&&(U(e,i,i+e.cols+1,o,.5),U(e,i+1,i+e.cols,o,.5)),a<e.cols-2&&U(e,i,i+2,t*2,.25),n<e.rows-2&&U(e,i,i+2*e.cols,r*2,.25)}}function Dr(e,t,r){let o=e.wind.gust*(.5+.5*Math.sin(e.time*e.wind.pace*2+t*3.1+r*1.7));return[e.wind.x*(1+o),e.wind.z*(1+o)]}function zr(e,t,r,o){let n=t*3,a=e.pos[n]-r.x,i=e.pos[n+1]-r.y,s=Math.hypot(a,i);if(s>=r.radius||e.pinned[t])return;let c=(1-s/r.radius)**2;e.pos[n]=e.pos[n]+r.vx*o*c*.5,e.pos[n+1]=e.pos[n+1]+r.vy*o*c*.5,e.pos[n+2]=e.pos[n+2]+r.push*c*o*12}function ge(e,t,r){let o=Math.min(t,.03333333333333333),n=Math.pow(e.damping,o*60);e.time+=o;for(let a=0;a<e.cols*e.rows;a++){if(e.pinned[a])continue;let i=a*3,s=a%e.cols/(e.cols-1),c=Math.floor(a/e.cols)/(e.rows-1),[u,l]=Dr(e,s,c);for(let f=0;f<3;f++){let m=e.pos[i+f],d=(m-e.prev[i+f])*n,h=f===0?u:f===1?e.gravity:l;e.prev[i+f]=m,e.pos[i+f]=m+d+h*o*o}r&&zr(e,a,r,o)}for(let a=0;a<e.iterations;a++)Ir(e)}function Ye(e,t,r=60,o){for(let n=0;n<t*r;n++)ge(e,1/r,o)}var Br=(e,t,r)=>{let o=Math.hypot(e,t,r)||1;return[e/o,t/o,r/o]};function $r(e,t){let r=new Uint32Array((e-1)*(t-1)*6),o=0;for(let n=0;n<t-1;n++)for(let a=0;a<e-1;a++){let i=n*e+a,s=i+1,c=i+e,u=c+1;r.set([i,s,c,s,u,c],o),o+=6}return r}function Ur(e,t,r){let o=(i,s,c)=>e.pos[(Math.min(e.rows-1,Math.max(0,s))*e.cols+Math.min(e.cols-1,Math.max(0,i)))*3+c],n=[0,1,2].map(i=>o(t+1,r,i)-o(t-1,r,i)),a=[0,1,2].map(i=>o(t,r+1,i)-o(t,r-1,i));return Br(n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0])}function Ke(e,t,r){let o=e.cols*e.rows,n={sx:new Float32Array(o),sy:new Float32Array(o),z:new Float32Array(o),u:new Float32Array(o),v:new Float32Array(o),n:new Float32Array(o*3),tri:$r(e.cols,e.rows)},a=t/2,i=r/2,s=t*2.2,c=(t-e.width)/2,u=(r-e.height)/2;for(let l=0;l<e.rows;l++)for(let f=0;f<e.cols;f++){let m=l*e.cols+f,d=e.pos[m*3+2],h=s/Math.max(s*.2,s-d);n.sx[m]=a+(e.pos[m*3]+c-a)*h,n.sy[m]=i+(e.pos[m*3+1]+u-i)*h,n.z[m]=d,n.u[m]=f/(e.cols-1),n.v[m]=l/(e.rows-1),n.n.set(Ur(e,f,l),m*3)}return n}var Ze=[-.4,-.5,.77],K=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},Je=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function Qe(e,t,r,o,n){let a=K(n.light??Ze),i=Y(e,t,r),s=Math.abs(Je(K(o),a)),c=.38+.72*s,u=o[2]>=0?1:.72;return[i[0]*c*u,i[1]*c*u,i[2]*c*u]}function et(e,t,r,o,n,a){let i=K(a.light??Ze),s=K(o),c=a.bend??14,u=Y(e,t+s[0]*c/e.width,r+s[1]*c/e.height),l=K([i[0],i[1],i[2]+1]),f=Math.pow(Math.max(0,Je(s,l)),36)*.9,m=Math.pow(1-Math.abs(s[2]),2)*.35,d=h=>Math.min(1,j(n[h],u[h],.5)+f+m);return[d(0),d(1),d(2)]}var Gr=[.93,.92,.9],Or=(e,t)=>typeof e=="function"?e(t):e;function xe(e,t,r,o){let n=(r*e.width+t)*4;e.data[n]=o[0],e.data[n+1]=o[1],e.data[n+2]=o[2],e.data[n+3]=1}function Wr(e,t,r,o){let n=e.tri[t*3],a=e.tri[t*3+1],i=e.tri[t*3+2];return[Math.max(0,Math.floor(Math.min(e.sx[n],e.sx[a],e.sx[i]))),Math.min(r-1,Math.ceil(Math.max(e.sx[n],e.sx[a],e.sx[i]))),Math.max(0,Math.floor(Math.min(e.sy[n],e.sy[a],e.sy[i]))),Math.min(o-1,Math.ceil(Math.max(e.sy[n],e.sy[a],e.sy[i])))]}function Hr(e,t,r,o,n){let a=r.tri[o*3],i=r.tri[o*3+1],s=r.tri[o*3+2],[c,u,l,f]=Wr(r,o,e.width,e.height),m=(r.sy[i]-r.sy[s])*(r.sx[a]-r.sx[s])+(r.sx[s]-r.sx[i])*(r.sy[a]-r.sy[s]);if(!(Math.abs(m)<1e-9))for(let d=l;d<=f;d++)for(let h=c;h<=u;h++){let x=h+.5-r.sx[s],w=d+.5-r.sy[s],M=((r.sy[i]-r.sy[s])*x+(r.sx[s]-r.sx[i])*w)/m,$=((r.sy[s]-r.sy[a])*x+(r.sx[a]-r.sx[s])*w)/m,X=1-M-$;if(M<-1e-4||$<-1e-4||X<-1e-4)continue;let oe=M*r.z[a]+$*r.z[i]+X*r.z[s];if(oe<t[d*e.width+h])continue;t[d*e.width+h]=oe;let C=(_,V=1,be=0)=>M*_[a*V+be]+$*_[i*V+be]+X*_[s*V+be];xe(e,h,d,n(C(r.u),C(r.v),[C(r.n,3,0),C(r.n,3,1),C(r.n,3,2)]))}}function tt(e,t,r,o,n){let a=t.sx[o]-t.sx[r],i=t.sy[o]-t.sy[r],s=Math.max(1,Math.ceil(Math.hypot(a,i)));for(let c=0;c<=s;c++){let u=Math.round(t.sx[r]+a*c/s),l=Math.round(t.sy[r]+i*c/s);u>=0&&l>=0&&u<e.width&&l<e.height&&xe(e,u,l,n)}}function Nr(e,t,r){for(let o=0;o<t.tri.length;o+=3)tt(e,t,t.tri[o],t.tri[o+1],r),tt(e,t,t.tri[o+1],t.tri[o+2],r)}function qr(e,t,r){return e.look==="glass"?(o,n,a)=>et(t,o,n,a,r,e):e.look==="wireframe"?(o,n)=>{let a=Y(t,o,n);return[r[0]+(a[0]-r[0])*.18,r[1]+(a[1]-r[1])*.18,r[2]+(a[2]-r[2])*.18]}:(o,n,a)=>Qe(t,o,n,a,e)}function rt(e,t,r,o=0){let n=Xe(r.width,r.height),a=r.background??Gr,i=new Float32Array(r.width*r.height).fill(-1/0);for(let u=0;u<r.width*r.height;u++)xe(n,u%r.width,Math.floor(u/r.width),a);let s=Ke(e,r.width,r.height),c=qr(r,Or(t,o),a);for(let u=0;u<s.tri.length/3;u++)Hr(n,i,s,u,c);return r.look==="wireframe"&&Nr(n,s,r.wire??[.1,.12,.16]),n}var Xr=e=>e.reducedMotion??globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1;function ot(e,t,r){let o=je(r.cloth);e.width=Math.round(o.width*1.2),e.height=Math.round(o.height*1.2);let n=e.getContext("2d"),a=r.look??"solid",i=t,s,c=0,u=0,l=0,f=()=>{let h=rt(o,i,{width:e.width,height:e.height,look:a,...r.render},o.time);return n.putImageData(new ImageData(Ve(h),h.width,h.height),0,0),++l},m=Xr(r);Ye(o,r.warm??2,60),f();let d=h=>{ge(o,u?(h-u)/1e3:1/60,s),u=h,f(),c=requestAnimationFrame(d)};return m||(c=requestAnimationFrame(d)),{mode:m?"still":"live",cloth:o,setLook(h){a=h,f()},setTexture(h){i=h,f()},setPointer(h){s=h},draw:f,frames:()=>l,stop(){c&&cancelAnimationFrame(c),c=0}}}function nt(e,t,r={}){if(t.mode==="still")return()=>{};let o,n=i=>{let s=e.getBoundingClientRect(),c=t.cloth.width*1.2/s.width,u=(i.clientX-s.left)*c-t.cloth.width*.1,l=(i.clientY-s.top)*c-t.cloth.height*.1,f=o?Math.max(.001,(i.timeStamp-o.t)/1e3):1;t.setPointer({x:u,y:l,vx:o?(u-o.x)/f:0,vy:o?(l-o.y)/f:0,radius:r.radius??t.cloth.width*.18,push:r.push??6}),o={x:u,y:l,t:i.timeStamp}},a=()=>{t.setPointer(void 0),o=void 0};return e.addEventListener("pointermove",n),e.addEventListener("pointerleave",a),()=>{e.removeEventListener("pointermove",n),e.removeEventListener("pointerleave",a)}}var Vr=(e,t,r)=>({width:e,height:t,data:r??new Float32Array(e*t*4)});function at(e,t,r){let o=Vr(e,t);for(let n=0;n<o.data.length;n++)o.data[n]=(r[n]??0)/255;return o}async function A(e){let t=e.querySelector("img");if(!t)throw new Error("the mount holds no picture");try{await t.decode()}catch{throw new Error("the picture did not load")}if(!t.naturalWidth)throw new Error("the picture is empty");return t}function jr(e,t){let r=Math.min(1,t/Math.max(e.naturalWidth,e.naturalHeight));return{width:Math.max(1,Math.round(e.naturalWidth*r)),height:Math.max(1,Math.round(e.naturalHeight*r))}}function ae(e,t){let{width:r,height:o}=jr(e,t),n=document.createElement("canvas");n.width=r,n.height=o;let a=n.getContext("2d");return a.drawImage(e,0,0,r,o),at(r,o,a.getImageData(0,0,r,o).data)}function T(e,t){let r=document.createElement("canvas");return r.setAttribute("aria-hidden","true"),r.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:contain;pointer-events:none",e.prepend(r),t.style.opacity="0",r}function L(e,t){e.style.opacity="",t.remove()}function ie(e,t,r=2){let o=e.getBoundingClientRect(),n=Math.min(devicePixelRatio||1,r),a=Math.max(1,o.width*n),i=Math.max(1,o.height*n),s=Math.min(1,t/Math.max(a,i));return{width:Math.max(1,Math.round(a*s)),height:Math.max(1,Math.round(i*s))}}var it=async(e,t,r)=>{let o=await A(e),n=ae(o,320),a=T(e,o);try{let i=ot(a,n,{reducedMotion:r.reducedMotion,cloth:{cols:t.cols,rows:t.rows,width:n.width,height:n.height,pins:t.pins,gravity:t.gravity,slack:t.slack,damping:t.damping,wind:{x:1.2,z:.6,gust:.5,pace:1.2}}}),s=nt(e,i);return{dispose(){s(),i.stop()}}}catch(i){throw L(o,a),i}};var F=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","add"];var ye=e=>F.indexOf(e);var st=`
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
`;var Yr=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;function g(e){if(e==="transparent")return[0,0,0,0];let t=Yr.exec(e);if(!t)return null;let r=t[1];r.length<=4&&(r=[...r].map(n=>n+n).join(""));let o=n=>parseInt(r.slice(n,n+2),16)/255;return[o(0),o(2),o(4),r.length===8?o(6):1]}var we=new Map,Kr=/^[a-z][a-z0-9-]*$/,Zr=/^[a-z][A-Za-z0-9]*$/;function I(e){if(!Kr.test(e.id))throw new Error(`effect id "${e.id}" is not kebab`);if(we.has(e.id))throw new Error(`effect "${e.id}" exists`);if(!/vec4\s+fx\s*\(\s*vec4\s+\w+\s*,\s*vec2\s+\w+\s*\)/.test(e.glsl))throw new Error(`effect "${e.id}" has no vec4 fx(vec4, vec2)`);let t=e.passes??1;if(!Number.isInteger(t)||t<1||t>8)throw new Error(`effect "${e.id}" passes must be 1 to 8`);for(let r of e.params)if(!Zr.test(r.key))throw new Error(`effect "${e.id}" param "${r.key}" is not a name`);we.set(e.id,e)}var S=e=>we.get(e);var ct=e=>e.passes??1;function Jr(e,t,r){let o=`effect ${e}: ${t.key}`;if(t.kind==="float")return typeof r!="number"||!Number.isFinite(r)?`${o} must be a number`:r<t.min||r>t.max?`${o} ${r} is outside ${t.min} to ${t.max}`:r;if(t.kind==="colour"){let n=typeof r=="string"?g(r):null;return n?[n[0],n[1],n[2]]:`${o} must be a hex colour`}return typeof r=="object"&&r.length===2&&r.every(n=>Number.isFinite(n))?[r[0],r[1]]:`${o} must be two numbers`}function Z(e,t={}){let r=new Set(e.params.map(n=>n.key));for(let n of Object.keys(t))if(!r.has(n))return{ok:!1,reason:`effect ${e.id} has no param "${n}"`};let o={};for(let n of e.params){let a=Jr(e.id,n,t[n.key]??n.default);if(typeof a=="string")return{ok:!1,reason:a};o[n.key]=a}return{ok:!0,values:o}}function ut(e){return e.params.map(t=>`uniform ${t.kind==="float"?"float":t.kind==="colour"?"vec3":"vec2"} u_${t.key};`).join(`
`)}var se=`#version 300 es
precision highp float;
`,J=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,Qr=`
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
`,lt=se+Qr+`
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
}`;function ft(e){return se+`
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform int u_pass;
${ut(e)}
out vec4 o;
vec4 px(vec2 uv) { return texture(u_tex, uv); }
${e.glsl}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = fx(px(uv), uv);
}`}var mt=se+st+`
uniform sampler2D u_base, u_top;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_opacity;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = comp(texture(u_base, uv), texture(u_top, uv), u_mode, u_opacity);
}`,pt=se+`
uniform sampler2D u_tex;
uniform vec2 u_res;
out vec4 o;
void main() { o = texture(u_tex, gl_FragCoord.xy / u_res); }`;function eo(e,t,r){let o=e.createShader(t);if(!o)throw new Error("no shader object");if(e.shaderSource(o,r),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){let n=e.getShaderInfoLog(o)??"";throw e.deleteShader(o),new Error(`shader failed: ${n}`)}return o}function Q(e,t,r){let o=e.createProgram();if(!o)throw new Error("no program object");let n=[];try{for(let[s,c]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,r]])n.push(eo(e,s,c)),e.attachShader(o,n.at(-1));if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(o)??""}`)}catch(s){throw e.deleteProgram(o),s}finally{for(let s of n)e.deleteShader(s)}let a=new Map;return{p:o,loc:s=>(a.has(s)||a.set(s,e.getUniformLocation(o,s)),a.get(s))}}function _e(e){let t=e.createTexture();if(!t)throw new Error("no texture object");e.bindTexture(e.TEXTURE_2D,t);for(let[r,o]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,r,o);return t}function dt(e,t,r){let o=_e(e);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,r,0,e.RGBA,e.UNSIGNED_BYTE,null);let n=e.createFramebuffer();if(!n)throw new Error("no framebuffer object");if(e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw new Error("framebuffer incomplete");return{tex:o,fbo:n}}function D(e,t,r){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r)}function ht(e,t,r,o){e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,r,o),e.drawArrays(e.TRIANGLES,0,3)}var Ee=["cover","contain","fill","none"];function G(e,t,r={}){let o=r.scale??1,[n,a]=r.offset??[0,0],i=r.fit??"cover",s=t.w,c=t.h;if(i!=="fill"){let u=i==="cover"?Math.max(t.w/e.w,t.h/e.h):i==="contain"?Math.min(t.w/e.w,t.h/e.h):1;s=e.w*u,c=e.h*u}return{cx:t.w/2+n*t.w,cy:t.h/2+a*t.h,w:s*o,h:c*o,rot:(r.rotation??0)*Math.PI/180}}function ce(e){return e?e.fit!==void 0&&!Ee.includes(e.fit)?`fit "${e.fit}" is not one of ${Ee.join(", ")}`:e.scale!==void 0&&!(e.scale>0&&e.scale<=20)?`scale ${e.scale} is outside 0 (not included) to 20`:e.offset!==void 0&&!(Array.isArray(e.offset)&&e.offset.length===2&&e.offset.every(t=>Number.isFinite(t)&&Math.abs(t)<=5))?"offset must be two numbers, each within 5 canvas sizes":e.rotation!==void 0&&!Number.isFinite(e.rotation)?"rotation must be a number of degrees":null:null}var z=(e,t,r,o)=>({key:e,kind:"float",default:t,min:r,max:o}),to=[{id:"grayscale",label:"Grayscale",params:[z("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  float l = dot(c.rgb, vec3(.2126, .7152, .0722));
  return vec4(mix(c.rgb, vec3(l), u_amount), c.a);
}`},{id:"invert",label:"Invert",params:[z("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, 1. - c.rgb, u_amount), c.a);
}`},{id:"tint",label:"Tint",params:[{key:"colour",kind:"colour",default:"#ff8800"},z("amount",1,0,1)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, c.rgb * u_colour, u_amount), c.a);
}`},{id:"brightness-contrast",label:"Brightness and contrast",params:[z("brightness",0,-1,1),z("contrast",1,0,4)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec3 v = (c.rgb - .5) * u_contrast + .5 + u_brightness;
  return vec4(clamp(v, 0., 1.), c.a);
}`},{id:"pixelate",label:"Pixelate",params:[z("size",8,1,128)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 g = u_res / u_size;
  return px((floor(uv * g) + .5) / g);
}`},{id:"blur",label:"Blur (two passes)",passes:2,params:[z("radius",8,0,64)],glsl:`vec4 fx(vec4 c, vec2 uv) {
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * u_radius / u_res / 4.;
  vec4 s = vec4(c.rgb * c.a, c.a) * .227027;
  float w[4] = float[4](.1945946, .1216216, .054054, .016216);
  for (int i = 0; i < 4; i++) {
    vec4 a = px(uv + d * float(i + 1)), b = px(uv - d * float(i + 1));
    s += (vec4(a.rgb * a.a, a.a) + vec4(b.rgb * b.a, b.a)) * w[i];
  }
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}`}],bt=!1;function O(){if(!bt){bt=!0;for(let e of to)I(e)}}var y={layers:16,effectsPerLayer:8,passes:64,size:4096,textSize:1024,textChars:2e3},B=e=>({ok:!1,reason:e});function vt(e,t=""){if(e?.kind==="solid"&&!g(e.colour))return`${t}"${e.colour}" is not a hex colour`;if(e?.kind!=="text")return null;let{size:r,weight:o}=e;return r!==void 0&&!(typeof r=="number"&&r>=1&&r<=y.textSize)?`${t}text size ${r} is outside 1 to ${y.textSize}`:o!==void 0&&!(typeof o=="number"&&o>=1&&o<=1e3)?`${t}text weight ${o} is outside 1 to 1000`:e.text.length>y.textChars?`${t}text of ${e.text.length} characters; at most ${y.textChars}`:null}function ro(e){let t=`layer "${e.id}"`;if(e.blend!==void 0&&!F.includes(e.blend))return`${t}: blend "${e.blend}" is not one of ${F.join(", ")}`;if(e.opacity!==void 0&&!(e.opacity>=0&&e.opacity<=1))return`${t}: opacity ${e.opacity} is outside 0 to 1`;let r=vt(e.source)??vt(e.mask?.source,"mask ");if(r)return`${t}: ${r}`;let o=ce(e.sizing)??ce(e.mask?.sizing);return o?`${t}: ${o}`:oo(e,t)}function oo(e,t){let r=e.effects??[];if(r.length>y.effectsPerLayer)return`${t}: ${r.length} effects; at most ${y.effectsPerLayer}`;for(let o of r){let n=S(o.id);if(!n)return`${t}: no effect "${o.id}"`;let a=Z(n,o.params);if(!a.ok)return`${t}: ${a.reason}`}return null}function Me(e){O();let t=o=>!Number.isInteger(o)||o<1||o>y.size;if(t(e.width)||t(e.height))return B(`size ${e.width} x ${e.height}: each side is a whole number from 1 to ${y.size}`);if(e.layers.length===0)return B("the stack has no layers");if(e.layers.length>y.layers)return B(`${e.layers.length} layers; at most ${y.layers}`);let r=new Set;for(let o of e.layers){if(r.has(o.id))return B(`two layers are called "${o.id}"`);r.add(o.id);let n=ro(o);if(n)return B(n)}return e.background&&!g(e.background)?B(`background "${e.background}" is not a hex colour`):ee(e).passes>y.passes?B(`${ee(e).passes} passes; at most ${y.passes}`):{ok:!0}}var ue=e=>e==="L0"?"L1":e==="L1"?"L0":e==="A0"?"A1":"A0";function ee(e){O();let t=[{op:"clear",write:"A0"}],r="A0";return e.layers.forEach((o,n)=>{if(o.visible===!1)return;let a="L0";t.push({op:"layer",layer:n,write:a}),(o.effects??[]).forEach((i,s)=>{let c=ct(S(i.id));for(let u=0;u<c;u++)t.push({op:"effect",layer:n,effect:s,pass:u,read:a,write:ue(a)}),a=ue(a)}),t.push({op:"composite",layer:n,top:a,read:r,write:ue(r)}),r=ue(r)}),t.push({op:"present",read:r}),{steps:t,passes:t.length-1,final:r}}var gt=4096;function Se(e){let t=e.size??96,r=`${e.weight??700} ${t}px ${e.family??"sans-serif"}`,o=e.text.split(`
`),n=document.createElement("canvas"),a=n.getContext("2d");a.font=r;let i=Math.ceil(t*.25),s=Math.max(...o.map(f=>a.measureText(f).width)),c=Math.ceil(s)+i*2,u=Math.ceil(o.length*t*1.3)+i*2,l=Math.min(1,gt/c,gt/u);return n.width=Math.max(1,Math.ceil(c*l)),n.height=Math.max(1,Math.ceil(u*l)),a.scale(l,l),a.font=r,a.fillStyle=e.colour??"#ffffff",a.textAlign="center",a.textBaseline="middle",a.direction=e.dir??"ltr",o.forEach((f,m)=>a.fillText(f,c/2,i+(m+.5)*t*1.3)),n}function xt(e,t,r){e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r)}var no=e=>({w:e.naturalWidth||e.width,h:e.naturalHeight||e.height});function ke(e,t,r){if(t.kind==="solid")return{tex:null,size:r,colour:g(t.colour),refresh:()=>{},free:()=>{}};let o=_e(e),n=()=>e.deleteTexture(o);if(t.kind==="video"){let i=t.video,s={tex:o,colour:null,free:n,size:{w:i.videoWidth||r.w,h:i.videoHeight||r.h},refresh:()=>{i.readyState<2||(s.size={w:i.videoWidth,h:i.videoHeight},xt(e,o,i))}};return s}let a=t.kind==="text"?Se(t):t.image;return xt(e,o,a),{tex:o,size:no(a),colour:null,refresh:()=>{},free:n}}var yt=(e,t,r)=>G(e.size,t,r);function wt(e,t,r,o,n,a){e.uniform4f(t.loc(`u_${r}rect`),n.cx,n.cy,n.w,n.h),e.uniform2f(t.loc(`u_${r}rot`),Math.cos(n.rot),Math.sin(n.rot));let i=o.colour??[0,0,0,0];e.uniform4f(t.loc(`u_${r===""?"":"m"}colour`),...i),e.uniform1i(t.loc(`u_${r===""?"":"m"}solid`),o.colour?1:0),e.uniform1i(t.loc(r===""?"u_src":"u_mask"),a),D(e,a,o.tex)}function ao(e,t,r,o){let n=t.loc(`u_${r}`);typeof o=="number"?e.uniform1f(n,o):o.length===2?e.uniform2f(n,o[0],o[1]):e.uniform3f(n,o[0],o[1],o[2])}var Re=class{constructor(t,r){this.gl=t;this.spec=r;this.cv={w:r.width,h:r.height},this.plan=ee(r),this.bg=g(r.background??"#000000");try{for(let o of["L0","L1","A0","A1"])this.bufs[o]=dt(t,this.cv.w,this.cv.h);this.layerP=Q(t,J,lt),this.compP=Q(t,J,mt),this.presentP=Q(t,J,pt),r.layers.forEach(o=>{if(this.slots.push({src:ke(t,o.source,this.cv),mask:o.mask?ke(t,o.mask.source,this.cv):null}),o.visible!==!1)for(let n of o.effects??[])this.effectProg(n.id)})}catch(o){throw this.dispose(),o}}gl;spec;cv;plan;bufs={};layerP;compP;presentP;fxP=new Map;slots=[];bg;gone=!1;draw(t){if(this.gone)return 0;for(let r of this.plan.steps)this.run(r,t);return this.plan.passes}dispose(){if(this.gone)return;this.gone=!0;let t=this.gl;for(let r of Object.values(this.bufs))t.deleteTexture(r.tex),t.deleteFramebuffer(r.fbo);for(let r of[this.layerP,this.compP,this.presentP,...this.fxP.values()])r&&t.deleteProgram(r.p);for(let r of this.slots)r.src.free(),r.mask?.free();this.fxP.clear(),this.slots=[]}res(t){this.gl.uniform2f(t.loc("u_res"),this.cv.w,this.cv.h)}out(t){ht(this.gl,t?this.bufs[t].fbo:null,this.cv.w,this.cv.h)}run(t,r){let o=this.gl;t.op==="clear"?(o.bindFramebuffer(o.FRAMEBUFFER,this.bufs[t.write].fbo),o.clearColor(...this.bg),o.clear(o.COLOR_BUFFER_BIT)):t.op==="layer"?this.layerPass(t):t.op==="effect"?this.effectPass(t,r):t.op==="composite"?this.compositePass(t):this.present(t)}layerPass(t){let r=this.gl,o=this.layerP,n=this.spec.layers[t.layer],a=this.slots[t.layer];a.src.refresh(),a.mask?.refresh(),r.useProgram(o.p),this.res(o),wt(r,o,"",a.src,yt(a.src,this.cv,n.sizing),0),r.uniform1i(o.loc("u_hasMask"),n.mask?1:0),n.mask&&a.mask?(wt(r,o,"m",a.mask,yt(a.mask,this.cv,n.mask.sizing),1),r.uniform1i(o.loc("u_luma"),n.mask.mode==="luma"?1:0),r.uniform1i(o.loc("u_invert"),n.mask.invert?1:0)):D(r,1,null),this.out(t.write)}effectProg(t){return this.fxP.has(t)||this.fxP.set(t,Q(this.gl,J,ft(S(t)))),this.fxP.get(t)}effectPass(t,r){let o=this.gl,n=this.spec.layers[t.layer].effects[t.effect],a=Z(S(n.id),n.params);if(!a.ok)throw new Error(a.reason);let i=this.effectProg(n.id);o.useProgram(i.p),this.res(i),o.uniform1f(i.loc("u_time"),r),o.uniform1i(i.loc("u_pass"),t.pass);for(let[s,c]of Object.entries(a.values))ao(o,i,s,c);o.uniform1i(i.loc("u_tex"),0),D(o,0,this.bufs[t.read].tex),this.out(t.write)}compositePass(t){let r=this.gl,o=this.compP,n=this.spec.layers[t.layer];r.useProgram(o.p),this.res(o),r.uniform1i(o.loc("u_mode"),ye(n.blend??"normal")),r.uniform1f(o.loc("u_opacity"),n.opacity??1),r.uniform1i(o.loc("u_base"),0),r.uniform1i(o.loc("u_top"),1),D(r,0,this.bufs[t.read].tex),D(r,1,this.bufs[t.top].tex),this.out(t.write)}present(t){let r=this.gl,o=this.presentP;r.useProgram(o.p),this.res(o),r.uniform1i(o.loc("u_tex"),0),D(r,0,this.bufs[t.read].tex),this.out(null)}};function Ae(e,t){return new Re(e,t)}var io={normal:"source-over",multiply:"multiply",screen:"screen",overlay:"overlay",darken:"darken",lighten:"lighten","color-dodge":"color-dodge","color-burn":"color-burn","hard-light":"hard-light","soft-light":"soft-light",difference:"difference",exclusion:"exclusion",add:"lighter"};function so(e){let t=document.createElement("canvas");return t.width=e.w,t.height=e.h,t}function _t(e,t,r){let o=so(r),n=o.getContext("2d");if(e.kind==="solid"){let u=g(e.colour)??[0,0,0,0],l=G(r,r,t);return n.save(),n.translate(l.cx,l.cy),n.rotate(l.rot),n.fillStyle=`rgba(${u[0]*255},${u[1]*255},${u[2]*255},${u[3]})`,n.fillRect(-l.w/2,-l.h/2,l.w,l.h),n.restore(),o}let a=e.kind==="text"?Se(e):e.kind==="video"?e.video:e.image,i=a.videoWidth||a.width,s=a.videoHeight||a.height,c=G({w:i,h:s},r,t);return n.save(),n.translate(c.cx,c.cy),n.rotate(c.rot),n.drawImage(a,-c.w/2,-c.h/2,c.w,c.h),n.restore(),o}function co(e,t,r){let o=t.mask,n=_t(o.source,o.sizing,r),a=n.getContext("2d"),i=a.getImageData(0,0,r.w,r.h),s=i.data;for(let u=0;u<s.length;u+=4){let l=s[u]*.2126+s[u+1]*.7152+s[u+2]*.0722,f=o.mode==="luma"?l/255*s[u+3]:s[u+3];s[u+3]=o.invert?255-f:f}a.putImageData(i,0,0);let c=e.getContext("2d");c.globalCompositeOperation="destination-in",c.drawImage(n,0,0)}function Et(e,t){let r={w:t.width,h:t.height};e.width=r.w,e.height=r.h;let o=e.getContext("2d");o.clearRect(0,0,r.w,r.h);let n=t.background??"#000000";n!=="transparent"&&(o.fillStyle=n,o.fillRect(0,0,r.w,r.h));for(let a of t.layers){if(a.visible===!1)continue;let i=_t(a.source,a.sizing,r);a.mask&&co(i,a,r),o.globalAlpha=a.opacity??1,o.globalCompositeOperation=io[a.blend??"normal"],o.drawImage(i,0,0)}o.globalAlpha=1,o.globalCompositeOperation="source-over"}var uo="; effects are not drawn in a still",lo="WebGL2 is not available",Te=e=>{e?.getExtension("WEBGL_lose_context")?.loseContext()};function fo(e,t){let r=null;try{return r=e.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1}),r?{r:Ae(r,t),gl:r}:{why:lo}}catch(o){return Te(r),{why:`WebGL2 failed: ${o.message}`}}}function mo(e){if(e.getContext("2d")!==null)return e;let t=document.createElement("canvas");for(let r of Array.from(e.attributes))t.setAttribute(r.name,r.value);return e.replaceWith(t),Te(e.getContext("webgl2")??e.getContext("webgl")),t}function po(e,t,r){let o=mo(e.canvas),n=t.layers.some(a=>a.effects?.length);return e.mode="still",e.canvas=o,e.reason=r+(n?uo:""),e.draw=()=>Et(o,t),e.draw(0),e}function Le(e,t,r={}){let o=Me(t),n=0,a=0,i={mode:"refused",reason:null,canvas:e,draw:()=>{},passes:()=>n,play(){let c=u=>{i.draw(u/1e3),a=requestAnimationFrame(c)};i.stop(),a=requestAnimationFrame(c)},stop(){a&&cancelAnimationFrame(a),a=0},dispose(){i.stop(),i.draw=()=>{}}};if(!o.ok)return{...i,reason:o.reason};e.width=t.width,e.height=t.height;let s=r.forceStill?{why:"WebGL2 was switched off"}:fo(e,t);return"why"in s?po(i,t,s.why):(i.mode="webgl",i.draw=c=>{n=s.r.draw(c)},i.dispose=()=>{i.stop(),i.draw=()=>{},s.r.dispose(),Te(s.gl)},i)}var Mt=(e,t,r={})=>({type:"string",default:e,description:t,...r}),Pe=(e,t,r,o)=>({type:"number",default:e,minimum:t,maximum:r,description:o});var St=(e,t,r)=>({type:"string",default:e,enum:t,description:r}),kt=e=>({type:"object",properties:e,additionalProperties:!1}),ho="^#[0-9a-fA-F]{6}$",bo="@payroll/marketing-layer-stack",vo=[{id:"layer-stack",package:bo,family:"layers",kind:"mount",mount:"mountStack",what:"Layers of picture, video, text or colour laid over one canvas with blend modes, masks and effect passes.",props:kt({width:Pe(1280,64,4096,"Canvas width in pixels"),height:Pe(720,64,4096,"Canvas height in pixels"),layers:{type:"array",minItems:1,maxItems:16,description:"Bottom to top; effects come from fx blocks",default:[{id:"base",kind:"solid",colour:"#10151c",blend:"normal",opacity:1}],items:kt({id:Mt("layer","Unique layer name"),kind:St("solid",["image","video","text","solid"],"What the layer holds"),colour:Mt("#10151c","Fill for a solid",{pattern:ho}),blend:St("normal",F,"Blend mode"),opacity:Pe(1,0,1,"Layer opacity")})}}),budget:{gzipBytes:9e3,frameMs:8},reducedMotion:"One composed still; animated effects hold a frame.",rtl:{supported:!0,how:"Text layers shape Arabic by the font."},fallback:"A flat <img> of the composed still under the canvas.",needs:["picture"]}];var Rt={decay:.9,zoom:1.01,rotate:1.5,driftX:0,driftY:0,shift:0,inject:.35,base:0,colour:"#ffffff",radius:.05,strength:1};var W=8,go={decay:[0,.995],zoom:[.9,1.1],rotate:[-10,10],driftX:[-.05,.05],driftY:[-.05,.05],shift:[-30,30],inject:[0,1],base:[0,1],radius:[.005,.3],strength:[0,1]};function Ce(e){for(let[t,[r,o]]of Object.entries(go)){let n=e[t];if(!Number.isFinite(n)||n<r||n>o)return`feedback ${t} ${n} is outside ${r} to ${o}`}return g(e.colour)?null:"feedback colour is not hex"}function At(e){return e.length>W?`at most ${W} segments`:e.every(r=>[r.x0,r.y0,r.x1,r.y1].every(o=>Number.isFinite(o)))?null:"a segment has a point that is not a number"}var le=e=>Math.min(1,Math.max(0,e));function xo(e,t){let r=t*Math.PI/180,o=Math.cos(r),n=Math.sin(r),a=1/Math.sqrt(3),i=(e[0]+e[1]+e[2])*a,s=[a*(e[2]-e[1]),a*(e[0]-e[2]),a*(e[1]-e[0])];return[0,1,2].map(c=>le(e[c]*o+s[c]*n+a*i*(1-o)))}var fe=class{constructor(t,r){this.w=t;this.h=r;this.s=new Float32Array(t*r*3)}w;h;s;reset(){this.s.fill(0)}read(t,r,o,n){if(n[0]=n[1]=n[2]=0,r<0||r>1||o<0||o>1)return;let a=r*this.w-.5,i=(1-o)*this.h-.5,s=Math.floor(a),c=Math.floor(i),u=a-s,l=i-c;for(let[f,m,d]of[[0,0,(1-u)*(1-l)],[1,0,u*(1-l)],[0,1,(1-u)*l],[1,1,u*l]]){let h=Math.min(this.w-1,Math.max(0,s+f)),w=(Math.min(this.h-1,Math.max(0,c+m))*this.w+h)*3;for(let M=0;M<3;M++)n[M]+=t[w+M]*d}}step(t,r,o){let{w:n,h:a}=this,i=n/a,s=this.s.slice(),c=g(o.colour)??[1,1,1,1],u=o.rotate*Math.PI/180,l=[0,0,0];for(let f=0;f<a;f++)for(let m=0;m<n;m++){let d=(m+.5)/n,h=1-(f+.5)/a,x=(d-.5)*i,w=h-.5,M=(x*Math.cos(u)+w*Math.sin(u))/o.zoom,$=(-x*Math.sin(u)+w*Math.cos(u))/o.zoom;this.read(s,M/i+.5-o.driftX,$+.5-o.driftY,l);let X=xo(l.map(_=>_*o.decay),o.shift),oe=yo(d*i,h,r,i,o),C=(f*n+m)*3;for(let _=0;_<3;_++){let V=le((t?t[C+_]*o.inject:0)+c[_]*oe);this.s[C+_]=1-(1-X[_])*(1-V)}}}frame(t,r){let o=new Uint8ClampedArray(this.w*this.h*4);for(let n=0;n<this.w*this.h;n++){for(let a=0;a<3;a++){let i=t?t[n*3+a]*r.base:0;o[n*4+a]=Math.round((1-(1-i)*(1-this.s[n*3+a]))*255)}o[n*4+3]=255}return o}};function yo(e,t,r,o,n){let a=0;for(let i of r){let s=i.x0*o,c=i.y0,u=i.x1*o,l=i.y1,f=u-s,m=l-c,d=f*f+m*m,h=d>0?le(((e-s)*f+(t-c)*m)/d):0,x=Math.hypot(e-s-f*h,t-c-m*h);a+=n.strength*Math.exp(-((x/n.radius)**2))}return le(a)}var Lt=`#version 300 es
precision highp float;
`,wo=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`,_o=Lt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res, u_drift;
uniform float u_decay, u_zoom, u_rot, u_inject, u_shift, u_radius, u_str;
uniform vec3 u_col;
uniform vec4 u_seg[${W}];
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
  for (int i = 0; i < ${W}; i++) {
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
}`,Eo=Lt+`
uniform sampler2D u_prev, u_src;
uniform vec2 u_res;
uniform float u_base;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 b = texture(u_src, uv).rgb * u_base;
  o = vec4(1. - (1. - b) * (1. - texture(u_prev, uv).rgb), 1.);
}`;function Tt(e,t){let r=e.createProgram();for(let[o,n]of[[e.VERTEX_SHADER,wo],[e.FRAGMENT_SHADER,t]]){let a=e.createShader(o);if(e.shaderSource(a,n),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(`shader failed: ${e.getShaderInfoLog(a)??""}`);e.attachShader(r,a)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(r)??""}`);return{p:r,loc:o=>e.getUniformLocation(r,o)}}function Fe(e,t,r,o){let n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n);for(let[a,i]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,a,i);return o&&e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,r,0,e.RGBA,e.HALF_FLOAT,null),n}var me=class{constructor(t,r,o){this.canvas=t;this.w=r;this.h=o;let n=t.getContext("webgl2",{preserveDrawingBuffer:!0});if(!n)throw new Error("WebGL2 is not available");if(!n.getExtension("EXT_color_buffer_float"))throw new Error("float render targets are not available");this.gl=n,this.step=Tt(n,_o),this.show=Tt(n,Eo),this.t=[Fe(n,r,o,!0),Fe(n,r,o,!0)],this.f=this.t.map(a=>{let i=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,i),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,a,0),i}),this.srcTex=Fe(n,1,1,!1),this.setSource(null),this.reset()}canvas;w;h;gl;step;show;t;f;srcTex;cur=0;reset(){let t=this.gl;for(let r of this.f)t.bindFramebuffer(t.FRAMEBUFFER,r),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)}setSource(t){let r=this.gl;r.bindTexture(r.TEXTURE_2D,this.srcTex),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),t?r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t):r.texImage2D(r.TEXTURE_2D,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1)}bind(t,r){let o=this.gl;o.useProgram(t.p),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,r),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,this.srcTex),o.uniform1i(t.loc("u_prev"),0),o.uniform1i(t.loc("u_src"),1),o.uniform2f(t.loc("u_res"),this.w,this.h)}frame(t,r){let o=this.gl,n=this.step,a=1-this.cur;o.viewport(0,0,this.w,this.h),o.bindFramebuffer(o.FRAMEBUFFER,this.f[a]),this.bind(n,this.t[this.cur]);let i=g(r.colour)??[1,1,1,1];o.uniform1f(n.loc("u_decay"),r.decay),o.uniform1f(n.loc("u_zoom"),r.zoom),o.uniform1f(n.loc("u_rot"),r.rotate*Math.PI/180),o.uniform1f(n.loc("u_shift"),r.shift*Math.PI/180),o.uniform1f(n.loc("u_inject"),r.inject),o.uniform1f(n.loc("u_radius"),r.radius),o.uniform1f(n.loc("u_str"),r.strength),o.uniform2f(n.loc("u_drift"),r.driftX,r.driftY),o.uniform3f(n.loc("u_col"),i[0],i[1],i[2]),o.uniform1i(n.loc("u_n"),t.length);let s=new Float32Array(W*4);t.forEach((c,u)=>s.set([c.x0,c.y0,c.x1,c.y1],u*4)),o.uniform4fv(n.loc("u_seg"),s),o.drawArrays(o.TRIANGLES,0,3),this.cur=a,o.bindFramebuffer(o.FRAMEBUFFER,null),this.bind(this.show,this.t[a]),o.uniform1f(this.show.loc("u_base"),r.base),o.drawArrays(o.TRIANGLES,0,3)}read(){let t=this.gl,r=new Uint8Array(this.w*this.h*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,this.w,this.h,t.RGBA,t.UNSIGNED_BYTE,r);let o=new Uint8ClampedArray(r.length),n=this.w*4;for(let a=0;a<this.h;a++)o.set(r.subarray((this.h-1-a)*n,(this.h-a)*n),a*n);return o}};var Ie=2048;function Pt(e,t,r){if(!e)return null;let o=document.createElement("canvas");o.width=t,o.height=r;let n=o.getContext("2d");n.drawImage(e,0,0,t,r);let a=n.getImageData(0,0,t,r).data,i=new Float32Array(t*r*3);for(let s=0;s<t*r;s++)for(let c=0;c<3;c++)i[s*3+c]=a[s*4+c]/255;return i}function Mo(e,t){let r=()=>{};return{canvas:e,mode:"refused",reason:t,step:r,reset:r,setParams:()=>t,setSource:r,read:()=>new Uint8ClampedArray(0)}}function So(e,t){let{width:r,height:o}=e;return!Number.isInteger(r)||!Number.isInteger(o)||r<1||o<1||r>Ie||o>Ie?`size ${r} x ${o} is outside 1 to ${Ie}`:Ce(t)}function ko(e,t){let{width:r,height:o}=t,n=null,a=t.forceCpu?"the CPU engine was asked for":null;try{t.forceCpu||(n=new me(e,r,o))}catch(s){a=s.message}let i=e;return!n&&!e.getContext("2d")&&(i=document.createElement("canvas"),i.width=r,i.height=o,e.replaceWith(i)),{gpu:n,why:a,shown:i}}function Ct(e,t){let{width:r,height:o}=t,n={...Rt,...t.params},a=So(t,n);if(a)return Mo(e,a);e.width=r,e.height=o;let{gpu:i,why:s,shown:c}=ko(e,t),u=new fe(r,o),l=Pt(t.source??null,r,o);i?.setSource(t.source??null);let f=m=>{u.step(l,m,n);let d=new Uint8ClampedArray(u.frame(l,n));c.getContext("2d").putImageData(new ImageData(d,r,o),0,0)};return{canvas:c,mode:i?"webgl":"cpu",reason:i?null:s,step(m=[]){let d=At(m);if(d)throw new Error(d);i?i.frame(m,n):f(m)},setParams(m){let d={...n,...m},h=Ce(d);return h||(n=d),h},setSource(m){l=Pt(m,r,o),i?.setSource(m)},reset(){u.reset(),i?.reset()},read:()=>i?i.read():c.getContext("2d").getImageData(0,0,r,o).data}}var Ft=async(e,t,r)=>{let o=await A(e);if(r.reducedMotion)return;let n=T(e,o),{width:a,height:i}=ie(e,640,1),s=Ct(n,{width:a,height:i,source:o,params:{decay:t.decay,zoom:t.zoom,rotate:t.rotate,inject:t.inject,colour:t.colour,radius:t.radius}});if(s.mode==="refused")throw L(o,n),new Error(s.reason??"refused");s.canvas!==n&&(s.canvas.style.cssText=n.style.cssText);let c=null,u=null,l=0,f=x=>{let w=e.getBoundingClientRect();return{x:(x.clientX-w.left)/w.width,y:1-(x.clientY-w.top)/w.height}},m=x=>{u=f(x)},d=()=>{c=u=null};e.addEventListener("pointermove",m),e.addEventListener("pointerleave",d);let h=()=>{let x=c&&u?[{x0:c.x,y0:c.y,x1:u.x,y1:u.y}]:[];c=u,s.step(x),l=requestAnimationFrame(h)};return l=requestAnimationFrame(h),{dispose(){cancelAnimationFrame(l),e.removeEventListener("pointermove",m),e.removeEventListener("pointerleave",d)}}};var b=(e,t,r,o)=>({key:e,kind:"float",default:t,min:r,max:o}),te=(e,t,r)=>({key:e,kind:"vec2",default:[t,r]}),E=`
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
`;var pe=16,H=[0,1,2,2,3],De=96,de=12,Ro={cost:{passes:2,taps:2*(2*pe+1)},effect:{id:"gaussian-blur",label:"Gaussian blur",passes:2,params:[b("radius",12,0,48)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (u_radius / ${pe}.) / u_res;
  float k = 3. / ${pe}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${pe}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + d * float(i)) + pm(uv - d * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}`}},Ao={cost:{passes:H.length,taps:4*H.length},effect:{id:"fast-blur",label:"Fast blur",passes:H.length,params:[b("radius",12,0,64)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float k[${H.length}] = float[${H.length}](${H.map(e=>`${e}.`).join(", ")});
  vec2 d = vec2((k[u_pass] + .5) * u_radius / 15.7) / u_res;
  return unpm((pm(uv + d) + pm(uv - d)
    + pm(uv + vec2(d.x, -d.y)) + pm(uv + vec2(-d.x, d.y))) * .25);
}`}},To={cost:{passes:1,taps:De},effect:{id:"bokeh-blur",label:"Bokeh blur",params:[b("radius",14,0,48),b("highlights",3,0,8)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float j = ign(uv * u_res) * 6.2831853;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 0; i < ${De}; i++) {
    float a = float(i) * 2.399963 + j;
    float r = u_radius * sqrt((float(i) + .5) / ${De}.);
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float w = 1. + u_highlights * pow(luma(t.rgb), 4.);
    s += vec4(t.rgb * t.a, t.a) * w;
    ws += w;
  }
  return unpm(s / ws);
}`}},Lo={cost:{passes:2,taps:2*(2*de+1)},effect:{id:"progressive-blur",label:"Progressive blur",passes:2,params:[b("radius",24,0,48),b("position",.5,0,1),b("band",.12,0,.5),b("falloff",.3,.02,1),b("angle",0,-90,90)],glsl:E+`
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
}`}},It=[Ro,Ao,To,Lo];var N=64,Po={cost:{passes:1,taps:N},effect:{id:"radial-blur",label:"Radial (spin) blur",params:[b("angle",14,0,90),te("centre",.5,.5)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  float arc = radians(u_angle);
  int n = int(clamp(length(q) * arc / 2.5, 1., ${N}.));
  if (u_angle < .01 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${N}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n) - .5;
    s += pm((o + rot2(q, t * arc)) / u_res);
  }
  return unpm(s / float(n));
}`}},Co={cost:{passes:1,taps:N},effect:{id:"zoom-blur",label:"Zoom blur",params:[b("strength",.25,0,1),te("centre",.5,.5)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  int n = int(clamp(length(q) * u_strength / 2.5, 1., ${N}.));
  if (u_strength < .001 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${N}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n);
    s += pm((o + q * (1. - u_strength * t)) / u_res);
  }
  return unpm(s / float(n));
}`}},Dt=[Po,Co];var re=96,zt=3,Bt=E+`
vec4 gather(vec2 uv, float radius, float thr) {
  float j = ign(uv * u_res) * 6.2831853;
  vec4 g = vec4(0.);
  for (int i = 0; i < ${re}; i++) {
    float u = (float(i) + .5) / ${re}.;
    float r = radius * sqrt(-log(1. - u * (1. - exp(-${zt}.))) / ${zt}.);
    float a = float(i) * 2.399963 + j;
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float k = clamp((luma(t.rgb) - thr) / max(1. - thr, .05), 0., 1.);
    g += vec4(t.rgb * t.a, t.a) * k;
  }
  return g / ${re}.;
}
vec4 screenOn(vec4 c, vec4 g) {
  vec4 p = vec4(c.rgb * c.a, c.a);
  return unpm(1. - (1. - p) * (1. - clamp(g, 0., 1.)));
}
`,Fo=[b("threshold",.7,0,1),b("intensity",2,0,10)],Io={cost:{passes:1,taps:re+1},effect:{id:"bloom",label:"Bloom",params:[b("radius",24,1,128),...Fo],glsl:Bt+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  return screenOn(c, gather(uv, u_radius, u_threshold) * u_intensity);
}`}},Do={cost:{passes:1,taps:re+1},effect:{id:"halation",label:"Halation",params:[b("radius",40,1,128),{key:"tint",kind:"colour",default:"#ff4a1a"},b("threshold",.72,0,1),b("intensity",2.5,0,10)],glsl:Bt+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  vec4 g = gather(uv, u_radius, u_threshold);
  float e = luma(g.rgb) * u_intensity;
  return screenOn(c, vec4(u_tint * e, g.a * u_intensity));
}`}},$t=[Io,Do];var ze=9,Ut={cost:{passes:1,taps:ze},effect:{id:"chromatic-aberration",label:"Chromatic aberration",params:[b("amount",8,0,64),b("radial",1,0,1),b("angle",0,-180,180),te("centre",.5,.5)],glsl:E+`
vec4 fx(vec4 c, vec2 uv) {
  if (u_amount < .01) return c;
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  vec2 fixd = vec2(cos(radians(u_angle)), sin(radians(u_angle)));
  vec2 off = mix(fixd, q / (.5 * length(u_res)), u_radial) * u_amount;
  vec3 s = vec3(0.), w = vec3(0.), al = vec3(0.);
  for (int i = 0; i < ${ze}; i++) {
    float t = float(i) / ${ze-1}. * 2. - 1.;
    vec4 p = pm(uv + off * t / u_res);
    vec3 k = vec3(smoothstep(-.4, .9, t), exp(-3. * t * t),
      (1.-smoothstep(-.9,.4, t)));
    s += p.rgb * k; al += p.a * k; w += k;
  }
  s /= w; al /= w;
  float a = max(al.r, max(al.g, al.b));
  return a > .0001 ? vec4(clamp(s / a, 0., 1.), a) : vec4(0.);
}`}};var Gt=[...It,...Dt,...$t,Ut],zo=Gt.map(e=>e.effect.id);function Ot(){O();for(let e of Gt)S(e.effect.id)||I(e.effect);return zo}var q="float a = u_res.x / u_res.y;",Be=e=>`vec2 d = vec2((uv.x - ${e}.x) * a, uv.y - ${e}.y);`,Wt=e=>`px(vec2(d.x / a + ${e}.x, d.y + ${e}.y))`,Bo=e=>`vec2(d.x / a + ${e}.x, d.y + ${e}.y)`,Ht=`vec4 fx(vec4 c, vec2 uv) {
  ${q}
  ${Be("u_centre")}
  float t = clamp(1. - length(d) / u_radius, 0., 1.);
  float g = u_strength * t * t, s = sin(g), k = cos(g);
  d = vec2(d.x * k - d.y * s, d.x * s + d.y * k);
  return ${Wt("u_centre")};
}`,Nt=`vec4 fx(vec4 c, vec2 uv) {
  ${q}
  ${Be("u_centre")}
  vec2 m;
  if (u_unwrap >= .5) {
    float th = (uv.x - .5) * 6.283185307179586, r = uv.y * .5;
    d = vec2(r * sin(th), r * cos(th));
    m = ${Bo("u_centre")};
  } else {
    m = vec2(atan(d.x, d.y) / 6.283185307179586 + .5, length(d) / .5);
  }
  return px(uv + (m - uv) * u_amount);
}`,qt=`vec4 fx(vec4 c, vec2 uv) {
  ${q}
  ${Be("u_centre")}
  float g = radians(u_angle);
  vec2 ax = vec2(cos(g), sin(g)), pe = vec2(-ax.y, ax.x);
  float across = dot(d, pe);
  float w = exp(-pow(across / u_width, 2.));
  float l = dot(d, ax) / (1. + u_amount * w);
  d = ax * l + pe * across;
  return ${Wt("u_centre")};
}`,Xt=`vec4 fx(vec4 c, vec2 uv) {
  ${q}
  float x = uv.x * a, y = uv.y, k = u_scale * 6.283185307179586;
  float t = u_time * u_speed;
  float ox = sin(y * k + t) + .5 * sin(y * k * 2.1 - t * 1.7 + 1.3);
  float oy = cos(x * k * 1.13 + t * 1.3)
    + .5 * cos(x * k * 2.3 + t * .9 + 2.1);
  return px(vec2(uv.x + ox * u_amount / a, uv.y + oy * u_amount));
}`,Vt=`vec4 fx(vec4 c, vec2 uv) {
  ${q}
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
}`,jt=`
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
  ${q}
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
}`;var v=(e,t,r,o)=>({key:e,kind:"float",default:t,min:r,max:o}),he={key:"centre",kind:"vec2",default:[.5,.5]},Yt=[{id:"distort-liquify",label:"Liquify",glsl:Xt,params:[v("amount",.03,0,.2),v("scale",3,.5,12),v("speed",.6,-4,4)]},{id:"distort-swirl",label:"Swirl",glsl:Ht,params:[he,v("radius",.5,.05,1.5),v("strength",4,-12,12)]},{id:"distort-polar",label:"Polar",glsl:Nt,params:[he,v("amount",1,0,1),v("unwrap",0,0,1)]},{id:"distort-stretch",label:"Stretch",glsl:qt,params:[he,v("angle",0,-180,180),v("amount",2.5,-.9,8),v("width",.12,.02,1)]},{id:"distort-flow",label:"Flow field",glsl:Vt,params:[v("amount",.05,0,.3),v("scale",2,.5,8),v("speed",.5,-4,4),v("smear",.6,0,1)]},{id:"distort-shatter",label:"Shatter",glsl:jt,params:[he,v("cells",9,2,40),v("amount",.5,0,1),v("spin",.5,0,1),v("shade",.35,0,1)]}];function Kt(){for(let e of Yt)S(e.id)||I(e);return Yt.map(e=>e.id)}var Zt=e=>async(t,r,o)=>{let n=await A(t);e();let a=T(t,n),{width:i,height:s}=ie(t,1280,1.5),c=Le(a,{width:i,height:s,layers:[{id:"picture",source:{kind:"image",image:n},sizing:{fit:"cover"},effects:[{id:r.effect,params:r.params??{}}]}]});if(c.mode!=="webgl")throw c.dispose(),L(n,c.canvas),new Error(c.reason??"the stack did not mount");return o.reducedMotion?c.draw(0):c.play(),{dispose:()=>c.dispose()}},Jt=Zt(Ot),Qt=Zt(Kt);var k=(e,t=0,r=1)=>e<t?t:e>r?r:e;function Ue(e){let t=new Uint8ClampedArray(new ArrayBuffer(e.data.length));for(let r=0;r<t.length;r++)t[r]=Math.round(k(e.data[r]??0)*255);return t}function $o(e,t,r){let o=t*e.width-.5,n=r*e.height-.5,a=Math.floor(o),i=Math.floor(n),s=u=>k(u,0,e.width-1),c=u=>k(u,0,e.height-1);return{fx:o-a,fy:n-i,i00:c(i)*e.width+s(a),i10:c(i)*e.width+s(a+1),i01:c(i+1)*e.width+s(a),i11:c(i+1)*e.width+s(a+1)}}var $e=(e,t,r)=>e+(t-e)*r;function Ge(e,t,r){let o=$o(e,t,r),n=e.data;return[0,1,2,3].map(a=>$e($e(n[o.i00*4+a],n[o.i10*4+a],o.fx),$e(n[o.i01*4+a],n[o.i11*4+a],o.fx),o.fy))}var Uo={heightScale:.12,strength:.05,focus:.5,bump:1,reach:.4,soft:.25,ambient:.3},Oe=16,tr=.75,We=e=>({...Uo,...e});var Go=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function rr(e,t,r){if(e.kind==="point"){let a=[e.x-t[0],e.y*r-t[1],e.z-t[2]];return{dir:Go(a),dist:Math.hypot(...a)}}let o=e.angle*Math.PI/180,n=e.elevation*Math.PI/180;return{dir:[Math.cos(o)*Math.cos(n),Math.sin(o)*Math.cos(n),Math.sin(n)],dist:0}}var He=16;var P=3,or=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,nr=`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uSize;
uniform vec2 uDepthSize;
uniform vec2 uPointer;
uniform float uHs, uStrength, uFocus, uBump, uReach, uSoft, uAmbient;
uniform float uAspect;
uniform int uCount;
uniform int uKind[${P}];
uniform vec3 uPos[${P}];
uniform vec3 uCol[${P}];
uniform vec4 uPar[${P}];
out vec4 outColour;

float dep(vec2 q) { return texture(uDepth, q).r; }

vec2 layerUv(vec2 uv, float layer) {
  return uv - uPointer * uStrength * (layer - uFocus);
}

vec2 parallax(vec2 uv) {
  float prev = 1.0, gap = 0.0;
  for (int i = 0; i < ${He}; i++) {
    float layer = 1.0 - float(i) / ${(He-1).toFixed(1)};
    vec2 p = layerUv(uv, layer);
    float over = dep(p) - layer;
    if (over >= 0.0) {
      if (i == 0) return p;
      return layerUv(uv, prev + (layer - prev) * gap / (gap + over));
    }
    prev = layer; gap = -over;
  }
  return layerUv(uv, 0.0);
}

vec3 normalAt(vec2 uv) {
  float gain = uHs * uBump * uDepthSize.x / 2.0;
  vec2 du = vec2(1.0 / uDepthSize.x, 0.0);
  vec2 dv = vec2(0.0, 1.0 / uDepthSize.y);
  float gx = (dep(uv + du) - dep(uv - du)) * gain;
  float gy = (dep(uv + dv) - dep(uv - dv)) * gain;
  return normalize(vec3(-gx, -gy, 1.0));
}

float bars(float f, float bar) {
  float edge = min(f, 1.0 - f), half_ = bar * 0.5;
  return smoothstep(half_ - 0.02, half_ + 0.02, edge);
}

float windowMask(vec3 dir, vec2 uv, float h, vec4 par) {
  if (par.z <= 0.0) return 1.0;
  float t = (${tr.toFixed(4)} - h) / dir.z;
  float u = uv.x + dir.x * t, v = uv.y + dir.y * t / uAspect;
  return bars(fract(u * par.x), par.z) * bars(fract(v * par.y), par.z);
}

float shadowAt(vec2 uv, float h0, vec3 dir) {
  float hl = length(dir.xy);
  if (hl < 1e-4) return 1.0;
  vec2 hd = dir.xy / hl;
  float slope = dir.z / hl, band = max(uSoft * uHs, 1e-4), vis = 1.0;
  for (int i = 1; i <= ${Oe}; i++) {
    float t = uReach * float(i) / ${Oe.toFixed(1)};
    vec2 q = vec2(uv.x + hd.x * t, uv.y + hd.y * t / uAspect);
    if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) break;
    float ground = dep(q) * uHs;
    vis = min(vis, clamp(1.0 + (h0 + slope * t - ground) / band, 0.0, 1.0));
  }
  return vis;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = parallax(uv);
  vec4 c = texture(uImage, p);
  vec3 n = normalAt(p);
  float h = dep(p) * uHs;
  vec3 sum = vec3(uAmbient);
  for (int i = 0; i < ${P}; i++) {
    if (i >= uCount) break;
    vec3 dir = uPos[i];
    float dist = 0.0;
    if (uKind[i] == 0) {
      vec3 v = uPos[i] - vec3(p.x, p.y * uAspect, h);
      dist = length(v); dir = v / dist;
    }
    float facing = max(dot(n, dir), 0.0);
    if (facing == 0.0) continue;
    float reach = uKind[i] == 0 ? 1.0 / (1.0 + pow(dist / uPar[i].x, 2.0))
      : windowMask(dir, p, h, uPar[i]);
    sum += uCol[i] * (facing * reach * shadowAt(p, h, dir));
  }
  outColour = vec4(clamp(c.rgb * sum, 0.0, 1.0), c.a);
}`;function ar(e,t){let r=e.slice(0,P),o={count:r.length,kind:new Int32Array(P),pos:new Float32Array(P*3),col:new Float32Array(P*3),par:new Float32Array(P*4)};return r.forEach((n,a)=>{o.kind[a]=n.kind==="point"?0:1;let i=n.kind==="point"?[n.x,n.y*t,n.z]:rr(n,[0,0,0],t).dir;o.pos.set(i,a*3),o.col.set(n.colour.map(s=>s*n.intensity),a*3),o.par.set(n.kind==="point"?[n.radius,0,0,0]:[n.cols,n.rows,n.bar,0],a*4)}),o}var ir=e=>{let t=We(e);return{uHs:t.heightScale,uStrength:t.strength,uFocus:t.focus,uBump:t.bump,uReach:t.reach,uSoft:t.soft,uAmbient:t.ambient}};function Oo(e){let t=(o,n)=>{let a=e.createShader(o);if(e.shaderSource(a,n),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(a)??"shader failed");return a},r=e.createProgram();if(e.attachShader(r,t(e.VERTEX_SHADER,or)),e.attachShader(r,t(e.FRAGMENT_SHADER,nr)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r)??"link failed");return r}function sr(e,t,r,o,n,a,i,s){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,e.createTexture());for(let[c,u]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,c,u);e.texImage2D(e.TEXTURE_2D,0,n,r,o,0,a,i,s)}function Wo(e,t){e.width=t.width,e.height=t.height,e.getContext("2d")?.putImageData(new ImageData(Ue(t),t.width,t.height),0,0);let o=()=>{};return{mode:"still",setPointer:o,setLights:o,setSettings:o,stop:o}}function cr(e,t,r,o){let n=e.getContext("webgl2",{preserveDrawingBuffer:!0,premultipliedAlpha:!1});if(!n)return Wo(e,t);e.width=t.width,e.height=t.height;let a=Oo(n);n.useProgram(a),n.viewport(0,0,t.width,t.height);let i=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,i),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let s=n.getAttribLocation(a,"aPos");n.enableVertexAttribArray(s),n.vertexAttribPointer(s,2,n.FLOAT,!1,0,0),sr(n,0,t.width,t.height,n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,Ue(t)),sr(n,1,r.width,r.height,n.R16F,n.RED,n.FLOAT,r.data);let c=f=>n.getUniformLocation(a,f);n.uniform1i(c("uImage"),0),n.uniform1i(c("uDepth"),1),n.uniform2f(c("uSize"),t.width,t.height),n.uniform2f(c("uDepthSize"),r.width,r.height),n.uniform1f(c("uAspect"),t.height/t.width);let u={pointer:{x:0,y:0},...o},l=()=>{for(let[m,d]of Object.entries(ir(u)))n.uniform1f(c(m),d);n.uniform2f(c("uPointer"),k(u.pointer.x,-1,1),k(u.pointer.y,-1,1));let f=ar(u.lights,t.height/t.width);n.uniform1i(c("uCount"),f.count),n.uniform1iv(c("uKind[0]"),f.kind),n.uniform3fv(c("uPos[0]"),f.pos),n.uniform3fv(c("uCol[0]"),f.col),n.uniform4fv(c("uPar[0]"),f.par),n.drawArrays(n.TRIANGLES,0,3)};return l(),{mode:"webgl2",setPointer(f){u={...u,pointer:f},l()},setLights(f){u={...u,lights:f},l()},setSettings(f){u={...u,...f},l()},stop(){n.getExtension("WEBGL_lose_context")?.loseContext()}}}function ur(e,t,r={}){if(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return()=>{};let o=r.ease??.18,n={x:0,y:0},a={x:0,y:0},i=0,s=()=>{a={x:a.x+(n.x-a.x)*o,y:a.y+(n.y-a.y)*o},t.setPointer(a),i=Math.abs(n.x-a.x)+Math.abs(n.y-a.y)>.002?requestAnimationFrame(s):0},c=u=>{let l=e.getBoundingClientRect();n={x:(u.clientX-l.left)/l.width*2-1,y:(u.clientY-l.top)/l.height*2-1},i||(i=requestAnimationFrame(s))};return e.addEventListener("pointermove",c),()=>{e.removeEventListener("pointermove",c),i&&cancelAnimationFrame(i)}}var Ho=(e,t,r)=>{let o=Ge(e,t,r);return o[0]*.2126+o[1]*.7152+o[2]*.0722},lr={id:"stand-in-centre-low",standIn:!0,async run(e){let{width:t,height:r}=e,o=new Float32Array(t*r);for(let n=0;n<r;n++)for(let a=0;a<t;a++){let i=(a+.5)/t,s=(n+.5)/r,c=1-Math.hypot((i-.5)/.5,(s-.55)/.55);o[n*t+a]=k(.5*k(c)+.2*Ho(e,i,s)+.3*s)}return{width:t,height:r,data:o}}};var No=[{kind:"point",x:.3,y:.25,z:.45,colour:[1,.93,.8],intensity:1.2,radius:.6}],fr=async(e,t)=>{let r=await A(e),o=ae(r,512),n=await lr.run(o),a=T(e,r);try{let i=cr(a,o,n,{lights:No,heightScale:t.heightScale,strength:t.strength,focus:t.focus,bump:t.bump,reach:t.reach,soft:t.soft}),s=ur(e,i);return{dispose(){s(),i.stop()}}}catch(i){throw L(r,a),i}};var mr=`vec3 env(vec3 d){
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
float rimOf(vec3 n,vec3 rd){return 1.-clamp(dot(n,-rd),0.,1.);}`,qo=`vec3 pageAt(vec3 pe,vec3 dir){
float k=(BACKZ-pe.z)/min(dir.z,-.05);
vec3 pb=pe+dir*k;
vec2 pp=FOC*pb.xy/(CAMZ-pb.z);
return backdrop(pp*min(u_res.x,u_res.y)/u_res*.5+.5);}`,pr={clay:`vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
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
return tint*env(reflect(rd,n))*(.85+.4*fr)*(.6+.4*ao);}`,glass:`${qo}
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
return c+u_c[3]*pow(1.-clamp(n.z,0.,1.),2.)*.35;}`};var dr={sphere:"float shp(vec3 p){return length(p)-.85;}",torus:`float shp(vec3 p){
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
return (b-.015)*.55;}`},hr=`vec3 warp(vec3 q){
float c=cos(u_twist*q.y),s=sin(u_twist*q.y);
q.xz=mat2(c,-s,s,c)*q.xz;
c=cos(u_bend*q.x);s=sin(u_bend*q.x);
q.xy=mat2(c,-s,s,c)*q.xy;
q.xz/=max(1.+u_taper*q.y,.25);
return q;}
float lipschitz(){
return 1./(1.+.8*abs(u_twist)+.6*abs(u_bend)+.8*abs(u_taper));}`;var br=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(p*2.-1.,0.,1.);}`,vr=["u_res","u_t","u_size","u_spin","u_tilt","u_twist","u_bend","u_taper","u_light","u_steps","u_ior","u_disp","u_flat","u_debug","u_hasBack","u_hasMatcap","u_c","u_back","u_matcap"],Xo=`#version 300 es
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
return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`,Vo=`float map(vec3 p){
return shp(warp(p*R/u_size))*u_size*LIP;}
vec3 nrm(vec3 p){vec2 e=vec2(1.,-1.)*.0009;
return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)
+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 backdrop(vec2 uv){
return u_hasBack>.5?texture(u_back,uv).rgb:u_c[4];}`,jo=`float march(vec3 ro,vec3 rd,out float dm,out float tc,
out int n){
float br=1.9*u_size;float t=max(CAMZ-br,.5);
float tmax=CAMZ+br;dm=1e9;tc=t;n=0;
for(int i=0;i<96;i++){
if(float(i)>=u_steps||t>tmax)break;
float d=map(ro+rd*t);n=i+1;
if(d<dm){dm=d;tc=t;}
if(d<.0008*t)return t;
t+=d*.9;}
return -1.;}`,Yo=`void main(){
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
o=u_flat>.5?vec4(col*cov,cov):vec4(mix(bg,col,cov),1.);}`;function gr(e,t){return[Xo,dr[e],hr,Vo,mr,pr[t],jo,Yo].join(`
`)}var xr=["sphere","torus","gem","blob","star","link","ribbon"],yr=["clay","lacquer","metal","glass","matcap"];var Ko=/^#[0-9a-f]{6}$/i,Zo=["#10151c","#2b3fff","#7d8cff","#f7c948","#f4f6f8"],R=(e,t,r,o,n)=>({kind:"range",key:e,min:t,max:r,step:o,default:n}),wr=[{kind:"choice",key:"shape",options:xr,default:"sphere"},{kind:"choice",key:"material",options:yr,default:"clay"},...Zo.map((e,t)=>({kind:"colour",key:`colour${t}`,default:e})),R("size",.5,1.5,.05,1),R("spin",0,2,.05,.4),R("tilt",-1.6,1.6,.05,.3),R("twist",-3,3,.1,0),R("bend",-1.5,1.5,.05,0),R("taper",-.8,.8,.05,0),R("light",-3.14,3.14,.05,.6),R("ior",1.1,2,.05,1.45),R("dispersion",0,.1,.005,.03),R("steps",16,96,1,48),R("maxDpr",1,2,.25,1.5),{kind:"toggle",key:"transparent",default:!1}];function Jo(){return Object.fromEntries(wr.map(e=>[e.key,e.default]))}function Qo(e,t){let r=()=>new Error(`bad value for ${e.key}`);switch(e.kind){case"choice":if(typeof t!="string"||!e.options.includes(t))throw r();return t;case"colour":if(typeof t!="string"||!Ko.test(t))throw r();return t.toLowerCase();case"range":if(typeof t!="number"||!Number.isFinite(t))throw r();return Math.min(e.max,Math.max(e.min,t));case"toggle":if(typeof t!="boolean")throw r();return t}}function _r(e={}){if(e===null||typeof e!="object"||Array.isArray(e))throw new Error("settings must be an object");let t=Jo(),r=new Map(wr.map(o=>[o.key,o]));for(let[o,n]of Object.entries(e)){let a=r.get(o);if(!a)throw new Error(`unknown setting ${o}`);t[o]=Qo(a,n)}return t}function Er(e,t,r){let o=e.createShader(t);if(e.shaderSource(o,r),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw new Error(`shader: ${e.getShaderInfoLog(o)??"failed"}`);return o}function en(e,t,r){let o=e.createProgram();if(e.attachShader(o,Er(e,e.VERTEX_SHADER,br)),e.attachShader(o,Er(e,e.FRAGMENT_SHADER,gr(t,r))),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`link: ${e.getProgramInfoLog(o)??"failed"}`);let n=Object.fromEntries(vr.map(a=>[a,e.getUniformLocation(o,a==="u_c"?"u_c[0]":a)]));return{prog:o,at:n}}var tn=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function Mr(e,t){let r=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r);for(let[o,n]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,o,n);return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([244,246,248,255])),r}function Sr(e,t,r,o){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o)}function kr(e){let t=new Map,r=Mr(e,0),o=Mr(e,1),n=!1,a=!1,i=(s,c)=>{let u=`${s}/${c}`;return t.has(u)||t.set(u,en(e,s,c)),t.get(u)};return{draw(s,c={},u=!1){let l=_r(c),f=i(l.shape,l.material);e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.useProgram(f.prog);let m=(d,h)=>e.uniform1f(f.at[d],h);e.uniform2f(f.at.u_res,e.drawingBufferWidth,e.drawingBufferHeight),e.uniform3fv(f.at.u_c,[0,1,2,3,4].flatMap(d=>tn(l[`colour${d}`]))),m("u_t",s),m("u_size",l.size),m("u_spin",l.spin),m("u_tilt",l.tilt),m("u_twist",l.twist),m("u_bend",l.bend),m("u_taper",l.taper),m("u_light",l.light),m("u_steps",l.steps),m("u_ior",l.ior),m("u_disp",l.dispersion),m("u_flat",l.transparent?1:0),m("u_debug",u?1:0),m("u_hasBack",n?1:0),m("u_hasMatcap",a?1:0),e.uniform1i(f.at.u_back,0),e.uniform1i(f.at.u_matcap,1),e.drawArrays(e.TRIANGLES,0,3)},setBackdrop(s){n=s!==null,s&&Sr(e,0,r,s)},setMatcap(s){a=s!==null,s&&Sr(e,1,o,s)},programs:()=>t.size,dispose(){for(let s of t.values())e.deleteProgram(s.prog);t.clear(),e.deleteTexture(r),e.deleteTexture(o)}}}function rn(e,t,r,o,n=6e5){let a=Math.max(1,e*t),i=Math.sqrt(n/a);return Math.max(.5,Math.min(r,o,i))}function Rr(e,t,r,o){let n=rn(e,t,r,o),a=Math.max(1,Math.round(e*n))*Math.max(1,Math.round(t*n))<=6e5?Math.round:Math.floor;return{width:Math.max(1,a(e*n)),height:Math.max(1,a(t*n)),dpr:n}}var Ar=async(e,t,r)=>{let o=await A(e),n=T(e,o);try{let a=e.getBoundingClientRect(),i=Rr(a.width,a.height,devicePixelRatio||1,t.maxDpr);n.width=i.width,n.height=i.height;let s=n.getContext("webgl2",{premultipliedAlpha:!1,preserveDrawingBuffer:!0});if(!s)throw new Error("WebGL2 is not available");let c=kr(s);if(c.setBackdrop(o),c.draw(0,t),r.reducedMotion)return{dispose:()=>c.dispose()};let u=0,l=f=>{c.draw(f/1e3,t),u=requestAnimationFrame(l)};return u=requestAnimationFrame(l),{dispose(){cancelAnimationFrame(u),c.dispose()}}}catch(a){throw L(o,n),a}};qe({"blur-lens-effects":Jt,"cloth-layer":it,"depth-relight":fr,"distort-effects":Qt,"distort-feedback":Ft,"sdf-solid":Ar},{});})();
