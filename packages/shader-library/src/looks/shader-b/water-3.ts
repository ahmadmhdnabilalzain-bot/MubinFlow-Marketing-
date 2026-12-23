// Water, part one: surfaces, depths and what falls on them, continued.
import { own, type OwnLook } from "./kit";

export const WATER_3: OwnLook[] = [
own({ id: "arc-fountain", family: "water", name: "Fountain arcs",
  about: "Jets of water rising and falling in a lit evening display.",
  use: "Malls, plazas, festivals and evening city events.",
  avoid: "Daytime retail.",
  col: "#070b1c #bfe4ff #ffcf87 #101a33",
  names: "Night,Water,Lamp,Pool",
  dials: "Jet count:3:13:7|Height:0.5:1.5:1|Spray:0:1:0.6",
  mood: "bold playful", body: `vec3 look(vec2 p){
float base=-.55;
vec3 c=mix(BG,C,sat(-p.y*.8+.2));
float n=floor(S(0));
float y=p.y-base;float my=y<0.?-y*1.6:y;
float wob=y<0.?sin(p.y*90.+T*4.)*.008:0.;
float fade=y<0.?.35*exp(y*2.4):1.;
for(int i=0;i<13;i++){float f=float(i);if(f>=n)break;
float t=f-(n-1.)*.5;
float x=p.x+wob-t*(2.4/n);
float H=S(1)*(.55+.4*sin(T*2.+abs(t)*1.1)+.1*sin(T*3.+t));
H*=1.-abs(t)/n*.5;
if(my>H+.1)continue;
float u=my/H;
float w=.012+.06*u*u+.012*S(2);
float fall=pow(sat(u),2.);
float d=min(abs(x-t*.02*u),abs(abs(x)-.09*sqrt(sat(1.-u))-.012));
vec2 fq=vec2(f*7.+x*40.,my*14.-LP*56.);
float flow=.6+.4*mix(vn(fq),vn(fq+vec2(0,56.)),LP);
float m=(exp(-d*d/(w*w))+exp(-abs(x)*18.)*S(2)*.3*fall)
*flow*smoothstep(H+.05,H-.05,my);
c+=mix(C*0.+B,A,sat(u*1.6))*m*.75*fade;}
c+=B*exp(-abs(y)*40.)*.4;
return c;}` }),
own({ id: "swirl-pour", family: "water", name: "Cream in coffee",
  about: "Cream turning into coffee in a slow spiral, seen from above.",
  use: "Coffee shops, dessert counters and barista courses.",
  avoid: "Anything far from food and drink.",
  col: "#2a1206 #8a4a1f #f3dfc0 #120804",
  names: "Coffee,Crema,Cream,Cup shade",
  dials: "Spiral:1:8:4|Cream:0.2:1:0.6|Cup size:0.6:1.3:1",
  mood: "calm editorial", body: `vec3 look(vec2 p){
float R=.86*S(2);float r=length(p);
vec2 q=p/R;float rr=length(q);
float a=atan(q.y,q.x);
float tw=a+S(0)*(1.-sat(rr))*1.4+sin(T)*.6-rr*2.;
vec2 w=vec2(cos(tw),sin(tw))*rr;
float n=fbm(w*3.+vec2(fbm(w*4.+lp(.3)),0));
float arm=smoothstep(1.-S(1)*1.15,1.,.5+.5*sin(tw*2.+n*5.));
float thin=pow(.5+.5*sin(tw*5.+n*9.),6.)*S(1);
float ring=fbm(w*9.);
vec3 cof=mix(BG,A,sat(rr*rr*.9+ring*.45-.15));
vec3 liq=mix(cof,B,sat(arm*(.55+n*.7)*exp(-rr*rr*1.1)+thin*.3
*(1.-rr)));
liq+=A*step(.93,hs(floor(q*38.)))*smoothstep(.7,.98,rr)*.9;
float rim=abs(r-R-.055)-.055;
vec3 bg=C*(1.+.6*fbm(p*2.));
bg*=1.-soft(length(p-vec2(.07,-.09))-R-.1,.12)*.6;
float lit=sat(dot(p/r,normalize(vec2(-.5,.7)))*.5+.5);
vec3 cup=mix(B*.55,B*1.08,pow(lit,2.));
vec3 c=mix(bg,cup,ink(rim));
liq*=1.-smoothstep(.82,1.,rr)*.35*lit;
return mix(c,liq,ink(r-R));}` }),
];
