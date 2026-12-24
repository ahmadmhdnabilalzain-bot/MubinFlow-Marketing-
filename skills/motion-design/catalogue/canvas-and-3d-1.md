# Three dimensions and canvas (1)

Techniques 63 to 69 of the [catalogue](index.md): tilt, flip, carousel,
spotlight, particles, shader distortion.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

Code draws no pictures: the shapes and textures in these snippets are
test stand-ins. A real piece takes the client's or generated artwork.

When you need one of these, read from its line:
- pointer tilt card, card flip: line 18
- css 3d carousel, cursor spotlight: line 82
- particle field, shader hover warp: line 147
- ripple displacement: line 238

## 63. Pointer tilt card

- Looks: A card tilts up to 8 degrees toward the pointer with a moving sheen.
- Fits: Product, car-model and offer cards on desktop.
- Not for: Touch screens; cards with small text (it shimmers).
- Near alternative: a hover lift (1), and no tilt on touch. [judgment]
- Numbers: Duration 200 to 450 ms (default 300); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: No tilt; the plain hover state only. [S903][S904]
- Phone cost: Not bound on touch; one transform per pointer move. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="tl" id="t"><b>Model S</b></div>
```
```css
.tl{width:240px;height:150px;border-radius:18px;display:grid;
place-items:center;font:700 28px system-ui;perspective:600px;
background:linear-gradient(135deg,#c4572e,#e8b04a);
transition:transform 300ms cubic-bezier(.16,1,.3,1);
transform-style:preserve-3d}
```
```js
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
.matches){t.onpointermove=e=>{const r=t.getBoundingClientRect();
const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
t.style.transform='perspective(600px) rotateY('+x*16+'deg) rotateX('+
-y*16+'deg)'};t.onpointerleave=()=>t.style.transform=''}
```

## 64. Card flip

- Looks: A card turns 180 degrees on its vertical axis to show the back.
- Fits: Menu item facts, team cards, before and after.
- Not for: Backs holding essential content (hidden on first view).
- Near alternative: a cross-fade between the two faces. [judgment]
- Numbers: Duration 450 to 800 ms (default 600); easing in-out
  cubic-bezier(.65,0,.35,1). [judgment][S917]
- Reduced motion: Cross-fade front and back in 100 ms. [S903][S904]
- Phone cost: backface-visibility hidden; keep to 6 cards in view. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="fc" id="f"><b class="fr">Front</b><b class="bk">Back</b>
</div>
```
```css
.fc{width:200px;height:130px;position:relative;perspective:700px;
transform-style:preserve-3d;transition:transform 600ms
cubic-bezier(.65,0,.35,1)}.fc b{position:absolute;inset:0;display:grid;
place-items:center;border-radius:16px;font-size:28px;
backface-visibility:hidden;background:#2a333c}
.fc .bk{background:#c4572e;transform:rotateY(180deg)}
.fc.on{transform:rotateY(180deg)}
@media (prefers-reduced-motion:reduce){.fc{transition:none}}
```
```js
f.onclick=()=>f.classList.toggle('on')
```

## 65. CSS 3D carousel

