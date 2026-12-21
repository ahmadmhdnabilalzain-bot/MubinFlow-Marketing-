// Two pointer-driven cards, written for this package: `tilt` leans a
// card in 3D toward the pointer with a moving glare and a floating chip
// in front of it (parallax); `wobble` ripples a card's picture and edge
// around the pointer while it drifts toward it. Cards show the atlas
// pictures (or the drawn faces). u_c[0] is the ground.
import { ART } from "./fx-art";

const GROUND = `vec3 ground(vec2 p){return mix(u_c[0]*1.03,u_c[0]*.88,
smoothstep(.0,1.6,length(p)));}`;

export const TILT = `${ART}${GROUND}
vec2 plane(vec2 p,float ax,float ay,float z){
vec3 ro=vec3(0.,0.,3.4),rd=normalize(vec3(p,-2.4));
float cy=cos(ay),sy=sin(ay),cx=cos(ax),sx=sin(ax);
ro=vec3(ro.x*cy+ro.z*sy,ro.y,-ro.x*sy+ro.z*cy);
rd=vec3(rd.x*cy+rd.z*sy,rd.y,-rd.x*sy+rd.z*cy);
ro=vec3(ro.x,ro.y*cx-ro.z*sx,ro.y*sx+ro.z*cx);
rd=vec3(rd.x,rd.y*cx-rd.z*sx,rd.y*sx+rd.z*cx);
float t=(z-ro.z)/rd.z;return (ro+rd*t).xy;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y)*.8;
vec2 m=(u_mouse-.5)*2.;
float ax=-m.y*.32+.05*sin(u_time*.7),ay=m.x*.42+.08*sin(u_time*.5);
vec3 col=ground(p);
vec2 sp=plane(p+vec2(.05,.08),ax,ay,-.25);
col*=1.-.28*(1.-smoothstep(-.2,.12,rb(sp,vec2(.6,.84),.12)));
vec2 q=plane(p,ax,ay,0.);
vec2 hs=vec2(.62,.88);
float mk=(1.-smoothstep(-.006,.006,rb(q,hs,.09)));
vec2 uv=q/(hs*2.)+.5;
vec3 f=face(uv,floor(u_scroll)+3.);
float gl=exp(-length(uv-(u_mouse*.6+.2))*3.2);
f+=vec3(1.)*gl*.28;
f*=.85+.2*(1.-smoothstep(0.,1.,uv.y));
col=mix(col,f,mk);
vec2 c=plane(p,ax,ay,.3);
float chip=rb(c-vec2(.32,-.5),vec2(.3,.1),.1);
vec3 cc=mix(vec3(.97),pal(1.),.08);
col=mix(col,col*.78,(1.-smoothstep(-.02,.1,chip-.04))*.5);
col=mix(col,cc,(1.-smoothstep(-.006,.006,chip)));
float bar=rb(c-vec2(.2,-.5),vec2(.11,.016),.016);
col=mix(col,pal(1.),(1.-smoothstep(-.004,.004,bar)));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;

export const WOBBLE = `${ART}${GROUND}
vec3 drawCard(vec2 p,vec2 c,float rot,float id,vec2 m,out float mk){
vec2 q=p-c;float cr=cos(rot),sr=sin(rot);
q=vec2(q.x*cr+q.y*sr,-q.x*sr+q.y*cr);
vec2 hs=vec2(.5,.7);
vec2 uv=q/(hs*2.)+.5;
vec2 d=uv-m;float r=length(d*vec2(.9,1.2));
float w=sin(r*20.-u_time*5.)*exp(-r*3.6)*.018
+.006*sin(uv.y*7.+u_time*1.3);
uv+=normalize(d+.0001)*w;
q+=normalize(d+.0001)*w*.7;
mk=(1.-smoothstep(-.006,.006,rb(q,hs,.08)));
vec3 f=face(uv,id);
f+=vec3(1.)*exp(-length(d)*4.)*.2;
f*=1.+w*7.;
return f;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec2 m=u_mouse;
vec3 col=ground(p);
float mk;
vec2 sh=vec2(.04,-.06);
vec3 f=drawCard(p,vec2(-.62,.04),.2,floor(u_scroll)+1.,vec2(.5),mk);
col=mix(col,f*.9,mk);
f=drawCard(p,vec2(.62,-.02),-.18,floor(u_scroll)+4.,vec2(.5),mk);
col=mix(col,f*.9,mk);
vec2 c=(m-.5)*.28;
float mk0;vec3 f0=drawCard(p-vec2(0.,.0),c,(m.x-.5)*.1,
floor(u_scroll)+2.,m,mk0);
float shadow=(1.-smoothstep(-.1,.2,rb(p-c-sh,vec2(.5,.7),.1)));
col*=1.-.3*shadow*(1.-mk0);
col=mix(col,f0,mk0);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
