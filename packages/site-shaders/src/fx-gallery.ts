// Curved 3D card gallery: cards stand on a cylinder the viewer sits
// inside, so the row bends toward you at the edges and the edge cards
// grow and tilt. A second form adds chromatic blur at the edges: the
// outer cards smear sideways and split into red and blue fringes.
// u_c[0] is the page ground; the other colours paint the cards.
import { ART } from "./fx-art";

const SCENE = `${ART}
const float R=1.2;const float K=.95;const float F=.29;const float CW=.17;
const float GAP=.026;const float CH=.27;const float Y0=.08;
vec4 gal(vec2 p,float curve,float pa){
float rr=R*curve;
float o=step(.5,pa);
vec3 ro=vec3(0.,0.,-mix(K,2.95,o)*rr);
float yc=Y0*curve/(rr*(1.+K)*F);
vec3 rd=normalize(vec3(p.x*F,(p.y+yc)*F,1.));
float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-rr*rr;
float disc=b*b-a*c;if(disc<0.)return vec4(0.);
float t=(-b+(1.-2.*o)*sqrt(disc))/a;
vec3 q=ro+rd*t;
float th=atan(q.x,mix(q.z,-q.z,o));
float cw=CW+GAP;
float hx=(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
float wv=.035*curve*sin(th*5.+u_time*.7)+hx*.6*th*curve;
float gs=1.+(.42-.3*o)*th*th;
float off=u_time*(.3+.12*pa)+u_scroll+(u_mouse.x-.5)*1.6;
float u=th*rr/cw/gs+off;
float id=floor(u);float fx=fract(u);
float dc=id+.5-off;float pop=pa*exp(-dc*dc*1.7);
wv+=.04*pop+pa*(.05*th
+.014*sin(id*2.3+u_time*1.2));
float ch=CH*(1.+.8*hx)*(1.+.34*pop);
vec2 cuv=vec2((fx*cw-GAP*.5)/CW,(q.y-Y0*curve-wv)/(ch*gs)+.5);
vec2 hs=vec2(CW,ch*gs)*.5;vec2 d=abs((cuv-.5)*vec2(CW,ch*gs))-hs+.04;
float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-.04;
float m=(1.-smoothstep(-.0035,.0035,sdf))*(1.-o*smoothstep(.8,1.17,abs(th)));
vec3 col=face(cuv,id)*(1.-.16*pa*(1.-pop));
col*=1.-o*.5*smoothstep(.2,1.3,abs(th));
col+=pop*.05;
float sw=th+cuv.y*.25-(fract(u_time*.14)*3.2-1.6);
col+=pa*exp(-sw*sw*25.)*.15*vec3(1.,.97,.9);
float gl=smoothstep(.0,1.,1.-cuv.y)*.1;
col+=gl*(1.-smoothstep(.0,.6,abs(cuv.x-.3-.5*sin(id))))*.6;
return vec4(col,m);}
vec3 ground(vec2 p){return mix(u_c[0]*1.02,u_c[0]*.93,smoothstep(.2,1.8,
length(p*vec2(.6,1.))));}`;

