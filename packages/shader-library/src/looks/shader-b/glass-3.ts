// Glass, part one: what a pane, a drop or a solid does to what is, continued.
import { own, type OwnLook } from "./kit";

export const GLASS_3: OwnLook[] = [
own({ id: "shelf-glow", family: "glass", name: "Lit shelves",
  about: "Edge-lit glass shelves with bottles seen in silhouette.",
  use: "Perfume, cosmetics, pharmacy and boutique retail.",
  avoid: "Services with nothing on a shelf.",
  col: "#0a0b10 #9fe0d0 #c98d5e #f5f7f6",
  names: "Room,Shelf edge,Liquid,Glint",
  dials: "Bottles:3:9:6|Glow:0:1:0.6|Light travel:0:1:0.6",
  mood: "quiet precise", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.5*sat(1.-length(p)*.6));
float n=floor(S(0));
for(int s=0;s<2;s++){float y=s==0?.02:-.72;
float x=p.x*n/2.8+float(s)*.5;float i=floor(x);
float f=(fract(x)-.5)*2.8/n;
float h=hs(vec2(i,float(s)));
float w=min(.09+.09*h,1.1/n*.9),ht=.18+.24*fract(h*7.);
vec2 q=vec2(f,p.y-y-ht);
float body=box(q,vec2(w,ht),h>.5?w*.9:.02);
float neck=box(q-vec2(0,ht+.05),vec2(w*.28,.06),.01);
float cap=box(q-vec2(0,ht+.13),vec2(w*.42,.035),.012);
float d=min(body,neck);
float sweep=exp(-pow((p.x-sin(T)*1.7*S(2))*2.5,2.));
float level=step(q.y,ht*(.3+.5*fract(h*3.))+.004*sin(q.x*40.+T*2.));
float edge=exp(-abs(d)*110.);
vec3 liq=B*(.25+.6*exp(-(q.y+ht)*6.))*level*(.7+sweep*.5);
c=mix(c,c*.6+liq+A*.05,ink(d));
c+=A*edge*(.12+.3*sweep+.25*exp(-(q.y+ht)*9.));
c+=C*ink(d)*soft(abs(q.x+w*.55)-.006,.006)*(.2+sweep*.5);
c=mix(c,B*(.35+.4*sat(1.-abs(q.x/w+.4)*2.)),ink(cap));
float dy=p.y-y;
c+=A*exp(-abs(dy)*160.)*(.55+.35*sweep);
c+=A*S(1)*.22*exp(-abs(dy)*9.)*(dy>0.?1.:.45);}
return c;}` }),
own({ id: "ice-cubes", family: "glass", name: "Ice and cold",
  about: "Tumbled ice cubes lit from below on a deep cold ground.",
  use: "Juice bars, beverages, seafood and cooling services.",
  avoid: "Warm comfort brands.",
  col: "#06141f #bfeaf2 #2f8fb0 #ffffff",
  names: "Deep,Ice,Under light,Glint",
  dials: "Cube size:0.6:1.4:1|Bob:0:1:0.5|Clouding:0:1:0.5",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec3 c=mix(BG,B*.7,exp(-length(p-vec2(0,-1.))*1.2));
for(int i=0;i<9;i++){float f=float(i);vec2 h=h2(vec2(f,12.));
float r=(.2+.14*h.x)*S(0);
vec2 o=vec2((fract(f*.618+.1)-.5)*2.6,(fract(f*.29+.2)-.5)*1.4);
o.y+=sin(T+f*2.)*.07*S(1);
vec2 q=rot(h.y*3.+sin(T+f)*.25*S(1))*(p-o);
float d=box(q,vec2(r),r*.34);
if(d>.05){continue;}
vec2 wob=(vec2(vn(q*9.+f),vn(q*9.+f+4.))-.5);
float inner=box(q-vec2(r*.16,r*.2)+wob*.06,vec2(r*.58),r*.2);
float m=ink(d);
vec3 ice=mix(c,B,.35)+A*sat(1.+d/r*1.6)*.3;
ice=mix(ice,mix(B,A,.45+wob.x),ink(inner)*.4);
ice+=A*pow(fbm(q*7.+f),3.)*S(2)*1.4;
ice+=C*soft(abs(d+r*.1)-.008,.012)*sat((q.y-q.x)/r)*.7;
ice+=A*soft(abs(inner)-.004,.01)*.3;
ice+=B*sat(-q.y/r)*.35;
c=mix(c,ice,m);c+=A*exp(-abs(d)*80.)*.25;}
return c;}` }),
];
