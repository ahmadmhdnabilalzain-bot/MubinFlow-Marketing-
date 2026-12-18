// Curved 3D card gallery: cards stand on a cylinder the viewer sits
// inside, so the row bends toward you at the edges and the edge cards
// grow and tilt. A second form adds chromatic blur at the edges: the
// outer cards smear sideways and split into red and blue fringes.
// u_c[0] is the page ground; the other colours paint the cards.
import { ART } from "./fx-art";

const SCENE = `${ART}
const float R=1.2;const float K=.95;const float F=.29;const float CW=.17;
const float GAP=.026;const float CH=.27;const float Y0=.08;
vec4 gal(vec2 p,float curve){
float rr=R*curve;
vec3 ro=vec3(0.,0.,-K*rr);
float yc=Y0*curve/(rr*(1.+K)*F);
vec3 rd=normalize(vec3(p.x*F,(p.y+yc)*F,1.));
float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-rr*rr;
float disc=b*b-a*c;if(disc<0.)return vec4(0.);
float t=(-b+sqrt(disc))/a;
vec3 q=ro+rd*t;
float th=atan(q.x,q.z);
float cw=CW+GAP;
float hx=smoothstep(1.6,1.15,u_res.x/u_res.y);
float wv=.035*curve*sin(th*5.+u_time*.7)+hx*.6*th*curve;
float ch=CH*(1.+.8*hx);
float gs=1.+.42*th*th;
float u=th*rr/cw/gs+u_time*.3+u_scroll+(u_mouse.x-.5)*1.6;
float id=floor(u);float fx=fract(u);
vec2 cuv=vec2((fx*cw-GAP*.5)/CW,(q.y-Y0*curve-wv)/(ch*gs)+.5);
vec2 hs=vec2(CW,ch*gs)*.5;vec2 d=abs((cuv-.5)*vec2(CW,ch*gs))-hs+.04;
float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-.04;
float m=smoothstep(.0035,-.0035,sdf);
vec3 col=face(cuv,id);
float gl=smoothstep(.0,1.,1.-cuv.y)*.1;
col+=gl*smoothstep(.6,.0,abs(cuv.x-.3-.5*sin(id)))*.6;
return vec4(col,m);}
vec3 ground(vec2 p){return mix(u_c[0]*1.02,u_c[0]*.93,smoothstep(.2,1.8,
length(p*vec2(.6,1.))));}`;

export const GALLERY = `${SCENE}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
p/=1.+1.2*smoothstep(1.6,1.15,u_res.x/u_res.y);
vec3 g=ground(p);
float sh=gal(p+vec2(.01,.075),1.).a;
g*=1.-.2*sh;
vec4 s=gal(p,1.);
vec3 col=mix(g,s.rgb,s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;

export const CHROMA = `${SCENE}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
p/=1.+1.2*smoothstep(1.6,1.15,u_res.x/u_res.y);
float w=smoothstep(.28,1.,abs(gl_FragCoord.x*2./u_res.x-1.));w=w*w;
float blur=w*.2,ca=w*.045+.003;
vec3 g=ground(p);vec3 acc=vec3(0.);
for(int i=0;i<6;i++){float k=float(i)/5.-.5;
vec2 o=vec2(k*blur*sign(p.x+.0001)*0.+k*blur,0.);
vec4 r=gal(p+o+vec2(ca,0.),.82);vec4 gg=gal(p+o,.82);
vec4 b=gal(p+o-vec2(ca,0.),.82);
acc+=vec3(mix(g.r,r.r,r.a),mix(g.g,gg.g,gg.a),mix(g.b,b.b,b.a));}
vec3 col=acc/6.;
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
