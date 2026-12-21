// Two card runs, written for this package. `marquee`: a 3D wall of
// cards turned and foreshortened, columns sliding up and down in
// opposite directions, fading into the dark with distance. `carousel`:
// a flat cards carousel, the centre card large and the rest smaller
// and dimmer, easing from card to card. u_c[0] is the ground.
import { ART } from "./fx-art";

export const MARQUEE = `${ART}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float a=-.72;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));
vec2 q=R*(p+vec2(.0,.25))*1.05;q.y*=1.85;
float cw=.66,ch=.98;
float ci=floor(q.x/cw),fx=fract(q.x/cw);
float dir=mod(ci,2.)<.5?1.:-1.;
float y=q.y+dir*(u_time*.32+u_scroll*.5)+h1(ci)*4.;
float ri=floor(y/ch),fy=fract(y/ch);
vec2 lp=(vec2(fx,fy)-.5)*vec2(cw,ch);
float mk=(1.-smoothstep(-.01,.01,rb(lp,vec2(cw,ch)*.43,.06)));
vec2 uv=(vec2(fx,fy)-.5)/.86+.5;
vec3 f=face(uv,ri*3.+ci);
f*=.78+.3*fy;
float sh=(1.-smoothstep(-.04,.08,rb(lp-vec2(.03,-.05),vec2(cw,ch)*.43,.06)));
vec3 g=u_c[0]*mix(.5,1.,smoothstep(-1.6,.8,p.y));
vec3 col=g*(1.-.5*sh)+f*0.;
col=mix(col,f,mk);
float fog=smoothstep(-1.5,-.1,p.y)*.6+.4;
col=mix(g,col,clamp(fog,0.,1.));
col*=1.-.4*smoothstep(.8,1.9,length(p));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;

export const CAROUSEL = `${ART}
vec4 card(vec2 p,float pos,float id){
float ab=abs(pos);
float sc=mix(1.,.66,smoothstep(0.,1.5,ab));
vec2 c=vec2(pos*.5*(1.-.12*smoothstep(0.,1.,ab)),0.);
vec2 hs=vec2(.26,.38)*sc;
vec2 q=p-c;
float mk=(1.-smoothstep(-.006,.006,rb(q,hs,.05*sc)));
vec3 f=face(q/(hs*2.)+.5,id);
f*=1.-.32*smoothstep(0.,1.6,ab);
float sh=(1.-smoothstep(-.03,.14,rb(q-vec2(.02,-.05),hs,.05*sc)))*.35;
return vec4(f,mk)+vec4(0.,0.,0.,0.)*sh+vec4(0.,0.,0.,0.);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
vec3 col=mix(u_c[0]*1.03,u_c[0]*.88,smoothstep(.2,1.8,length(p*vec2(.6,1.))));
float s=u_time*.32+u_scroll+(u_mouse.x-.5)*.0;
float base=floor(s);float fe=smoothstep(.15,.85,s-base);
for(int i=0;i<5;i++){float a=4.-float(i);
float sh1=(1.-smoothstep(-.05,.2,
rb(p-vec2((a-fe)*.5,-.04),vec2(.26,.38)*.7,.05)));
vec4 c1=card(p,a-fe,base+a);
col*=1.-.25*sh1*step(.5,a);col=mix(col,c1.rgb,c1.a);
if(a>.5){vec4 c2=card(p,-a-fe,base-a);col=mix(col,c2.rgb,c2.a);}}
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;
