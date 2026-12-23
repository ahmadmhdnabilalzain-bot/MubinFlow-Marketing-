// Water, part one: surfaces, depths and what falls on them.
import { own, type OwnLook } from "./kit";

export const WATER_1: OwnLook[] = [
own({ id: "pool-tiles", family: "water", name: "Pool floor",
  about: "Caustic light dancing over small tiles under clear water.",
  use: "Pools, villas, swim schools and summer offers.",
  avoid: "Pages where a busy bright ground hurts reading.",
  col: "#0b6f8c #4fd0d8 #f4fffb #07475c",
  names: "Deep tile,Shallow tile,Light,Grout",
  dials: "Tile count:3:12:7|Caustic strength:0:1:0.7|Ripple:0:1:0.5",
  mood: "playful calm", body: `float cau(vec2 p){float v=1.;
for(int k=0;k<2;k++){vec3 w=vor(p*(1.+float(k)*.6)+float(k)*7.);
v*=1.-smoothstep(0.,.45,w.y-w.x)*.9;}return pow(v,.35);}
vec3 look(vec2 p){
vec2 w=vec2(ln(p*2.,.45),ln(p*2.+5.,.45))-.5;
vec2 q=p+w*S(2)*.22;
vec2 g=q*S(0);vec2 i=floor(g),f=fract(g)-.5;
vec3 tile=mix(BG,A,.25+.35*hs(i)+.35*sat(p.y*.6+.4));
vec3 c=mix(C,tile,ink(box(f,vec2(.45),.07)/S(0)));
float l=cau(q*2.6+w);
float edge=vor(q*2.6+w).y-vor(q*2.6+w).x;
float line1=pow(sat(1.-edge*2.2),3.);
c+=B*line1*S(1)*.75+B*l*.04;
c+=B*exp(-dot(p-vec2(-.6,.6),p-vec2(-.6,.6))*1.4)*.14;
return c;}` }),
own({ id: "still-drops", family: "water", name: "Rain rings",
  about: "Rings spreading where drops meet a still evening pool.",
  use: "Spas, gardens, water treatment and quiet announcements.",
  avoid: "Loud promotions.",
  col: "#0b1a24 #6f9fb8 #f2c49a", names: "Water,Sky glint,Warm glint",
  dials: "Drop count:3:14:10|Ring reach:0.3:1.2:0.7|Wave height:0:1:0.6",
  mood: "quiet calm", body: `vec3 look(vec2 p){
float hz=1.45;float z=1.6/(hz-p.y);
vec2 g=vec2(p.x*z*1.6,z*2.4);
vec2 slope=vec2(0);
for(int i=0;i<14;i++){float f=float(i);if(f>=floor(S(0)))break;
vec2 o=vec2((fract(f*.618+.31)-.5)*5.,1.3+fract(f*.381+.11)*3.2);
float ph=fract(LP*2.+f*.137);
vec2 d=g-o;float r=length(d);
float front=ph*S(1)*2.6;
float wave=sin((r-front)*17.)*exp(-pow((r-front)*2.6,2.))
*(1.-ph);
slope+=d/max(r,.01)*wave;}
slope*=S(2)*1.1;
vec2 rq=p+slope*.22+vec2(0,(ln(p*vec2(2.,9.),.35)-.5)*.1);
vec3 sky=mix(A*.6,BG,sat(rq.y*.55+.35));
sky+=B*exp(-pow((rq.x-.35)*2.4,2.)-pow((rq.y-.05)*3.,2.))*.7;
sky=mix(sky,BG*.5,smoothstep(.0,.15,vn(vec2(rq.x*3.,1.))*.35
+.12-rq.y)*.0);
float gl=dot(slope,vec2(.4,.9));
return sky+A*sat(gl)*1.1+B*pow(sat(gl),3.)*1.1-BG*sat(-gl)*1.6
+A*sat(length(slope)-.15)*.2;}` }),
own({ id: "glitter-sea", family: "water", name: "Sun on sea",
  about: "Open sea in perspective with a path of broken sunlight.",
  use: "Coast hotels, yacht charter, fishing and UAE travel.",
  avoid: "Inland or office services.",
  col: "#06344a #ffcf8a #e8845a #87b8c4",
  names: "Deep sea,Sun,Horizon warm,Sky",
  dials: "Swell:0:1:0.6|Glitter:0:1:0.7|Sun height:0.05:0.6:0.22",
  mood: "bold calm", body: `vec3 sky(vec2 p,float sy){
vec3 c=mix(B,C,sat(p.y*1.3));c=mix(c,BG*1.3,sat((p.y-.55)*1.4));
float d=length(p-vec2(0,sy));
return c+A*exp(-d*4.)*.6+A*ink(d-.11);}
vec3 look(vec2 p){
float hz=0.;float sy=S(2);
if(p.y>hz){vec3 c=sky(p,sy);
float cl=smoothstep(.5,.8,ln(p*vec2(1.6,6.),.2));
return mix(c,mix(B,A,.4),cl*.3*sat(1.-p.y));}
float z=.3/(hz-p.y+.012);
vec2 g=vec2(p.x*z,z);
float a=S(0);
float wx=cos(g.x*3.+g.y*2.-T*2.)+.7*cos(g.x*7.-g.y*5.+T*3.);
float wz=cos(g.y*5.-T*2.+g.x)+.7*cos(g.y*11.+g.x*4.-T*3.);
float det=sat(3./(z*z*.25+1.));
vec2 n=vec2(wx,wz)*.035*a*(.25+det);
vec2 r=vec2(p.x+n.x*.8,-p.y+n.y*1.4);
vec3 c=mix(sky(r,sy)*.55,BG,sat((hz-p.y)*1.1));
float path=exp(-pow(p.x/(.07+(hz-p.y)*.55),2.));
vec2 gg=vec2(g.x*22.,g.y*16.);
float sp=hs(floor(gg));
float fleck=soft(length((fract(gg)-.5)*vec2(.55,1.6))-.22,.2);
float tw=step(.55,sp)*sat(sin(T*3.+sp*40.))*fleck*sat(det*2.);
float near=sat(1.-z*.08);
c+=A*path*(tw*S(1)*1.3*near+sat(n.y*14.)*.35+.12);
return mix(c,mix(B,A,.35),exp(-(hz-p.y)*26.)*.6);}` }),
own({ id: "deep-rays", family: "water", name: "Under the surface",
  about: "Shafts of sun falling through blue water past bubbles.",
  use: "Diving, aquariums, marine science and water brands.",
  avoid: "Desert, food or heat themes.",
  col: "#021826 #0f7ea0 #c4f4f0", names: "Abyss,Blue water,Sunlight",
  dials: "Shaft count:3:16:8|Bubbles:0:1:0.6|Murk:0:1:0.4",
  mood: "calm quiet", body: `vec3 look(vec2 p){
vec3 c=mix(BG,A,pow(sat(p.y*.5+.55),1.6));
vec2 o=p-vec2(.2,1.9);float a=atan(o.x,-o.y);
float r1=vn(vec2(a*S(0)*3.+2.*sin(T),1.));
float r2=vn(vec2(a*S(0)*6.-3.*sin(T),7.));
float ray=pow(r1*r2*1.7,2.)*exp(-length(o)*.55);
c+=B*ray*.75*(1.-S(2)*.4);
float surf=sat(p.y-.6);
float rip=ln(vec2(p.x*4./(1.5-p.y),9./(1.5-p.y)),.5);
c+=B*surf*smoothstep(.45,.75,rip)*.8;
for(int k=0;k<2;k++){float f=float(k);float sc=6.+f*5.;
vec2 g=p*sc;g.y-=LP*sc*2.*(1.+f);
g.x+=sin(g.y*1.3+T)*.18;
vec2 i=floor(g),q=fract(g)-.5;i.y=mod(i.y,sc*2.);
float h=hs(i+f*9.);
if(h>.93&&abs(i.x/sc+.5-.3*f)<.55){float r=.1+(h-.93)*3.;
float d=length(q)-r;
float ring=exp(-abs(d)*22.)+soft(length(q-vec2(-r*.4,r*.4))-r*.2,.05);
c+=B*ring*S(1)*.55;}}
vec2 m=p*40.+vec2(sin(T),cos(T))*2.;
c+=B*step(.99,hs(floor(m)))*soft(length(fract(m)-.5)-.2,.2)*S(2)*.4;
return c*(1.-.2*dot(p*.5,p*.5));}` }),
own({ id: "ink-bloom", family: "water", name: "Ink in water",
  about: "Clouds of two inks folding slowly into clear water.",
  use: "Art classes, print shops, creative and beauty studios.",
  avoid: "Clinical pages that must look sterile.",
  col: "#f4f1ea #143b63 #d4572f", names: "Water,First ink,Second ink",
  dials: "Curl:0.5:3:1.7|Ink amount:0.2:1:0.6|Fineness:1:4:2",
  mood: "editorial bold", body: `vec3 look(vec2 p){
vec3 c=BG;
for(int k=0;k<2;k++){float f=float(k);
vec2 o=k==0?vec2(-.55,.35):vec2(.65,-.3);
vec2 q=(p-o)*S(2);
vec2 w=vec2(ln(q+f*3.,.35),ln(q+f*3.+5.2,.35))-.5;
vec2 w2=vec2(fbm(q*2.+w*4.),fbm(q*2.+w*4.+3.1))-.5;
float body=length(p-o+w*S(0)*.55+w2*S(0)*.25);
float d=sat(1.-body/(.25+S(1)*.85));
float fil=fbm(q*3.+w2*S(0)*4.);
float dens=sat(d*1.9*(fil*1.9-.35));
dens+=pow(sat(1.-abs(fil-.5)*9.),2.)*d*.55;
vec3 ink1=k==0?A:B;
c*=mix(vec3(1),ink1*(1.-.35*d),sat(dens));}
return c;}` }),
own({ id: "falls-sheet", family: "water", name: "Water wall",
  about: "A sheet of water sliding down a dark stone wall, lit low.",
  use: "Resorts, lobbies, wellness and landscape design.",
  avoid: "Fast offers; it is slow and tall.",
  col: "#0a0e10 #a8d8d4 #3b4a48 #f3c88e",
  names: "Shadow,Water light,Stone,Lamp",
  dials: "Stream count:10:60:28|Flow:0:1:0.7|Lamp:0:1:0.6",
  mood: "quiet editorial", body: `vec3 look(vec2 p){
float row=floor(p.y*5.5);
float bx=p.x*2.2+hs(vec2(row,1.))*3.;
vec2 cell=vec2(floor(bx),row);
vec2 f=vec2(fract(bx),fract(p.y*5.5));
float joint=min(min(f.x,1.-f.x)*.45,min(f.y,1.-f.y)*.18);
float rock=fbm(p*9.+cell*3.);
vec3 c=B*(.3+.5*hs(cell)+rock*.5);
c=mix(BG,c,smoothstep(.004,.016,joint));
float x=p.x*S(0)+sin(p.y*7.)*.15*step(.5,f.y);
float i=floor(x);float h=hs(vec2(i,3.));
float y=p.y*(1.2+h)+LP*floor(2.+h*3.)*4.;
float s=vn(vec2(i*7.,mod(y*3.,12.*(1.+0.))));
float s2=smoothstep(.45,.95,vn(vec2(i*3.+9.,fract(y/4.)*16.)));
float col=pow(sat(1.-abs(fract(x)-.5)*2.2),2.);
c+=A*col*(s2*.85+.1)*S(1)*(.5+h);
c+=A*step(.86,f.y)*.16*(.5+.5*s)
+A*exp(-pow((p.x-.1*sin(T))*1.6,2.))*.12*s2;
float lamp=exp(-(p.y+1.)*2.)*(.7+.3*cos(p.x*5.));
c+=C*lamp*S(2)*(.45+rock*.4);
c+=C*soft(abs(p.y+.86)-.008,.01)*S(2);
float foam=smoothstep(-.78,-1.,p.y)*ln(p*vec2(9.,16.),.8);
return mix(c,A,foam*.8*S(1));}` }),
own({ id: "hydro-beads", family: "water", name: "Water beads",
  about: "Round beads of water standing on a dark coated surface.",
  use: "Car detailing, waterproofing, coatings and skincare.",
  avoid: "Services unrelated to surfaces or care.",
  col: "#10151c #7fb4d8 #ffffff #05070a",
  names: "Surface,Reflected sky,Glint,Shadow",
  dials: "Bead size:0.5:1.6:1|Bead spread:0.2:0.9:0.6|Light turn:0:1:0.6",
  mood: "precise bold", body: `vec3 look(vec2 p){
float grain=(vn(p*vec2(12.,260.))-.5)*.08;
float band=exp(-pow(p.x*.6+p.y-.2-sin(T)*.6*S(2),2.)*2.6);
vec3 c=BG*(1.+grain*3.)+A*band*.22;
float th=2.2+sin(T)*S(2)*.9;vec2 l=vec2(cos(th),sin(th));
for(int k=0;k<2;k++){float f=float(k);
float sc=(k==0?3.2:8.)/S(0);
vec2 g=p*sc+f*19.;vec2 i=floor(g),q=fract(g)-.5;
vec2 h=h2(i+f*5.);if(hs(i+8.+f)>S(1))continue;
q-=(h-.5)*.38;
float r=.1+.2*h.x;
q*=1.+.02*sin(T*3.+atan(q.y,q.x)*3.);
float d=length(q)-r;
c*=1.-soft(length(q+l*r*.55)-r,r*.45)*.55;
if(d>.01)continue;
float u=sat(length(q)/r);
float z=sqrt(1.-u*u);
vec3 w=mix(BG,A,sat(.15+dot(q/r,-l)*.75)*.9)*(.6+z*.5);
w+=A*pow(u,6.)*sat(dot(q/r,-l))*.7;
w+=B*soft(length(q-l*r*.45)-r*.14,r*.12);
w+=B*soft(abs(length(q)-r*.78)-r*.05,r*.1)*sat(dot(q/r,l))*.35;
w=mix(w,C,pow(u,9.)*.5*sat(dot(q/r,l)+.3));
c=mix(c,w,ink(d/sc));}
return c;}` }),
own({ id: "marina-wake", family: "water", name: "Boat wake",
  about: "A small boat from above drawing its wake across blue water.",
  use: "Charters, water taxis, marina berths and delivery by sea.",
  avoid: "Land-only businesses.",
  col: "#083a56 #0f6f8f #eafcff #f2b65e",
  names: "Deep water,Lit water,Foam,Deck",
  dials: "Speed foam:0:1:0.7|Wake spread:0.15:0.6:0.34|Chop:0:1:0.5",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec2 q=rot(-.5)*p;
q.x-=.62+.08*sin(T);q.y+=.04*sin(T*2.);
float chop=ln(p*7.,.6),ch2=ln(p*15.+4.,.5);
vec3 c=mix(BG,A,sat(chop*1.5-.35+(ch2-.5)*S(2)));
c+=B*pow(sat(ch2*1.6-.7),2.)*S(2)*.25;
float back=-q.x;
if(back>0.){float w=back*S(1);
float arm=abs(abs(q.y)-w-.02);
float rip=sin(back*44.-abs(q.y)*30.+T*6.);
float fa=exp(-arm*(30./(1.+back*2.)))*exp(-back*.7);
c=mix(c,B,sat(fa*(.55+.45*rip)*S(0)*1.3));
float inside=soft(abs(q.y)-w,.03);
c+=A*inside*(.5+.5*sin(back*30.+T*4.))*exp(-back*1.2)*.3;
float core=exp(-abs(q.y)/(.025+back*.09))*exp(-back*1.1);
float fm=smoothstep(.3,.75,fbm(vec2(back*14.-LP*28.,q.y*30.)));
c=mix(c,B,sat(core*(.35+fm)*S(0)*1.2));}
float hull=length(vec2(q.x*.42,q.y))-.052*sat(1.-(q.x-.04)*4.);
hull=max(hull,-q.x-.1);hull=max(hull,q.x-.17);
c*=1.-soft(length(vec2((q.x+.01)*.42,q.y+.05))-.06,.04)*.4;
c=mix(c,B,ink(hull));
c=mix(c,C,ink(box(q-vec2(.0,0),vec2(.06,.027),.015)));
return c;}` }),
own({ id: "shore-foam", family: "water", name: "Shore from above",
  about: "Turquoise shallows rolling onto pale sand, seen from above.",
  use: "Beach clubs, family resorts and island day trips.",
  avoid: "Indoor or winter themes.",
  col: "#f1ddb8 #35c4bd #0a6c86 #ffffff",
  names: "Sand,Shallows,Deep,Foam",
  dials: "Surf reach:0.1:0.6:0.32|Foam:0:1:0.7|Coast curve:0:1:0.6",
  mood: "playful calm", body: `vec3 look(vec2 p){
float coast=-.1+p.x*.28+sin(p.x*2.3)*.16*S(2)
+(fbm(p*3.)-.5)*.18;
float tide=sin(T)*S(0)*.35+S(0)*.3*sin(p.x*3.+T);
float d=p.y-coast+tide*.6;
float grain=(hs(floor(p*190.))-.5)*.09;
vec3 sand=BG*(1.+grain)*(.95+.1*fbm(p*14.));
float wet=smoothstep(-.3,0.,d);
sand=mix(sand,BG*vec3(.72,.7,.68),wet);
float depth=sat(d*1.3);
vec3 sea=mix(A,B,depth);
vec3 w=vor(p*7.+vec2(fbm(p*5.+lp(.3))));
sea+=C*pow(sat(1.-(w.y-w.x)*2.5),3.)*.2*(1.-depth);
vec3 c=mix(sand,mix(sand,sea,sat(d*7.+.35)),ink(-d));
float lace=smoothstep(.0,.35,(w.y-w.x));
float f1=exp(-abs(d)*26.)+exp(-max(d,0.)*9.)*(1.-lace)*ink(-d);
float wave=fract(LP*2.);
float d2=p.y-coast-.55+wave*.5+(fbm(p*6.)-.5)*.09;
f1+=exp(-abs(d2)*30.)*sin(wave*3.14159)*(.4+.6*fbm(p*20.));
return mix(c,C,sat(f1*S(1)*1.15));}` }),
own({ id: "steam-cup", family: "water", name: "Morning steam",
  about: "Steam curling up from a warm cup in low window light.",
  use: "Cafes, roasteries, tea houses and breakfast offers.",
  avoid: "Cold products and summer drinks.",
  col: "#1a100b #f6ead8 #a9522c #e7b37a",
  names: "Dark table,Steam,Glaze,Window",
  dials: "Steam:0.2:1:0.7|Curl:0:1:0.6|Cup size:0.6:1.3:1",
  mood: "calm quiet", body: `vec3 look(vec2 p){
float s=S(2);
vec3 c=BG+C*exp(-dot(p-vec2(.9,.5),p-vec2(.9,.5))*1.3)*.22;
vec2 q=(p-vec2(0,-.55))/s;
float table=sat(-(p.y+.82)*3.);c=mix(c,BG*1.7+B*.08,table);
vec2 sa=(q-vec2(0,-.27))*vec2(1.,4.);
c=mix(c,B*(.4+.5*sat(.5+q.x)),ink(length(sa)-.55));
float body=box(q,vec2(.3-.07*sat(-q.y*4.),.24),.1);
float h=length((q-vec2(.33,.0))*vec2(1.,.9))-.14;
float hd=max(abs(h+.02)-.03,-body);
float side=sqrt(sat(1.-pow(q.x/.31,2.)));
vec3 glaze=B*(.3+.75*side)+C*pow(sat(1.-abs(q.x-.17)*9.),3.)*.45;
c=mix(c,B*.8,ink(hd*s));c=mix(c,glaze,ink(body*s));
vec2 r=(q-vec2(0,.23))*vec2(1.,4.2);
c=mix(c,B*1.2+C*.15,ink((length(r)-.3)*s*.25));
c=mix(c,BG*2.2,ink((length(r)-.26)*s*.25));
float y=q.y-.25;
if(y>0.){float st=0.;
for(int i=0;i<3;i++){float f=float(i);
float x=q.x-(f-1.)*.1-sin(y*4.-T*1.+f*2.)*S(1)*.16*y
-(ln(vec2(f*3.,y*3.),.5)-.5)*S(1)*.4*y;
float w=.025+y*.1;
float puff=fbm(vec2(x*7.,y*4.-LP*12.+f*4.));
float puff2=fbm(vec2(x*7.,y*4.-LP*12.+12.+f*4.));
st+=exp(-x*x/(w*w))*mix(puff,puff2,LP);}
c=mix(c,A,sat(st*S(0)*.75*smoothstep(0.,.18,y)*exp(-y*1.15)));}
return c;}` }),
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
float flow=.6+.4*vn(vec2(f*7.+x*40.,my*14.-LP*56.));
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