// Narrow frames (a tile, a phone) get an S-curve ribbon instead of
// the fan: pictures and flat type plates ride a wave that swells and
// recedes, every card bending with the curve.
const RIBBON = `
vec3 plate(vec2 uv,float id){
float k=mod(floor(id/3.),3.);
vec3 c=k<.5?pal(2.):k<1.5?pal(1.):pal(4.);
vec3 ink=k<1.5?pal(4.):pal(1.);
vec3 col=c;
vec2 q=uv-vec2(.5,.5);
float dot1=length(q-vec2(.18,.26))-.1;
col=mix(col,ink,(1.-smoothstep(-.01,.01,dot1)));
float by=abs(q.y+.12)-.035;float bx=abs(q.x+.05)-.3;
col=mix(col,ink,(1.-smoothstep(-.01,.01,max(bx,by)))*.95);
float b2=max(abs(q.x+.15)-.2,abs(q.y+.27)-.02);
col=mix(col,ink,(1.-smoothstep(-.01,.01,b2))*.8);
float b3=max(abs(q.x+.2)-.12,abs(q.y+.35)-.02);
col=mix(col,ink,(1.-smoothstep(-.01,.01,b3))*.8);
return col*(.92+.12*uv.y);}
vec3 ribbon(vec2 p,vec3 g){
float ph=p.x*2.1+.5;
float yc=.3*sin(ph),sl=.63*cos(ph),dp=cos(ph);
float sc=1.+.24*dp;
float ly=(p.y-yc)/sc;
float xs=p.x+ly*(.1+.5*sl);
float cw=.5;
float off=u_time*.16+u_scroll+(u_mouse.x-.5)*.6;
float u=xs/cw+off;float id=floor(u);float fx=fract(u);
vec2 lp=vec2((fx-.5)*cw/sc,ly);
vec2 hs=vec2(.19,.34);
float sdf=rb(lp,hs,.04);
float m=(1.-smoothstep(-.006,.006,sdf));
vec2 uv=lp/(hs*2.)+.5;
vec3 f=mod(id,3.)<1.?plate(uv,id):face(uv,id);
f*=.78+.24*dp;
f+=exp(-pow((xs*.8+ly*.3-(fract(u_time*.1)*3.-1.5)),2.)*14.)*.12;
float sh=(1.-smoothstep(-.03,.04,rb(lp-vec2(.01,.03),hs,.04)))*.22;
vec3 col=g;
col=mix(col,pal(1.),(1.-smoothstep(.0,.008,abs(p.y-yc)-.003))*.55);
col*=1.-sh;
return mix(col,f,m);}
`;

export const GALLERY = `${SCENE}${RIBBON}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
float hx=(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
if(u_res.x/u_res.y<1.7){
vec2 pr=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec3 gr=ground(pr*.5);
float sr=length((pr-vec2(.0,.1))*vec2(.7,1.))-.62;
gr=mix(gr,mix(gr,pal(2.),.55),.2*(1.-smoothstep(-.02,.02,sr)));
vec3 cr=ribbon(pr,gr)+(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(cr,1.);return;}
p/=1.+1.2*hx;
float yf=mix(-.2,-.36,hx);
vec3 g=ground(p);
float sd=length((p-vec2(.0,.16))*vec2(.78,1.))-.5;
g=mix(g,mix(g,pal(2.),.55),.2*(1.-smoothstep(-.02,.02,sd)));
g=mix(g,g*vec3(.95,.92,.86),(1.-smoothstep(yf-.16,yf+.03,p.y)));
g*=1.-.14*exp(-abs(p.y-yf)*9.);
vec4 rf=gal(vec2(p.x,2.*yf-p.y),1.,1.);
float fd=step(p.y,yf)*exp((p.y-yf)*3.2)*.34;
g=mix(g,rf.rgb*.92+g*.08,rf.a*fd);
vec4 s=gal(p,1.,1.);
vec3 col=mix(g,s.rgb,s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;

export const CHROMA = `${SCENE}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
p/=1.+1.2*(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
float w=smoothstep(.28,1.,abs(gl_FragCoord.x*2./u_res.x-1.));w=w*w;
float blur=w*.2,ca=w*.045+.003;
vec3 g=ground(p);vec3 acc=vec3(0.);
for(int i=0;i<6;i++){float k=float(i)/5.-.5;
vec2 o=vec2(k*blur*sign(p.x+.0001)*0.+k*blur,0.);
vec4 r=gal(p+o+vec2(ca,0.),.82,0.);vec4 gg=gal(p+o,.82,0.);
vec4 b=gal(p+o-vec2(ca,0.),.82,0.);
acc+=vec3(mix(g.r,r.r,r.a),mix(g.g,gg.g,gg.a),mix(g.b,b.b,b.a));}
vec3 col=acc/6.;
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
