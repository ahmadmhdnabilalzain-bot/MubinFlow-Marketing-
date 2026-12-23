// Fabric, part two: thread, loom and the made garment's details.
import { own, type OwnLook } from "./kit";

export const FABRIC_2: OwnLook[] = [
own({ id: "loom-run", family: "fabric", name: "On the loom",
  about: "Weft being laid across a hand loom, the cloth growing.",
  use: "Workshops, makers, training courses and custom orders.",
  avoid: "Brands that sell finished goods at speed.",
  col: "#2b1d14 #efe2c8 #b4552d #27666b",
  names: "Loom wood,Warp thread,Weft one,Weft two",
  dials: "Warp count:14:60:30|Weft rows:8:30:18|Shuttle:0:1:0.8",
  mood: "editorial playful", body: `vec3 look(vec2 p){
float n=S(0)*.5,m=S(1)*.5;
vec3 c=BG*(.8+.3*fbm(p*vec2(3.,40.)));
float grow=-.15+.3*sin(T);
float x=p.x*n,i=floor(x),fx=fract(x)-.5;
float warp=sat(1.-fx*fx*7.);
float split=step(grow,p.y)*sat((p.y-grow)*2.);
vec3 wc=A*(.45+.6*warp);
c=mix(c,wc,soft(abs(fx+split*.18*(mod(i,2.)*2.-1.))-.3+split*.1,.08));
if(p.y<grow){float y=p.y*m,j=floor(y),fy=fract(y)-.5;
float over=mod(i+j,2.);
float band=mod(floor((j+40.)/4.),3.);
vec3 wf=band<1.?B:(band<2.?C:A*.9);
float weft=sat(1.-fy*fy*3.6);
float bend=over>0.?cos(fx*3.14159):1.-cos(fx*3.14159)*.4;
c=wf*(.3+.55*weft+.25*bend*over)*(.92+.16*vn(vec2(p.x*90.,j*9.)));
c=mix(c,A*(.45+.6*warp),(1.-over)*soft(abs(fx)-.3,.05)
*soft(abs(fy)-.3,.08));}
float reed=box(p-vec2(0,grow+.3+.06*sin(T*4.)),vec2(1.8,.035),.01);
vec3 wood=BG*(2.2+fbm(p*vec2(2.,50.)));
c*=1.-soft(reed-.02,.06)*.4;c=mix(c,wood,ink(reed));
float sx=sin(T*2.)*1.1*S(2);
vec2 q=p-vec2(sx,grow+.04);
float boat=length(q*vec2(1.,3.6))-.2;
c=mix(c,B,ink(abs(q.y)-.006)*step(q.x*sign(cos(T*2.)),0.));
c*=1.-soft(length((q-vec2(.02,-.04))*vec2(1.,3.))-.2,.08)*.35;
c=mix(c,BG*3.*(.8+q.y*4.),ink(boat/3.6));
return mix(c,C,ink(box(q,vec2(.08,.018),.01)));}` }),
own({ id: "herring-bone", family: "fabric", name: "Herringbone",
  about: "Woollen chevron cloth with a slow light raking across.",
  use: "Tailors, menswear, classic barbers and members' clubs.",
  avoid: "Light summer campaigns.",
  col: "#23252b #6f737c #b9b4a8", names: "Shadow,Dark wool,Light wool",
  dials: "Chevron width:0.08:0.35:0.16|Yarn fineness:30:110:64|Light:0:1:0.6",
  mood: "quiet precise", body: `vec3 look(vec2 p){
vec2 q=p+vec2(0,sin(p.x*2.+T)*.025);
float w=S(0);float col=floor(q.x/w);
float dir=mod(col,2.)*2.-1.;
float t=(q.y+dir*q.x)*S(1)*.5;
float j=floor(t),f=fract(t)-.5;
float seg1=fract((q.x*dir*.6+q.y*.2)*S(1)*.2+hs(vec2(j,col))*4.);
float yarn=sat(1.-f*f*3.4)*(.82+.3*sin(seg1*3.14159));
float light1=mod(j,2.);
vec3 base=light1<1.?A:B;
float fuzz=(vn(q*260.)-.5)*.22+(vn(q*70.)-.5)*.14;
vec3 c=mix(BG,base,sat(yarn*.85+fuzz+.08));
float edge=abs(fract(q.x/w)-.5)*w;
c*=1.-soft(w*.5-edge-.006,.006)*.4;
float rake=exp(-pow(p.x*.8+p.y*.5-sin(T)*1.2,2.)*1.6);
return c*(1.-S(2)*.3+rake*S(2)*.75);}` }),
own({ id: "button-tuft", family: "fabric", name: "Tufted velvet",
  about: "Deep buttoned upholstery, pleats radiating from each tuft.",
  use: "Furniture makers, majlis seating, cinemas and lounges.",
  avoid: "Lean, technical products.",
  col: "#160a1c #5d2a6e #d9a9e0 #c8a15a",
  names: "Crease,Velvet,Nap light,Brass button",
  dials: "Tuft spacing:0.3:0.9:0.52|Depth:0.3:1.4:1|Lamp travel:0:1:0.6",
  mood: "bold quiet", body: `float hh(vec2 p){
vec2 g=p/S(0);g.x+=.5*mod(floor(g.y*2.),2.);
g.y*=2.;vec2 f=fract(g)-vec2(.5);
f.y*=.5;vec2 a=f;
float best=9.,ang=0.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 o=vec2(float(x)+(y!=0?.5:0.),float(y)*.5);
vec2 d=a-o;float l=length(d);
if(l<best){best=l;ang=atan(d.y,d.x);}}
float dome=smoothstep(0.,.42,best);
float pleat=pow(abs(sin(ang*4.)),.4)-1.;
return (pow(dome,.55)+pleat*.16*(1.-dome))*S(1)*.14;}
vec3 look(vec2 p){
float e=.008,h=hh(p);
vec3 n=normalize(vec3(h-hh(p+vec2(e,0)),h-hh(p+vec2(0,e)),e));
vec3 l=normalize(vec3(sin(T)*S(2)*.9-.2,.6,.6));
float d=sat(dot(n,l));
float rim=pow(1.-n.z,1.6);
float ao=sat(h/(S(1)*.14));
vec3 c=mix(BG,A,sat(d*1.15*(.35+.75*ao)));
c+=B*rim*.3*ao+(hs(floor(p*230.))-.5)*.05;
float bt=smoothstep(.016,.004,h/S(1)*.2);
vec2 g=p/S(0);g.x+=.5*mod(floor(g.y*2.),2.);
vec2 f=fract(vec2(g.x,g.y*2.))-.5;f.y*=.5;
float r=length(f)*S(0);
float btn=r-.035;
vec2 bn=f*S(0)/.035;
vec3 brass=C*(.35+.8*sat(dot(bn,l.xy)*.6+.5));
brass+=pow(sat(1.-length(bn-l.xy*.5)*1.6),3.);
c*=1.-soft(btn-.03,.03)*.45;
return mix(c,brass,ink(btn));}` }),
own({ id: "mesh-veil", family: "fabric", name: "Sports mesh",
  about: "Breathable mesh stretching and flexing over a bright core.",
  use: "Gyms, sportswear, football academies and running clubs.",
  avoid: "Formal or heritage brands.",
  col: "#111418 #2e3640 #d8f24a #ffffff",
  names: "Under shade,Mesh yarn,Energy light,Glint",
  dials: "Hole density:6:24:13|Stretch:0:1:0.6|Core glow:0:1:0.7",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec2 o=vec2(sin(T)*.6,cos(T)*.25);
float push=exp(-dot(p-o,p-o)*2.6);
vec2 q=p-(p-o)*push*S(1)*.38;
q.y+=sin(q.x*2.4+T)*.05*S(1);
vec2 g=q*S(0);g.x+=.5*mod(floor(g.y),2.);
vec2 f=fract(g)-.5;
float hole=length(f*vec2(1.,1.25))-.3;
vec3 under=BG+B*(push*1.1+exp(-abs(p.y+p.x*.3)*3.)*.12)*S(2);
float rimlit=sat(dot(normalize(f+.001),vec2(.5,-.8)));
float yarn=.75+.5*(push*1.2)+(vn(q*150.)-.5)*.3;
vec3 mesh=A*yarn*(1.-.25*f.y);
mesh+=C*soft(abs(hole-.045)-.015,.03)*sat(-rimlit+.6)*.2;
mesh+=B*soft(hole-.09,.08)*push*S(2)*.55;
return mix(under,mesh,smoothstep(-.035,.035,hole));}` }),
own({ id: "pleat-fan", family: "fabric", name: "Pleated fan",
  about: "A pleated paper-silk fan opening and closing with grace.",
  use: "Summer events, boutiques, dance schools and gifts.",
  avoid: "Heavy industry.",
  col: "#f4ecdf #b5263a #e9b44c #3a1c14",
  names: "Ground,Silk,Printed band,Ribs",
  dials: "Pleat count:10:40:22|Opening:0.5:1:0.85|Breath:0:1:0.5",
  mood: "playful editorial", body: `vec3 look(vec2 p){
vec3 c=BG*(1.03-.08*length(p-vec2(-.6,.5)));
vec2 o=vec2(0,-.66);vec2 d=p-o;
float r=length(d),a=atan(d.x,d.y);
float spread=1.55*S(1)*(1.-S(2)*.3*(.5-.5*cos(T)));
float t=(a/spread*.5+.5)*floor(S(0));
float fold=abs(fract(t)-.5)*2.;
float zig=(fold-.5)*.045;
float inside=step(abs(a),spread);
float outer=1.3+zig,inner=.5;
vec2 sd=p-o-vec2(.06,-.06);
c*=1.-.16*soft(length(sd)-1.28,.12)*step(abs(atan(sd.x,sd.y)),spread)
*smoothstep(.45,.6,length(sd));
if(inside>0.&&r<outer&&r>inner){
float side=step(.5,fract(t*.5));
float l=.72+.38*(side>0.?fold:1.-fold);
float band=smoothstep(.012,0.,abs(r-1.08)-.07);
float fine=smoothstep(.008,0.,abs(r-.9)-.012);
float dots=smoothstep(.04,.02,length(vec2(fract(t*1.)-.5,(r-1.08)*9.)
*vec2(.12,.12))-.015);
vec3 col=mix(A,B,max(band,fine));
col=mix(col,A,dots*band);
c=col*l*(.9+.14*smoothstep(inner,outer,r));
c+=(vn(vec2(a*140.,r*30.))-.5)*.05;}
float ts=t-floor(t+.5);
float rib=abs(ts)*spread*2./floor(S(0))*r-.006;
if(r<inner+.04&&r>0.&&abs(a)<spread+.02)
c=mix(c,C*(1.+.5*sat(ts*4.)),ink(rib-.006*(1.-r)));
float guard=min(abs(a-spread),abs(a+spread))*r-.018;
c=mix(c,C,ink(guard)*step(r,outer));
return mix(c,B*(.7+.6*sat(.5-d.x*9.)),ink(r-.045));}` }),
own({ id: "thread-spools", family: "fabric", name: "Thread spools",
  about: "Rows of wound thread spools, their thread catching light.",
  use: "Haberdashers, embroidery, repairs and printing on cloth.",
  avoid: "Food and finance.",
  col: "#ede6da #d1495b #2e7d8f #e0a030",
  names: "Shelf wall,Rose thread,Teal thread,Gold thread",
  dials: "Spools across:3:10:6|Winding sheen:0:1:0.6|Light travel:0:1:0.6",
  mood: "playful calm", body: `vec3 look(vec2 p){
float n=floor(S(0));float w=2.8/n;
float row=floor((p.y+1.)/.68);
float x=p.x/w+.5*mod(row,2.);
float i=floor(x);vec2 q=vec2((fract(x)-.5)*w,p.y+1.-row*.68-.36);
vec3 c=BG*(.96+.06*fbm(p*9.));
float shelf=q.y+.3;
c*=1.-soft(abs(shelf+.035)-.03,.04)*.3;
float sc=min(1.,w*2.1);
q/=sc;
float h=hs(vec2(i,row));
vec3 col=h<.33?A:(h<.66?B:C);
c*=1.-soft(box(q-vec2(.05,-.02),vec2(.14,.2),.03),.06)*.28;
float body=box(q,vec2(.14+.012*cos(q.y*9.),.19),.04);
float u=clamp(q.x/.15,-1.,1.);float z=sqrt(1.-u*u*.85);
float wind=sin((q.y+q.x*.12*(h<.5?1.:-1.))*320.);
vec3 t=col*(.35+.8*z)*(1.+.13*wind);
float sx=sin(T+i*.9+row*2.)*S(2)*.6-.2;
t+=vec3(pow(sat(1.-abs(u-sx)*2.4),3.))*S(1)*(.45+.12*wind);
c=mix(c,t,ink(body*sc));
for(int k=0;k<2;k++){float s=k==0?1.:-1.;
float cap=box(q-vec2(0,s*.215),vec2(.17,.033),.02);
vec3 wood=vec3(.62,.45,.3)*(.6+.6*z)*(1.+.08*sin(q.x*80.));
c=mix(c,wood,ink(cap*sc));}
float tail=abs(q.x-.14-.05*sin(q.y*11.+T+h*9.))-.004;
c=mix(c,col*.9,ink(tail*sc)*step(q.y,-.02)*step(-.27,q.y));
return mix(c,BG*.72,ink(box(vec2(0,shelf+.012),vec2(9.,.012),0.)));}` }),
own({ id: "braid-cords", family: "fabric", name: "Braided cord",
  about: "Three silk cords plaiting over one another as they travel.",
  use: "Partnerships, weddings, gifting and family firms.",
  avoid: "A lone-founder brand story.",
  col: "#101522 #c9a45c #e8e1d3 #7d2f45",
  names: "Ground,Gold cord,Ivory cord,Wine cord",
  dials: "Braid pitch:0.6:2:1.1|Braid width:0.2:0.6:0.36|Braids:1:3:1",
  mood: "editorial calm", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.5*exp(-p.y*p.y*1.5))+(vn(p*140.)-.5)*.02;
float n=floor(S(2));
for(int b=0;b<3;b++){if(float(b)>=n)break;
float yc=(float(b)-(n-1.)*.5)*.62;
float W=S(1)/(n>1.?1.7:1.);
float y=p.y-yc-.04*sin(p.x*2.+T+float(b));
float ph=p.x*S(0)*3.14159-T*2.;
float bestz=-9.;vec3 col=c;float sh=0.;
for(int k=0;k<3;k++){float o=float(k)*TAU/3.;
float cy=sin(ph+o)*W*.72;
float z=cos((ph+o)*2.);
float slope=cos(ph+o)*W*.72*S(0)*3.14159;
float d=abs(y-cy)/sqrt(1.+slope*slope*.6);
float r=W*.36;
sh=max(sh,soft(d-r*1.1,r));
if(d<r&&z>bestz){bestz=z;
float v=(y-cy)/r;float round1=sqrt(sat(1.-d*d/(r*r)));
vec3 base=k==0?A:(k==1?B:C);
float twist=.86+.24*sin((p.x*26.+v*3.)*1.6+o-T*8.);
col=base*(.25+.85*round1)*twist*(.8+.22*z);
col+=vec3(pow(sat(1.-abs(v-.45)*2.),3.))*.22;}}
c*=1.-sh*.18;
c=bestz>-9.?col:c;}
return c;}` }),
own({ id: "denim-wash", family: "fabric", name: "Washed denim",
  about: "Indigo twill with worn creases and a copper stitched seam.",
  use: "Streetwear, denim labels, laundries and youth retail.",
  avoid: "Luxury gowns or clinics.",
  col: "#16233f #3b5b8c #c9d4e4 #c98a3c",
  names: "Deep indigo,Indigo,Worn white,Seam thread",
  dials: "Wear:0:1:0.6|Twill fineness:40:140:90|Seam position:-1:1:0.45",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec2 q=p+vec2(fbm(p*3.+lp(.12))-.5,0)*.05;
float tw=sin((q.x*1.+q.y*1.)*S(1)*2.2);
float slub=vn(vec2(q.x*70.,q.y*5.))*.6+vn(vec2(q.x*5.,q.y*90.))*.4;
float cre=pow(rdg(fbm(q*vec2(1.6,4.5)+lp(.2))),7.);
float fade=smoothstep(.45,.8,fbm(q*1.7+4.))*S(0);
vec3 c=mix(BG,A,sat(slub*1.3-.15+tw*.18));
c=mix(c,B,sat((cre*.75+fade*.55)*S(0)*(.5+.5*slub)+tw*.04));
float sx=S(2);
float x=q.x-sx-.04*sin(q.y*2.);
float fold=box(vec2(x,0),vec2(.1,9.),0.);
float ridge=cos(sat(abs(x)/.1)*1.5708);
c=mix(c,mix(A,B,pow(ridge,4.)*.5*S(0))*(.75+.4*ridge),ink(fold));
c*=1.-soft(abs(x+.12)-.015,.03)*.45;
for(int k=0;k<2;k++){float sxx=x-(k==0?-.062:.062);
float dash=step(.28,fract(q.y*19.+float(k)*.5));
float d=abs(sxx)-.008;
c*=1.-soft(abs(sxx-.008)-.008,.008)*dash*.4;
float tws=.75+.35*sin(q.y*400.+sxx*500.);
c=mix(c,C*tws,ink(d)*dash);}
return c*(.9+.2*sin(T+p.x*1.5+p.y)*.5+.1);}` }),
];
