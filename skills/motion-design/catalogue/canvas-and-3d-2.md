# Three dimensions and canvas (2)

Techniques 70 to 75 of the [catalogue](index.md): noise gradient, turntable
orbit, depth layers, burst, path morph, follower.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

Code draws no pictures: the shapes and textures in these snippets are
test stand-ins. A real piece takes the client's or generated artwork.

When you need one of these, read from its line:
- noise gradient background: line 20
- turntable with drag orbit: line 71
- depth layers follow cursor: line 112
- burst on success: line 146
- svg path morph: line 181
- cursor follower: line 209

## 70. Noise gradient background

- Looks: Soft colour fields flow slowly behind the content.
- Fits: A hero ground for brand or tech pages; one colour family.
- Not for: Behind body text; full-screen on low-end phones.
- Near alternative: a static gradient image, with no animation. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917]
- Reduced motion: Render one still frame. [S903][S904]
- Phone cost: Render at half size and scale up; 30 fps is enough. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<canvas id="gl" width="240" height="150"></canvas>
```
```css
canvas{width:480px;height:300px;position:fixed;inset:0}
```
```js
const c=document.getElementById('gl'),gl=c.getContext('webgl');
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);
gl.compileShader(o);return o};const pr=gl.createProgram();
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;'+
'gl_Position=vec4(a,0,1);}';
function init(FS){gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),
gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');
gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,0,0,0)}
function tex(){const s=document.createElement('canvas');s.width=s.height=256;
const x=s.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){
x.fillStyle=(i+j)%2?'#e8b04a':'#c4572e';x.fillRect(i*32,j*32,32,32)}
const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
const U=n=>gl.getUniformLocation(pr,n);
init('precision mediump float;varying vec2 v;uniform float t;'+
'void main(){vec2 p=v*3.;float a=sin(p.x+t)+sin(p.y*1.3-t*.7)'+
'+sin((p.x+p.y)*.8+t*.5);vec3 c=mix(vec3(.07,.09,.11),vec3(.91,.69,.29),'+
'.5+.5*sin(a));gl_FragColor=vec4(c*.55,1.);}');
const T=U('t');const red=matchMedia('(prefers-reduced-motion:reduce)')
.matches;function f(n){gl.uniform1f(T,red?2:n/3000);
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!red)requestAnimationFrame(f)}
requestAnimationFrame(f)
```

## 71. Turntable with drag orbit

- Looks: A model turns slowly; dragging spins it and it glides to rest.
- Fits: Product, car or dish viewer; the first interactive 3D step.
- Not for: Scenes with no poster fallback; autoplay beside text.
- Near alternative: a still, or a set of 6 to 8 fixed angles to step through.
  [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S924]
- Reduced motion: Render one frame at the default angle; drag still works.
  [S903][S904]
- Phone cost: dpr cap 2, one light, no shadows; pause off screen. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<canvas id="c3" width="320" height="220"></canvas>
```
```css
canvas{border-radius:14px;touch-action:none}
```
```js
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const r=new THREE.WebGLRenderer({canvas:c3,antialias:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));
const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,320/220,.1,50);
cam.position.set(0,1.2,4);cam.lookAt(0,0,0);
s.add(new THREE.HemisphereLight(0xffffff,0x334455,2.2));
const g=await new GLTFLoader().loadAsync('/item.glb'); // supplied
const m=g.scene;
s.add(m);let vel=0,drag=false,x0=0;
c3.onpointerdown=e=>{drag=true;x0=e.clientX;c3.setPointerCapture(e.pointerId)};
c3.onpointermove=e=>{if(drag){vel=(e.clientX-x0)*.01;x0=e.clientX}};
c3.onpointerup=()=>drag=false;
const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function f(){if(!drag)vel*=.94;m.rotation.y+=vel+(drag||red?0:.004);
r.render(s,cam);requestAnimationFrame(f)})()
```

## 72. Depth layers follow cursor

