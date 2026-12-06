// A made-up scene as a studio scene folder: a room with a lamp, a
// face-coloured disc, a grid, a clapper and a ball that moves after
// the clap. Every look of the proof (angle, light, cast, shake, soft
// take) is one parameter, so every shot is one scene filmed again.
import fs from "node:fs";
import path from "node:path";

export type Look = {
  w: number; h: number; dur: number;
  /** When the clapper closes, in seconds of this shot. */
  clapAt: number;
  /** Seconds after the clap that the ball starts to move. */
  moveAfter: number;
  /** Scene light, 0 to 1, and the colour cast as a multiplier. */
  light: number;
  cast: [number, number, number];
  /** Camera: centre as a share of the room, and zoom. */
  cam: { x: number; y: number; zoom: number };
  /** Shake in pixels (0 is a tripod). */
  shake: number;
  /** Blur in pixels (a soft take). */
  blur: number;
};

export const LOOK: Look = {
  w: 480, h: 270, dur: 3, clapAt: 0.5, moveAfter: 0.25, light: 1,
  cast: [1, 1, 1], cam: { x: 0.5, y: 0.5, zoom: 1 }, shake: 0, blur: 0,
};

const CSS = `body{margin:0;background:#000}#s{position:relative;
overflow:hidden;background:#000}#room{position:absolute;left:0;top:0;
width:960px;height:540px;transform-origin:0 0}
#room div{position:absolute}.sq{width:40px;height:40px}`;

/** The scene's script: pure in t, as the studio's scene route wants. */
function script(k: Look): string {
  return `const K=${JSON.stringify(k)};
window.VIDEO={w:K.w,h:K.h,duration:K.dur,fps:30};
const R=document.getElementById('room');
let h='<div style="left:0;top:0;width:960px;height:380px;'
+'background:linear-gradient(#8a8f98,#b9b3a6)"></div>'
+'<div style="left:0;top:380px;width:960px;height:160px;'
+'background:#6b5a46"></div>'
+'<div style="left:610px;top:60px;width:220px;height:150px;'
+'background:#9fc2dd"></div>'
+'<div style="left:90px;top:40px;width:56px;height:56px;'
+'border-radius:50%;background:#ffffff"></div>'
+'<div style="left:300px;top:90px;width:90px;height:90px;'
+'border-radius:50%;background:rgb(224,172,140)"></div>';
for(let i=0;i<24;i++){const c=(i*37)%255;
h+='<div class="sq" style="left:'+(40+(i%8)*110)+'px;top:'
+(250+Math.floor(i/8)*58)+'px;background:rgb('+c+','+(255-c)
+',120)"></div>';}
h+='<div id="a" style="left:40px;top:200px;width:120px;height:14px;'
+'background:#111;transform-origin:0 0"></div>'
+'<div style="left:40px;top:214px;width:120px;height:30px;'
+'background:#eee"></div>'
+'<div id="b" style="left:0;top:0;width:34px;height:34px;'
+'border-radius:50%;background:#d6342c"></div>';
R.innerHTML=h;
const L=document.createElement('div');L.id='l';
L.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;'
+'mix-blend-mode:multiply;background:rgb('+K.cast.map(
(c)=>Math.round(255*Math.min(1,c*K.light))).join(',')+')';
document.getElementById('s').appendChild(L);
const j=(t,s)=>Math.sin(t*37.1+s)*0.6+Math.sin(t*23.7+2*s)*0.4;
window.seek=function(t){
 const m=t-K.clapAt-K.moveAfter,p=Math.min(1,Math.max(0,m/1.2));
 const e=p*p*(3-2*p),bx=120+e*640,by=420-Math.sin(p*Math.PI)*150;
 document.getElementById('b').style.transform='translate('+bx+'px,'
 +by+'px)';
 const open=t<K.clapAt?Math.max(0,(K.clapAt-t)/0.25):0;
 document.getElementById('a').style.transform='rotate('+(-Math.min(35,
 open*35))+'deg)';
 const z=K.cam.zoom*K.w/960,sx=K.shake*j(t,1),sy=K.shake*j(t,5);
 const x=K.cam.x*960*z-K.w/2-sx,y=K.cam.y*540*z-K.h/2-sy;
 R.style.transform='translate('+(-x)+'px,'+(-y)+'px) scale('+z+')';
 R.style.filter=K.blur?'blur('+K.blur+'px)':'none';
};
window.seek(0);`;
}

/** Writes the scene folder and returns it. */
export function writeScene(dir: string, look: Partial<Look>): string {
  const k = { ...LOOK, ...look };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), `<!doctype html>
<meta charset="utf-8"><style>${CSS}</style>
<div id="s" style="width:${k.w}px;height:${k.h}px"><div id="room"></div>
</div><script src="scene.js"></script>`);
  fs.writeFileSync(path.join(dir, "scene.js"), script(k));
  return dir;
}
