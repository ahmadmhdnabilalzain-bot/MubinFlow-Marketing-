// Tunnel / fold slider: a square corridor whose four walls are lined
// with folded panels (each splits at a crease into a lit and a shaded
// half) that stream toward the viewer. u_scroll moves it a panel at a
// time; the pointer looks around. u_c[0] is the fog and ground.
import { ART } from "./fx-art";

export const TUNNEL = `${ART}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p+=(u_mouse-.5)*vec2(.34,.26);
vec3 rd=normalize(vec3(p,1.15));
vec2 hf=vec2(1.55,.95);
vec2 tt=hf/max(abs(rd.xy),.0001);
float t=min(tt.x,tt.y);bool side=tt.x<tt.y;
vec3 q=rd*t;
float P=1.5;
float z=q.z+u_time*.8+u_scroll*P;
float s=side?q.y/hf.y:q.x/hf.x;
float wall=side?(rd.x>0.?0.:1.):(rd.y>0.?2.:3.);
float zi=floor(z/P),zf=fract(z/P);
float half1=step(.5,zf);
float id=zi*4.+wall;
vec2 pu=vec2(s*.5+.5,zf);
vec2 inner=vec2(.045,.03);
float mx=smoothstep(inner.x,inner.x+.005,pu.x)
*smoothstep(1.-inner.x,1.-inner.x-.005,pu.x);
float mz=smoothstep(inner.y,inner.y+.005,zf)
*smoothstep(1.-inner.y,1.-inner.y-.005,zf);
float lit=mix(1.04,.74,half1);
float crease=smoothstep(.0,.2,abs(zf-.5))*.35+.65;
vec2 fu=side?vec2(wall<.5?1.-zf:zf,pu.x):vec2(pu.x,wall<2.5?1.-zf:zf);
vec3 fc=face(fu,id);
fc*=lit*(.8+.3*crease);
fc*=1.-.18*smoothstep(1.,6.,t);
fc+=pal(id+1.)*.08*(1.-half1)*(wall<1.5?1.:.5);
float fog=exp(-(t-1.)*.1);
vec3 wallc=u_c[0]*mix(.96,.55,step(lum(u_c[0]),.5));
vec3 col=mix(wallc,fc,mx*mz);
col=mix(u_c[0],col,clamp(fog,0.,1.));
float dk=step(lum(u_c[0]),.5);
float core=exp(-length(p)*2.6);
col+=(pal(1.)*core*.55+vec3(1.)*exp(-length(p)*9.)*.5)*dk;
col=mix(col,u_c[0],(1.-dk)*exp(-length(p)*3.)*.85);
col*=1.-.3*dk*smoothstep(.6,1.9,length(p));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