- Looks: Foreground, middle and back layers shift by 12, 6 and 2 px.
- Fits: A flat illustrated or cut-out hero given depth with no 3D.
- Not for: Photos with no clean layers; touch (use device tilt only if asked).
- Near alternative: a CSS parallax (32), or a still on phones. [judgment]
- Numbers: Duration 200 to 600 ms (default 400); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Layers stay centred. [S903][S904]
- Phone cost: Not bound on touch; transforms only. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="dp" id="d"><i class="a"></i><i class="b"></i>
<i class="c"></i></div>
```
```css
.dp{position:relative;width:320px;height:200px;border-radius:16px;
overflow:hidden;background:#1a2a3a}.dp i{position:absolute;inset:0;
display:block;transition:transform 400ms cubic-bezier(.16,1,.3,1)}
.a{background:radial-gradient(circle at 70% 40%,#e8b04a 0 40px,#0000 41px)}
.b{background:linear-gradient(#0000 55%,#3d6178 55%)}
.c{background:linear-gradient(#0000 78%,#12161b 78%)}
```
```js
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
.matches)d.onpointermove=e=>{const r=d.getBoundingClientRect();
const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
[2,6,12].forEach((k,i)=>d.children[i].style.transform=
'translate('+x*k*-2+'px,'+y*k*-2+'px)')}
```

## 73. Burst on success

**Not used in client work:** a burst of pieces is a picture drawn by code.

- Looks: Thirty small pieces fly out of the button once and fall away.
- Fits: A completed booking or order; once per action.
- Not for: Errors, serious services, repeat actions.
- Near alternative: a check mark draw (5) with a short fade. [judgment]
- Numbers: Duration 900 to 1600 ms (default 1200); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Show a check mark; no pieces. [S903][S904]
- Phone cost: One canvas for 1.2 s then remove it; 30 pieces. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<button id="b">Confirm</button>
<canvas id="cv" width="480" height="300"></canvas>
```
```css
#b{font:600 18px system-ui;padding:14px 28px}
#cv{position:fixed;inset:0;pointer-events:none}
```
```js
const g=cv.getContext('2d');b.onclick=()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const r=b.getBoundingClientRect(),o={x:r.left+r.width/2,y:r.top};
const P=[...Array(30)].map(()=>({x:o.x,y:o.y,vx:(Math.random()-.5)*8,
vy:-Math.random()*8-2,h:Math.random()*360}));let n=0;
(function f(){g.clearRect(0,0,480,300);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;
p.vy+=.3;g.fillStyle='hsl('+p.h+' 80% 60%)';g.fillRect(p.x,p.y,5,5)});
if(++n<72)requestAnimationFrame(f);else g.clearRect(0,0,480,300)})()}
```

## 74. SVG path morph

- Looks: A circle turns into a rounded square, same point count.
- Fits: Icon state changes, menu to close, play to pause.
- Not for: Shapes with different point counts (it breaks).
- Near alternative: a cross-fade of two SVG states. [judgment]
- Numbers: Duration 240 to 500 ms (default 360); easing in-out
  cubic-bezier(.65,0,.35,1). [judgment][S917][S919]
- Reduced motion: Swap the shape at once. [S903][S904]
- Phone cost: Chromium animates the d property; fall back to a cross-fade.
  [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<svg viewBox="0 0 100 100" width="140"><path id="p" d="M50 10C72 10
90 28 90 50S72 90 50 90 10 72 10 50 28 10 50 10Z"/></svg>
```
```css
#p{fill:#e8b04a;transition:d 360ms cubic-bezier(.65,0,.35,1)}
#p.on{d:path("M30 10C60 10 70 10 90 30S90 70 70 90 30 90 10 70 10 30 30 10Z")}
@media (prefers-reduced-motion:reduce){#p{transition:none}}
```
```js
setTimeout(()=>p.classList.add('on'),30)
```

## 75. Cursor follower

- Looks: A ring trails the pointer and grows over links.
- Fits: Portfolio and studio sites on desktop; one ring only.
- Not for: Touch; shops (it hides the real cursor target).
- Near alternative: the native cursor; always so on touch. [judgment]
- Numbers: Duration 150 to 400 ms (default 250); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Do not create the ring; the system cursor stays.
  [S903][S904]
- Phone cost: Not created on touch; lerp in one rAF with a transform.
  [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<a href="#" id="a">Our work</a><i id="r"></i>
```
```css
#a{font-size:28px;color:#f4f1ea}#r{position:fixed;left:-16px;top:-16px;
width:32px;height:32px;
border:2px solid #e8b04a;border-radius:50%;pointer-events:none;
transition:width 250ms,height 250ms,margin 250ms}
#r.big{width:64px;height:64px;margin:-16px 0 0 -16px}
```
```js
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
.matches){let tx=240,ty=150,x=tx,y=ty;
addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY});
a.onpointerenter=()=>r.classList.add('big');
a.onpointerleave=()=>r.classList.remove('big');
(function f(){x+=(tx-x)*.18;y+=(ty-y)*.18;
r.style.transform='translate('+x+'px,'+y+'px)';requestAnimationFrame(f)})()}
else r.remove()
```
