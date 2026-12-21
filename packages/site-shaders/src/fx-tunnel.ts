// Tunnel / fold slider: a winding corridor with picture cards floating on
// its two curved walls, receding to a vanishing point over a calm ground.
// The cards are rounded, lit from the front and fade into the fog; the
// corridor sways as it goes, the near cards smear at the screen's edge
// like fast glass, and u_scroll moves it a card at a time. The pointer
// looks around. u_c[0] is the ground and fog.
import { ART } from "./fx-art";

export const TUNNEL = `${ART}
vec2 bend(float z){float f=1.-exp(-z*.3);
return vec2(.6*sin(z*.21+u_time*.2),.3*sin(z*.16+u_time*.15+1.))*f;}
float cm(float th,float zw){
float ts=abs(th)<1.5708?th:th-sign(th)*3.14159;
float zf=fract(zw/2.7);
vec2 q=vec2((ts+.65)/1.3-.5,zf-.5)*vec2(2.73,2.7);
return max(rb(q,vec2(1.365,1.05),.2),(abs(ts)-.65)*2.1);}
vec4 card(float th,float zw){
float side=abs(th)<1.5708?1.:0.;
float ts=side>.5?th:th-sign(th)*3.14159;
float a=(ts+.65)/1.3;
float P=2.7;
float zi=floor(zw/P),zf=fract(zw/P);
vec2 q=vec2((a-.5)*2.73,(zf-.5)*P);
float m=rb(q,vec2(1.365,1.05),.2);
float al=(1.-smoothstep(-.012,.012,m))*step(abs(ts),.65);
float id=zi*2.+side;
vec2 uv=vec2(clamp((q.y/2.1)+.5,0.,1.),clamp(side>.5?a:1.-a,0.,1.));
vec3 c=face(uv,id);
float edge=smoothstep(.0,.09,-m);
c*=.9+.1*edge;
c=mix(c*1.04,c,smoothstep(.2,.9,uv.y));
c+=vec3(1.)*(1.-smoothstep(.0,.02,abs(m+.012)))*.07;
float sp=fract(u_time*.2+h1(id)*3.)*2.6-.8;
c+=vec3(1.,.97,.9)*(1.-smoothstep(.0,.16,abs(uv.x*.9+uv.y*.5-sp)))*.16*al;
c=mix(vec3(lum(c)),c,1.14);
c=(c-.5)*1.06+.5;
return vec4(c,al);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p+=(u_mouse-.5)*vec2(.4,.3);
vec3 rd=normalize(vec3(p,1.75));
float R=2.0;
vec2 xy=rd.xy;
float aa=dot(xy,xy);
float t=R/sqrt(aa);
for(int i=0;i<4;i++){vec2 b=bend(rd.z*t);
float bb=-2.*dot(xy,b);
float cc=dot(b,b)-R*R;
t=(-bb+sqrt(max(bb*bb-4.*aa*cc,0.)))/(2.*aa);}
vec2 hv=xy*t-bend(rd.z*t);
float th=atan(hv.y,hv.x);
float zw=rd.z*t+u_time*1.1+u_scroll*2.7;
float dk=step(lum(u_c[0]),.5);
vec3 gnd=u_c[0];
float far=exp(-(t-2.)*.07);
float rad=length(p);
float sm=smoothstep(.8,1.9,rad)*.04;
vec4 s0=card(th,zw);
vec4 s1=card(th,zw-sm*.55);
vec4 s2=card(th,zw+sm*.55);
vec4 cd=vec4((s0.rgb*s0.a+s1.rgb*s1.a+s2.rgb*s2.a)
/max(s0.a+s1.a+s2.a,.001),(s0.a+s1.a+s2.a)/3.);
float mm=cm(th,zw);
float shd=(1.-smoothstep(.0,.55,mm))*(1.-cd.a)*.2*clamp(far*1.4,0.,1.);
vec3 col=mix(gnd*(1.-shd*(.6+.4*dk)),cd.rgb,cd.a*clamp(far*1.25,0.,1.));
vec3 haze=mix(gnd,vec3(1.),.55*(1.-dk)+.12*dk);
col=mix(col,haze,exp(-rad*3.2)*.18*(1.-far*cd.a*.6));
float vg=smoothstep(.9,2.2,rad);
col=mix(col,gnd*(1.-.12*(1.-dk)),vg*.5);
col+=(h(gl_FragCoord.xy)-.5)*.014;
gl_FragColor=vec4(col,1.);}`;