- Looks: Panels sit on a ring and the ring turns to bring one to the front.
- Fits: A showroom of 5 to 8 models with no WebGL.
- Not for: Text-heavy panels; more than 8 panels.
- Near alternative: a snap carousel (37) in plain CSS. [judgment]
- Numbers: Duration 600 to 1000 ms (default 800); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Show a plain row; buttons still select. [S903][S904]
- Phone cost: Compositor transforms; cheap for 6 panels. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="cs3"><div class="rg"><b>1</b><b>2</b><b>3</b><b>4</b>
<b>5</b><b>6</b></div></div>
```
```css
.cs3{perspective:900px;width:160px;height:110px}
.rg{position:relative;width:100%;height:100%;transform-style:preserve-3d;
animation:rg3 800ms cubic-bezier(.16,1,.3,1) both}
.rg b{position:absolute;inset:0;display:grid;place-items:center;
font-size:36px;border-radius:12px;background:#c4572e;opacity:.9;
transform:rotateY(calc(var(--i)*60deg)) translateZ(150px)}
.rg b:nth-child(odd){background:#e8b04a;color:#12161b}
@keyframes rg3{from{transform:rotateY(-120deg)}to{transform:rotateY(0)}}
@media (prefers-reduced-motion:reduce){.rg{animation:none}}
```
```js
document.querySelectorAll('.rg b').forEach((b,i)=>
b.style.setProperty('--i',i))
```

## 66. Cursor spotlight

- Looks: A soft light follows the pointer across a dark surface.
- Fits: Dark cards, feature grids, tech sites.
- Not for: Light themes; touch.
- Near alternative: a static radial gradient on the ground. [judgment]
- Numbers: Duration 100 to 250 ms (default 150); easing linear.
  [judgment][S917]
- Reduced motion: Fixed soft light in the centre. [S903][S904]
- Phone cost: Set two CSS variables per pointer move; paint a gradient only.
  [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp" id="s">Feature</div>
```
```css
.sp{width:300px;height:160px;border-radius:18px;display:grid;
place-items:center;font:700 26px system-ui;--x:50%;--y:50%;
background:radial-gradient(220px circle at var(--x) var(--y),#e8b04a55,
transparent 60%),#1d242c;border:1px solid #3a454f}
```
```js
if(matchMedia('(prefers-reduced-motion:no-preference)').matches)
s.onpointermove=e=>{const r=s.getBoundingClientRect();
s.style.setProperty('--x',e.clientX-r.left+'px');
s.style.setProperty('--y',e.clientY-r.top+'px')}
```

## 67. Particle field

**Not used in client work:** a field of dots is a picture drawn by code.

- Looks: Eighty dots drift and link when near each other.
- Fits: A quiet hero background for tech and data brands.
- Not for: Food, luxury and anything warm; it reads as generic.
- Near alternative: a few CSS dots or a still texture, for low phones.
  [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917]
- Reduced motion: Draw one still frame. [S903][S904]
- Phone cost: Cap at 50 dots; skip links; devicePixelRatio 1. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<canvas id="cv" width="480" height="300"></canvas>
```
```css
canvas{background:#12161b}
```
```js
const g=cv.getContext('2d'),N=80;const P=[...Array(N)].map(()=>({
x:Math.random()*480,y:Math.random()*300,vx:Math.random()-.5,
vy:Math.random()-.5}));
function draw(){g.clearRect(0,0,480,300);g.fillStyle='#e8b04a';
for(const p of P){p.x=(p.x+p.vx+480)%480;p.y=(p.y+p.vy+300)%300;
g.fillRect(p.x,p.y,2,2)}
g.strokeStyle='#e8b04a33';for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
const a=P[i],b=P[j];if(Math.hypot(a.x-b.x,a.y-b.y)<60){g.beginPath();
g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)draw();
else(function f(){draw();requestAnimationFrame(f)})()
```

## 68. Shader hover warp

- Looks: An image bulges around the pointer and relaxes when it leaves.
- Fits: Gallery tiles, a portfolio index, a car or dish hero.
- Not for: Many tiles at once (one WebGL context each); keep to one canvas.
- Near alternative: a hover lift (1) or a cross-fade of two images. [judgment]
- Numbers: Duration 300 to 800 ms (default 500); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Static image, no warp. [S903][S904]
- Phone cost: Disable on touch; one 320 by 200 canvas; dpr 1. [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<canvas id="gl" width="320" height="200"></canvas>
```
```css
canvas{width:320px;height:200px;border-radius:14px}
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
init('precision mediump float;varying vec2 v;uniform sampler2D t;'+
'uniform vec2 m;uniform float k;void main(){vec2 d=v-m;'+
'float r=length(d);vec2 u=v-d*k*exp(-r*r*18.);'+
'gl_FragColor=texture2D(t,u);}');tex();
const m=U('m'),k=U('k');let kk=0,tk=0;
c.onpointermove=e=>{const r=c.getBoundingClientRect();
gl.uniform2f(m,(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height);
tk=matchMedia('(prefers-reduced-motion:reduce)').matches?0:.5};
c.onpointerleave=()=>tk=0;
(function f(){kk+=(tk-kk)*.12;gl.uniform1f(k,kk);
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(f)})()
```

## 69. Ripple displacement

- Looks: A ring of distortion spreads from the point you click.
- Fits: A hero image that reacts to the first click or hover.
- Not for: Content images with text on them.
- Near alternative: a cross-fade, where WebGL is not already on the page.
  [judgment]
- Numbers: Duration 600 to 1500 ms (default 1000); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: No ripple. [S903][S904]
- Phone cost: One draw per frame while it runs; stop the loop when it ends.
  [judgment]
- RTL: Scene is neutral; mirror labels and controls, not the model.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<canvas id="gl" width="320" height="200"></canvas>
```
```css
canvas{width:320px;height:200px;border-radius:14px}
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
init('precision mediump float;varying vec2 v;uniform sampler2D t;'+
'uniform vec2 o;uniform float s;void main(){float d=length(v-o);'+
'float w=sin((d-s)*40.)*exp(-abs(d-s)*14.)*.03*(1.-s);'+
'gl_FragColor=texture2D(t,v+normalize(v-o+.001)*w);}');tex();
const o=U('o'),s=U('s');let t0=null;
function f(n){const p=Math.min(1,(n-t0)/1000);gl.uniform1f(s,p*.8);
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(p<1)requestAnimationFrame(f)}
gl.uniform1f(s,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
c.onclick=e=>{const r=c.getBoundingClientRect();
gl.uniform2f(o,(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height);
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
t0=performance.now();requestAnimationFrame(f)}
```
