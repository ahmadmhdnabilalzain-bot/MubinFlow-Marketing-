// Fabric, part one: how cloth folds, weaves and takes the light, continued.
import { own, type OwnLook } from "./kit";

export const FABRIC_3: OwnLook[] = [
own({ id: "rope-lay", family: "fabric", name: "Laid rope",
  about: "Thick twisted ropes turning slowly, strand by strand.",
  use: "Marinas, dhow trips, climbing and outdoor outfitters.",
  avoid: "Soft beauty brands.",
  col: "#0c2230 #cda97a #7c5a37 #f6e6c8",
  names: "Water dark,Fibre,Fibre shade,Fibre light",
  dials: "Rope count:1:6:3|Twist:2:10:5|Sag:0:1:0.5",
  mood: "bold editorial", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.25*ln(p*2.,.3));
float n=floor(S(0));
for(int k=0;k<6;k++){float f=float(k);if(f>=n)break;
float y0=(f-(n-1.)*.5)*(1.6/max(n,1.6));
float sag=S(2)*.18*(p.x*p.x*.5-.4)*(1.+.15*sin(T+f));
float r=min(.17,.55/n);
float v=(p.y-y0-sag-.02*sin(p.x*2.+T+f))/r;
c*=1.-soft(abs(v+.55)-.95,.5)*.45;
if(abs(v)>1.1)continue;
float z=sqrt(sat(1.-v*v));
float dir=mod(f,2.)<1.?1.:-1.;
float ph=(p.x*S(1)*.4/r*.17+asin(clamp(v,-1.,1.))*.5)*dir
+LP*dir;
float s=fract(ph*3.);
float strand=sqrt(sat(1.-pow(s*2.-1.,2.)));
float fib=sin((s*.9+v*1.3)*38.+p.x*9.)*.5+.5;
float l=z*(.3+.8*strand)*(.8+.3*sat(v+.5));
vec3 col=mix(BG,B,sat(l*2.));
col=mix(col,A,sat(l*1.6-.4+fib*.2));
col=mix(col,C,sat(l*2.4-1.7)*fib);
c=mix(c,col,soft(abs(v)-.93-.07*strand,.03));}
return c;}` }),
];
