// Water, part two: reflections, weather and liquids that are not water.
import { own, type OwnLook } from "./kit";

export const WATER_2: OwnLook[] = [
own({ id: "skyline-mirror", family: "water", name: "Creek reflection",
  about: "A night skyline broken up in the water below it.",
  use: "Property, city tours, hotels and corporate openings.",
  avoid: "Rural or nature brands.",
  col: "#0a1230 #ffd38a #101022 #e0708a",
  names: "Night sky,Windows,Towers,Dusk glow",
  dials: "Tower count:8:30:17|Ripple:0:1:0.6|Lights on:0.1:0.8:0.35",
  mood: "bold calm", body: `vec3 city(vec2 p){
float hz=-.2;
vec3 c=mix(C*.55,BG,sat((p.y-hz)*1.5));
float n=S(0)/2.6;
for(int k=0;k<2;k++){float f=float(k);
float x=p.x*n*(1.+f*.35)+f*4.3;float i=floor(x),fx=fract(x);
float h=hs(vec2(i,f+1.));
float top=hz+(.12+h*h*.85)*(1.-f*.45);
float w=.34+.14*hs(vec2(i,9.));
float m=step(abs(fx-.5),w)*step(p.y,top)*step(hz,p.y);
float spire=step(abs(fx-.5),.025)*step(p.y,top+.1)*step(top,p.y)
*step(.7,h);
vec3 tc=mix(B,BG,.45-f*.35);
vec2 wc=vec2(floor(fx*9.),floor(p.y*46.));
float lit=step(1.-S(2),hs(wc+i*7.+f))*step(.3,fract(fx*9.))
*step(.4,fract(p.y*46.));
float blink=.75+.25*sin(T+hs(wc)*TAU);
c=mix(c,tc+A*lit*blink*(.55+.35*f),max(m,spire));}
return c;}
vec3 look(vec2 p){
float hz=-.2;if(p.y>=hz)return city(p);
float d=hz-p.y;
float w=sin(d*95./(1.+d*2.)-T*3.+sin(p.x*9.+T)*1.5)
+.6*sin(d*41.-T*2.+p.x*4.);
float x=p.x+w*S(1)*.012*(1.+d*4.)
+(ln(vec2(p.x*6.,d*30.),.5)-.5)*S(1)*.08;
vec3 c=city(vec2(x,hz+d*1.05+w*S(1)*.01));
c+=city(vec2(x,hz+d*1.3))*.25;
c*=.68*(1.-d*.25);
c+=BG*.35+C*pow(sat(w*.6),4.)*.12;
return mix(c,A*.8,exp(-d*140.)*.5);}` }),
own({ id: "mangrove-still", family: "water", name: "Mangrove calm",
  about: "Mangrove crowns mirrored in still green morning water.",
  use: "Eco tours, kayaking, sustainability and nature schools.",
  avoid: "Fast, high-energy offers.",
  col: "#cfe3da #14402f #5f8f6a #f4d9a8",
  names: "Morning sky,Deep leaf,Far leaf,Low sun",
  dials: "Growth:0.5:1.5:1|Stillness broken:0:1:0.35|Mist:0:1:0.5",
  mood: "calm quiet", body: `float crown(vec2 p,float n,float sd,float h){
float x=p.x*n+sd;float m=9.;
for(int j=-1;j<=1;j++){float i=floor(x)+float(j);
float a=hs(vec2(i,sd)),b=hs(vec2(i+3.,sd));
vec2 o=vec2((i+.5+(a-.5)*.7-sd)/n,h*(.45+.55*b));
vec2 d=p-o;d.y*=1.5;
float r=(.42+.3*a)/n;
float e=length(d)-r-(vn(p*26.+sd)-.5)*.09-(vn(p*70.)-.5)*.035;
m=min(m,e);
m=min(m,max(abs(p.x-o.x-(p.y-o.y)*(a-.5)*.5)-.006,
p.y-o.y));}
m=min(m,p.y-h*.22-(vn(p*14.+sd)-.5)*.07);
return m;}
vec3 scene(vec2 p){
vec3 c=mix(BG,BG*.86,sat(p.y));
c+=C*exp(-dot(p-vec2(.55,.35),p-vec2(.55,.35))*4.)*.8;
c=mix(c,mix(B,BG,.5),ink(crown(p,3.3,5.,.5*S(0))));
c=mix(c,BG,S(2)*.4*exp(-abs(p.y)*6.));
c=mix(c,A,ink(crown(p+vec2(.7,0),1.7,9.,.42*S(0))
+soft(abs(p.x-.1)-.55,.5)*.2));
return c;}
vec3 look(vec2 p){
float hz=-.22;vec2 q=p-vec2(0,hz);
if(q.y>=0.)return scene(q);
float d=-q.y;
float w=sin(d*70./(1.+d*3.)-T*2.+sin(p.x*3.+T)*1.2);
float patch1=smoothstep(.35,.7,ln(vec2(p.x*1.4,d*7.),.3));
float x=p.x+w*S(1)*(.004+patch1*.03);
vec3 c=scene(vec2(x,d*1.04+w*S(1)*.006));
c=mix(c,c*vec3(.66,.8,.76),sat(.45+d));
c+=BG*patch1*S(1)*.13;
c=mix(c,BG,S(2)*exp(-d*24.)*.55);
return c;}` }),
own({ id: "frost-crack", family: "water", name: "Frost creeping",
  about: "Ice feathers growing in from the edges of a cold pane.",
  use: "Air conditioning, cold chain, freezers and frozen desserts.",
  avoid: "Warm comfort brands.",
  col: "#0e3450 #e9fbff #7cc6dc", names: "Cold glass,Ice,Ice shade",
  dials: "Growth:0.2:1:0.6|Feather scale:2:9:4.5|Glint:0:1:0.6",
  mood: "precise calm", body: `vec3 look(vec2 p){
float asp=u_res.x/u_res.y;
float edge=max(abs(p.x)/asp,abs(p.y));
float grow=S(0)*(.85+.15*sin(T));
vec3 c=BG*(1.15-.4*dot(p*.5,p*.5))+C*ln(p*1.3,.15)*.1;
float ice=0.,fine=0.;
for(int k=0;k<3;k++){float f=float(k);float sc=S(1)*(1.+f*.75);
vec2 g=p*sc+f*5.3;vec2 i=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y);
vec2 h=h2(id+f);vec2 d=g-id-h;
float e=max(abs((id.x+h.x-f*5.3)/sc)/asp,
abs((id.y+h.y-f*5.3)/sc));
float on=smoothstep(1.-grow*.95,1.-grow*.95+.3,e);
if(on<.01)continue;
float r=length(d),a=atan(d.y,d.x)+hs(id+7.)*TAU;
float sa=abs(mod(a,1.0472)-.5236);
vec2 q=r*vec2(cos(sa),sin(sa));
float len=.45+.5*hs(id+2.);
float stem=abs(q.y)-.022*(1.-q.x/len);
float br=abs(fract((q.x-q.y*.58)*7.)-.5)/7.-.012*(1.-q.x/len);
br=max(br,q.y-(len-q.x)*.42);
float m=min(stem,br);
ice=max(ice,(1.-smoothstep(0.,.03,m))*step(q.x,len)*on);
fine=max(fine,exp(-r*3.)*on);}}
float rim=smoothstep(1.-grow*.7,1.08,edge+(fbm(p*9.)-.5)*.3);
c=mix(c,C,rim*.75+fine*.22);
c=mix(c,A,ice*(.55+.4*edge));
float tw=step(.985,hs(floor(p*90.)))*pow(sat(sin(T*3.+hs(floor(p*90.)
+1.)*TAU)),6.);
return c+A*tw*S(2)*(rim+ice);}` }),
own({ id: "mist-ranges", family: "water", name: "Mountain mist",
  about: "Rocky ranges with morning mist pooling between them.",
  use: "Hiking, mountain lodges, road trips and camping.",
  avoid: "Indoor or urban brands.",
  col: "#f6d9bd #34425e #b58a8c #fff3e4",
  names: "Dawn sky,Near rock,Far rock,Mist",
  dials: "Ranges:3:7:5|Mist:0:1:0.65|Ruggedness:0:1:0.6",
  mood: "calm editorial", body: `vec3 look(vec2 p){
vec3 c=mix(BG,mix(BG,B,.55),sat(p.y*.8));
vec2 s=p-vec2(-.55,.42);c+=C*ink(length(s)-.11)+C*exp(-length(s)*3.)*.4;
float n=floor(S(0));
for(int i=0;i<7;i++){float f=float(i);if(f>=n)break;float t=(f+1.)/n;
float x=p.x*(1.1+t*.6)+f*5.3;
float jag=abs(fract(x*.9)-.5)*.3+abs(fract(x*2.3+.3)-.5)*.12;
float y=.42-t*1.05+(fbm(vec2(x*1.4,f))-.5)*(.45+S(2)*.5)
+(jag*.4+(fbm(vec2(x*9.,f))-.5)*.12)*S(2);
float m=ink(p.y-y);
vec3 rock=mix(B,A,t*t);
float face=sat((fbm(vec2(x*5.+p.y*2.,p.y*9.))-.45)*3.);
rock=mix(rock,rock*1.25+C*.05,face*t*.6);
c=mix(c,rock,m);
float drift=fbm(vec2(p.x*1.6+sin(T+f)*.35+f*3.,p.y*5.+cos(T)*.15));
float mist=exp(-pow((p.y-(y-.2))*4.2,2.))*(.35+drift);
c=mix(c,mix(C,BG,.3),sat(mist*S(1)*(1.-t*.35)));}
return c;}` }),
own({ id: "honey-pour", family: "water", name: "Honey pour",
  about: "A thick thread of honey coiling into a glowing pool.",
  use: "Honey sellers, bakeries, date syrup and breakfast menus.",
  avoid: "Non-food brands.",
  col: "#3a1c08 #f0a419 #fff1b8 #a85305",
  names: "Table shade,Honey,Shine,Deep honey",
  dials: "Stream width:0.5:1.6:1|Coil:0:1:0.6|Pool size:0.6:1.3:1",
  mood: "playful calm", body: `vec3 look(vec2 p){
vec3 c=mix(BG,C*.55,exp(-dot(p-vec2(-.5,.4),p-vec2(-.5,.4))*1.1));
float py=-.52;float s=S(2);
vec2 e=vec2(p.x/(1.05*s),(p.y-py)/(.27*s));
float r=length(e)+(fbm(e*2.+lp(.1))-.5)*.08;
float a=atan(e.y,e.x);
float ring=sin(r*26.-T*3.+a)*exp(-r*2.6)*S(1);
vec3 pool=mix(B,C,sat(r*1.1-.1));
pool+=A*pow(sat(1.-abs(r-.82)*9.),2.)*sat(e.y*-.8+e.x*-.5+.4)*.8;
pool+=A*pow(sat(ring),3.)*.9;pool*=1.-sat(-ring)*.3;
pool+=A*soft(length((e-vec2(-.42,.35))*vec2(1.,2.2))-.12,.14)*.45;
c*=1.-soft(length(e-vec2(.05,-.25))-1.,.18)*.45;
c=mix(c,pool,ink((r-1.)*.25*s));
float y=p.y-py;
if(y>-.02){
float coil=S(1)*exp(-y*7.);
float x=p.x-sin(y*34.-T*6.)*.085*coil-sin(p.y*3.+T)*.012;
float w=.022*S(0)*(1.+1.8*exp(-y*16.)+.12*sin(p.y*9.+T*5.));
float u=x/w;
if(abs(u)<1.3){float z=sqrt(sat(1.-u*u));
vec3 st=mix(C,B,z*z)+A*pow(sat(1.-abs(u+.45)*2.6),2.);
st+=A*pow(sat(abs(u)),5.)*.35;
c=mix(c,st,soft(abs(x)-w,.004));}}
return c;}` }),
own({ id: "lava-glow", family: "water", name: "Molten seams",
  about: "A dark crust drifting over molten light in its cracks.",
  use: "Forges, grills, spice heat, gaming and fitness drive.",
  avoid: "Calm care services.",
  col: "#140a08 #ff5a12 #ffd36b #35201a",
  names: "Crust,Molten,White heat,Crust light",
  dials: "Plate size:1.2:5:2.4|Heat:0.3:1.4:1|Drift:0:1:0.6",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec2 d=vec2(sin(T),cos(T))*S(2)*.25;
vec2 w=vec2(fbm(p*2.+d),fbm(p*2.+4.-d))-.5;
vec2 q=p*S(0)+w*.9;
vec3 v=vor(q);float crack=v.y-v.x;
float h=fbm(q*3.+w*2.);
float hx=fbm((q+vec2(.06,0))*3.+w*2.)-h;
float hy=fbm((q+vec2(0,.06))*3.+w*2.)-h;
vec3 n=normalize(vec3(-hx*9.,-hy*9.,1.));
float lit=sat(dot(n,normalize(vec3(-.5,.6,.55))));
vec3 crust=mix(BG,C,lit*(.4+h));
float glow=exp(-crack*7.)*S(1);
float hot=exp(-crack*26.)*S(1);
float flow=fbm(q*5.+lp(1.2));
vec3 c=crust+A*glow*(.35+.5*flow);
c=mix(c,A*1.1,sat(hot*(.6+flow)));
c=mix(c,B,sat((hot-.45)*1.8*(.4+flow)));
c+=A*pow(sat(1.-v.x*1.3),2.)*.04*S(1);
return c;}` }),
own({ id: "bubble-column", family: "water", name: "Laundry suds",
  about: "A rising bank of soap suds with rainbow-thin walls.",
  use: "Laundries, car washes, pet grooming and home cleaning.",
  avoid: "Premium or serious matters.",
  col: "#bfe3ef #ffffff #6bb3d6 #f2b8cf",
  names: "Water,Suds,Film shade,Film tint",
  dials: "Suds level:0.1:0.9:0.5|Bubble size:0.6:1.8:1|Churn:0:1:0.6",
  mood: "playful calm", body: `vec3 look(vec2 p){
float lev=-1.+S(0)*1.7+sin(p.x*2.6+T)*.07+(fbm(p*3.)-.5)*.3;
vec3 c=mix(BG,B,sat(-p.y*.6+.2));
c+=A*pow(sat(sin(p.x*5.+p.y*2.+sin(T)*2.)),8.)*.12;
for(int k=0;k<3;k++){float f=float(k);
float sc=(3.4+f*2.6)/S(1);
vec2 g=p*sc+f*9.;g+=vec2(sin(T+g.y*.6),cos(T+g.x*.5))*S(2)*.28;
vec2 i=floor(g);
float best=9.;vec2 bd=vec2(0);float br=0.,bh=0.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y);
vec2 h=h2(id+f*3.);vec2 d=g-id-h;
float wy=(id.y+h.y-f*9.)/sc;
float up=step(lev+.12*f,wy);
if(up>0.&&hs(id+f+8.)>.07)continue;
float r=.34+.42*hs(id+f);if(up>0.)r*=.4;
float e=length(d)/r;
if(e<best){best=e;bd=d/r;br=r;bh=h.x;}}
if(best<1.){float z=sqrt(1.-best*best);
vec3 film=mix(B,C,.5+.5*sin(bh*20.+atan(bd.y,bd.x)*2.+T));
vec3 bub=mix(c,A,.34+f*.09);
bub=mix(bub,film,pow(1.-z,1.3)*.85);
bub+=A*soft(length(bd-vec2(-.4,.45))-.14,.08);
bub+=A*soft(length(bd-vec2(.45,-.4))-.07,.07)*.6;
c=mix(c,bub,1.-smoothstep(.93,1.,best));}}
return c;}` }),
own({ id: "drop-crown", family: "water", name: "Falling drop",
  about: "A drop striking milk or paint and throwing up a crown.",
  use: "Dairy, smoothie bars, paint shops and product openings.",
  avoid: "Water-saving campaigns.",
  col: "#c4314b #fff7ef #ffd9cf #7d1530",
  names: "Ground,Liquid,Liquid shade,Depth",
  dials: "Crown points:6:18:11|Crown height:0.3:1.2:0.75|Droplets:0:1:0.7",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec3 c=mix(C,BG,exp(-dot(p-vec2(0,.25),p-vec2(0,.25))*.7));
float ph=fract(LP*2.);
float sy=-.45;
float rise=sat((ph-.3)/.35),fall=sat((ph-.65)/.35);
float H=S(1)*.55*sin(rise*1.5708)*(1.-fall*fall);
float R=.12+.48*sqrt(sat(ph-.3));
float live=step(.3,ph)*(1.-fall);
if(p.y<sy){float d=sy-p.y;
c=mix(B,A,exp(-d*4.))*.98;
float z=1./(d+.15);
float rr=length(vec2(p.x*z*.6,z-3.));
c=mix(c,B*.86,sat(sin(rr*11.-ph*TAU*3.))*exp(-d*2.5)*.45);}
c=mix(c,A,ink(p.y-sy-.012*sin(p.x*11.+T*2.)));
float u=p.x/R;
if(abs(u)<1.25&&live>0.){
float n=floor(S(0));float ang=asin(clamp(u,-1.,1.));
float spike=pow(.5+.5*cos(ang*n),6.);
float top=sy+H*(.5+.5*spike)*(.85+.15*u*u);
float wall=max(abs(p.x)-R*(1.+.22*sat((p.y-sy)/max(H,.01))),
p.y-top);
wall=max(wall,sy-.02-p.y-.05*sqrt(sat(1.-u*u)));
vec3 wc=mix(B,A,sat(abs(u)*.8+(p.y-sy)*1.6));
wc+=A*pow(sat(1.-abs(u+.55)*4.),2.)*.3;
c=mix(c,wc,ink(wall));
for(int i=0;i<19;i++){float a=(float(i)/n-.5)*TAU*.5;
if(float(i)>n)break;
vec2 tip=vec2(sin(a)*R*1.22,sy+H*(.92+.15*sin(a)*sin(a)));
float fly=sat((ph-.45)*2.2)*S(2);
vec2 o=tip+vec2(sin(a)*.14,.22-fall*.5)*fly;
float rd=.03*(1.-fall*.5);
c=mix(c,ball(p-o,rd,A,A,normalize(vec3(-.5,.6,.6))),
ink(length(p-o)-rd)*step(.45,ph));}}
if(ph<.3){float t=ph/.3;
vec2 q=p-vec2(0,1.15-(1.15-sy)*t*t);
q.y/=1.+max(q.y,0.)*3.+t*.25;
c=mix(c,ball(q,.085,A,A,normalize(vec3(-.5,.6,.6))),
ink(length(q)-.085));}
return c;}` }),
own({ id: "aqua-screen", family: "water", name: "Jellyfish tank",
  about: "Glowing jellyfish pulsing upward through dark water.",
  use: "Aquariums, kids science days and sleep or calm apps.",
  avoid: "Food and trade services.",
  col: "#05102a #9fd8ff #e59adf #ffe1b5",
  names: "Deep,Bell one,Bell two,Core light",
  dials: "Jellyfish:2:8:5|Pulse:0:1:0.7|Trail length:0.3:1.2:0.8",
  mood: "quiet playful", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.7*sat(p.y*.6+.4));
for(int i=0;i<8;i++){float f=float(i);if(f>=floor(S(0)))break;
vec2 h=h2(vec2(f,14.));
float dep=.5+.5*hs(vec2(f,3.));
float beat=sin(T*3.+f*1.9);
vec2 o=vec2((fract(f*.618+.3)-.5)*2.7,
(h.y-.5)*1.1+.2+.09*sin(T+f*2.)+beat*.02);
o.x+=sin(T+f)*.08;
vec2 q=rot(sin(T+f*3.)*.22)*(p-o)/(.55+dep*.5);
float sq=1.+beat*.16*S(1);
vec2 b=vec2(q.x/(.24*sq),q.y/(.19/sq));
float r=length(b);
float under=-.12+.05*cos(b.x*14.+T*3.)*(1.-b.x*b.x*.5);
float m=ink((r-1.)*.15)*smoothstep(under-.04,under+.04,b.y);
vec3 col=mod(f,2.)<1.?A:B;
float rim=pow(sat(r),5.);
float rib=pow(.5+.5*cos(atan(b.x,b.y+.5)*26.),4.);
vec3 bell=col*(.14+rim*.8+rib*.22*sat(b.y));
bell+=C*exp(-dot(b-vec2(0,.3),b-vec2(0,.3))*7.)*.6;
c+=bell*m*(.4+dep*.6);
c+=col*exp(-length(q)*7.)*.13;
float ty=-q.y-.02;
if(ty>0.&&ty<S(2)*.75){
for(int k=0;k<5;k++){float g=float(k)-2.;
float x=q.x-g*.075*sq*(1.-ty*.35)
-sin(ty*13.-T*3.+g+f)*.028*ty*2.2;
c+=col*exp(-x*x*26000.)*(1.-ty/(S(2)*.75))*.5*dep;}}}
vec2 m=p*30.;m.y-=LP*30.;m.y=mod(m.y,60.);
return c+A*step(.987,hs(floor(m)))*soft(length(fract(m)-.5)-.15,.15)*.3;}` }),
own({ id: "rain-street", family: "water", name: "Wet pavement",
  about: "Rain on a night street, shop light smeared in the wet.",
  use: "Delivery in any weather, late opening and indoor venues.",
  avoid: "Sun and summer campaigns.",
  col: "#06080f #ff9d5c #6cc6d8 #f0e6d2",
  names: "Night,Warm sign,Cool sign,Window",
  dials: "Rain:0:1:0.6|Smear:0.3:1.5:1|Shopfronts:2:8:5",
  mood: "bold calm", body: `vec3 lights(float x,float y){
vec3 s=vec3(0);float n=floor(S(2));
for(int i=0;i<8;i++){float f=float(i);if(f>=n)break;
float o=((f+.5)/n-.5)*3.+(hs(vec2(f,1.))-.5)*.25;
float w=.07+.12*hs(vec2(f,2.));
float yo=.14+.24*hs(vec2(f,3.));
float m=soft(abs(x-o)-w,.02)*soft(abs(y-yo)-.06-.07*hs(vec2(f,4.)),.02);
vec3 col=mod(f,3.)<1.?A:(mod(f,3.)<2.?B:C*.8);
float mull=.75+.25*step(.12,fract((x-o)*14.));
s+=col*m*mull*(.85+.15*sin(T+f*2.));
s+=col*exp(-length(vec2((x-o)*3.,(y-yo)*6.))*2.)*.14;}
return s;}
vec3 look(vec2 p){
float hz=-.05;vec3 c=BG;
if(p.y>hz){c+=BG*fbm(p*3.)+lights(p.x,p.y);}
else{float d=hz-p.y;
float tex=fbm(vec2(p.x*9./(1.+d),d*24./(1.+d*2.)));
float puddle=smoothstep(.42,.62,fbm(vec2(p.x*1.5,d*4.5)+4.));
float x=p.x+(tex-.5)*(.02+(1.-puddle)*.12);
for(int k=0;k<9;k++){float t=float(k)/8.;
float spread=(t-.5)*d*S(1)*(1.-puddle*.8);
c+=lights(x+(tex-.5)*.05*t,d*.75+spread)*(.14+puddle*.04);}
c*=.7+puddle*.55;
c+=BG*tex;
vec2 g=vec2(p.x*9./(d+.3),2./(d+.15));
vec2 i=floor(g),q=fract(g)-.5;float h=hs(i);
float ph=fract(LP*5.+h);
float ring=abs(length(q)-ph*.45)-.025;
c+=C*soft(ring,.04)*(1.-ph)*puddle*step(.55,h)*S(0)*.4;}
for(int k=0;k<2;k++){float f=float(k);float sc=38.+f*30.;
vec2 g=vec2((p.x+p.y*.12)*sc,p.y*(5.+f*3.)+LP*(64.+f*32.));
float i=floor(g.x),j=floor(g.y+hs(vec2(i,f))*7.);
float y=fract(g.y+hs(vec2(i,f))*7.);
j=mod(j,64.+f*32.);
float on=step(1.-S(0)*.3,hs(vec2(i,j)));
float line1=soft(abs(fract(g.x)-.5)-.04,.1)*sin(y*3.14159);
c+=C*on*line1*(.14-f*.05)*(.5+lights(p.x,.2).r*2.);}
return c;}` }),
];
