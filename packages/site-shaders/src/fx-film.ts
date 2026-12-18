// Film-thumbnail cards: two film strips slide past at a slight tilt;
// every frame is a drawn "still" (sky, sun, hills) in the brand
// colours, between sprocket holes. The frame under the pointer lifts,
// brightens and shows a play button. u_c[0] is the ground.
import { ART } from "./fx-art";

export const FILM = `${ART}
float hill(vec2 uv,float id,float k){
float x=uv.x*2.6+id*7.+k*13.;
return .56-k*.15+.13*fbm(vec2(x,k*4.))-.05*k;}
vec3 still(vec2 uv,float id){
vec3 sky=mix(pal(id+1.)*1.1,pal(id)*.9,smoothstep(.15,1.,uv.y));
vec2 sp=vec2(.25+.5*h1(id),.55+.16*h1(id+4.));
float d=length((uv-sp)*vec2(1.5,1.));
sky=mix(sky,vec3(1.),smoothstep(.15,.135,d)*.95);
sky+=pal(id+2.)*.5*exp(-d*3.);
vec3 col=sky;
for(int i=0;i<3;i++){float k=float(i);
float y=hill(uv,id,k);
vec3 hc=mix(pal(id+2.+k)*.9,u_c[0],.2+.22*k);
hc=mix(hc,sky,.28*(2.-k)*smoothstep(.0,.6,uv.y));
col=mix(col,hc,smoothstep(.012,.0,uv.y-y));}
return col;}
vec4 strip(vec2 p,float yc,float speed,float seed){
float sh=.8;vec2 q=vec2(p.x,p.y-yc);
float body=smoothstep(.01,-.01,abs(q.y)-sh*.5);
float fw=.92,sp=1.02;
float x=q.x+u_time*speed+u_scroll*sp+seed*3.;
float id=floor(x/sp);float fx=fract(x/sp)*sp;
vec2 fq=vec2(fx-sp*.5,q.y);
vec2 half2=vec2(fw*.5,.3);
vec2 mp=(u_mouse*2.-1.)*vec2(u_res.x/u_res.y,1.);
float near=smoothstep(.62,.0,length(vec2(q.x-mp.x,(yc+q.y)-mp.y)*vec2(.55,1.)));
near*=smoothstep(.5,.0,abs(mp.y-yc));
vec2 d=abs(fq)-half2*(1.+.07*near)+.03;
float sdf=length(max(d,0.))-.03+min(max(d.x,d.y),0.);
float fm=smoothstep(.006,-.006,sdf);
float rim=exp(-abs(sdf)*110.);
vec2 uv=(fq/(half2*2.*(1.+.07*near)))+.5;
vec3 film=u_c[0]*.5+vec3(.025);
vec3 col=film;
vec3 st=(u_hasTex>.5?face(vec2(uv.x,.2+uv.y*.5),id+seed*5.)
:still(uv,id+seed*5.))*(1.05+.4*near);
col=mix(col,st,fm);
col+=mix(pal(1.),vec3(1.),.45)*rim*(.35+.5*near);
float vig=1.-.45*length(uv-.5);col=mix(col,col*vig,fm);
vec2 hq=vec2(fract(x/.17)-.5,abs(q.y)-sh*.5+.065);
float hole=smoothstep(.012,.0,length(max(abs(hq)-vec2(.04,.022),0.))-.012);
col=mix(col,u_c[0]*.9+vec3(.04),hole*step(abs(abs(q.y)-sh*.5+.065),.04));
vec2 pp=(fq-vec2(0.,0.))*vec2(1.,1.);
float tri=0.;vec2 c0=pp*5.5;
float disc=smoothstep(.5,.48,length(c0));
tri=step(abs(c0.y),.2-(c0.x+.1)*.5)*step(-.1,c0.x)*step(c0.x,.25);
col=mix(col,mix(col,vec3(1.),.88),disc*near*.9*fm);
col=mix(col,pal(1.)*.85,tri*near*fm*.9);
col+=(h(gl_FragCoord.xy+floor(u_time*24.))-.5)*.05;
return vec4(col,body);}
vec3 reel(vec2 p){
float xn=p.x/max(u_res.x/u_res.y,1.);
float g=1.+.34*xn*xn;
vec2 w=vec2(p.x*g*.9,p.y*g);
vec4 a=strip(w,.54,.17,.0);vec4 b=strip(w,-.54,-.12,1.);
vec3 col=mix(u_c[0]*.9,u_c[0]*.5,smoothstep(.0,1.6,length(p)));
col=mix(col,a.rgb,a.a);col=mix(col,b.rgb,b.a);
return col;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y;
float ang=-.1;p=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p;
vec3 g=mix(u_c[0],u_c[0]*.8,smoothstep(.0,1.6,length(p)));
g+=u_c[1]*.2*exp(-length(p*vec2(.45,1.1))*1.5);
g+=u_c[3]*.12*exp(-length((p-vec2(.9,-.7))*vec2(.6,1.))*2.);
g+=u_c[2]*.08*exp(-length((p+vec2(.9,.6))*vec2(.6,1.))*2.);
float e=smoothstep(.35,1.,abs(p.x)/max(u_res.x/u_res.y,1.));
vec3 col=reel(p);
if(e>.04){col=(col+reel(p+vec2(.05*e,0.))+reel(p-vec2(.05*e,0.)))/3.;}
col=mix(col,g,.0);
col+=g*.5*(1.-smoothstep(.0,.35,lum(col)));
float sw=pow(max(1.-abs(p.x*.8+p.y*.4-(fract(u_time*.11)*4.-2.)),0.),5.);
col+=mix(pal(1.),vec3(1.),.5)*sw*.07*lum(col+.2);
col*=1.-.3*smoothstep(.9,2.1,length(p));
col+=(h(gl_FragCoord.xy+floor(u_time*24.))-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
