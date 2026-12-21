// Helix gallery: picture cards climb a spiral around a tilted axis.
// Cards near the viewer are large and sharp, the far side is veiled
// into the ground, each card rolls a little on its own, so the stack
// reads as a column of work turning in the air. u_c[0] is the page
// ground; the card faces are the atlas (or the drawn plates). The
// pointer leans the axis; u_scroll winds the spiral on by whole cards.
import { ART } from "./fx-art";

export const HELIX = `${ART}
const int N=20;
vec4 hx(vec3 ro,vec3 rd,out float zt){
float best=1e9;vec4 res=vec4(0.);zt=0.;
float s=u_time*.42+u_scroll;float fs=fract(s);float base=floor(s);
for(int i=0;i<N;i++){
float k=float(i)-fs;float id=base+float(i);
float a=k*.56;float R=1.1+.07*sin(id*2.3);
float y=(k-float(N)*.5)*.19;
vec3 c=vec3(R*cos(a),y,R*sin(a));
vec3 n=vec3(cos(a),0.,sin(a));
float roll=.32*sin(id*3.1)+.1*sin(u_time*.7+id);
vec3 rt=vec3(-sin(a),0.,cos(a));
vec3 up=vec3(0.,1.,0.);
vec3 rt2=rt*cos(roll)+up*sin(roll);
vec3 up2=-rt*sin(roll)+up*cos(roll);
float dn=dot(rd,n);
if(abs(dn)<.14)continue;
float t=dot(c-ro,n)/dn;
if(t<.1||t>=best)continue;
vec3 q=ro+rd*t-c;
float w=.3+.05*h1(id*1.7),hh=.395+.04*h1(id*2.9);
vec2 cu=vec2(dot(q,rt2)/w,dot(q,up2)/hh);
cu.y+=.07*cu.x*cu.x;
vec2 d=abs(cu*vec2(w,hh))-vec2(w,hh)+.03;
float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-.03;
if(sdf>.0015)continue;
float front=step(0.,-dn);
vec2 uv=cu*.5+.5;
if(front<.5)uv.x=1.-uv.x;
vec3 col=face(uv,id);
float lit=.78+.3*dot(n,normalize(vec3(-.4,.6,-.7)));
col*=lit;
col+=vec3(1.)*pow(max(1.-abs(cu.x+cu.y*.6-1.3*sin(u_time*.5+id)),0.),6.)*.07;
float edge=(1.-smoothstep(-.003,.0015,sdf));
float rim=(1.-smoothstep(.0,.014,abs(sdf+.004)));
col+=mix(pal(1.),vec3(1.),.6)*rim*.18;
col=mix(col,u_c[0]*.9,(1.-front)*.45);
res=vec4(col,edge);best=t;zt=t;}
return res;}
vec3 hground(vec2 p){
vec3 g=u_c[0];
return mix(g*1.02,g*.9,smoothstep(.1,1.9,length(p*vec2(.7,.9))));}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,0.,-4.6);
vec3 rd=normalize(vec3(p*.74,2.2));
float ry=.2*sin(u_time*.15)+(u_mouse.x-.5)*.5;
float rx=-.28+(u_mouse.y-.5)*.3;
float rz=.62;
mat2 Rz=mat2(cos(rz),-sin(rz),sin(rz),cos(rz));
mat2 Rx=mat2(cos(rx),-sin(rx),sin(rx),cos(rx));
mat2 Ry=mat2(cos(ry),-sin(ry),sin(ry),cos(ry));
ro.xy=Rz*ro.xy;rd.xy=Rz*rd.xy;
ro.yz=Rx*ro.yz;rd.yz=Rx*rd.yz;
ro.xz=Ry*ro.xz;rd.xz=Ry*rd.xz;
float zt;vec4 s=hx(ro,rd,zt);
vec3 g=hground(p);
float fog=smoothstep(4.2,7.4,zt);
vec3 col=mix(g,mix(s.rgb,g,fog*.65),s.a);
float fade=(1.-smoothstep(1.0,2.2,abs(p.y+p.x*.6)*.6));
col=mix(g,col,.35+.65*fade+.0*s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
