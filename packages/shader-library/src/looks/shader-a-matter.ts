// Shader-a, materials under a moving lamp.
import type { SpecA } from "./shader-a-spec";

export const MATTER_A: SpecA[] = [
{ id: "brushed-metal", name: "Brushed metal", family: "material",
  mood: ["precise", "quiet"],
  about: "A turned metal face, its anisotropic gleam swinging round.",
  use: "Machining, motoring, appliances and premium hardware.",
  avoid: "Too cold for care, food or children.",
  colours: ["#f1ece2", "#8796a3", "#c99568", "#16181c"],
  names: ["Gleam", "Steel", "Warm gleam", "Shadow metal"],
  sliders: [["Turning marks", 60, 300, 150], ["Gleam width", 2, 30, 9],
    ["Medallion", 0.2, 0.7, 0.42]],
  body: `vec3 scene(vec2 p){float s=side();
vec2 q=p-vec2(s*asp()*.3*step(1.1,asp()),step(asp(),1.1)*-.3);
float r=length(q),a=atan(q.y,q.x);
float m=S(2);float in1=fill(r-m);
float ring=mix(r,fract(r*2.2)*.6,0.);
float br=vn(vec2(ring*S(0),1.))*.6+vn(vec2(ring*S(0)*3.3,7.))*.4;
float g=pow(abs(cos(a-1.9-.5*sin(u_a))),S(1));
float g2=pow(abs(cos(a-.3-.5*sin(u_a))),S(1)*2.);
vec3 c=B*(.16+.22*br)+A*g*(.35+.5*br)+C*g2*.35*(.5+br);
c*=1.-.32*smoothstep(.2,1.7,r);
float br2=vn(vec2(q.y*S(0)*1.6,q.x*2.));
float g3=exp(-pow((q.x+q.y*.3-sin(u_a)*.5)*2.6,2.));
vec3 inner=C*(.18+.2*br2)+A*g3*(.3+.55*br2);
c=mix(c,inner,in1);
c=mix(c,u_b*.5,ln(r-m-.012,.008));
c+=A*ln(r-m-.026,.003)*(.2+.8*sat(dot(normalize(q),vec2(-.6,.8))));
c+=A*ln(r-m+.008,.003)*(.2+.8*sat(dot(normalize(q),vec2(.6,-.8))));
return c;}` },
{ id: "marble-veins", name: "Veined marble", family: "material",
  mood: ["quiet", "editorial"],
  about: "Polished stone with gold veining and a slow reflected gleam.",
  use: "Luxury interiors, villas, hotels, salons and jewellers.",
  avoid: "Not a sample of any real stone the client sells.",
  colours: ["#d9d4cc", "#d3a95c", "#fff8ec", "#16181b"],
  names: ["Cloud", "Gold vein", "Gleam", "Stone"],
  sliders: [["Vein scale", 0.5, 2.2, 1.1], ["Vein weight", 0.3, 2, 1],
    ["Polish", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){vec2 q=rot(.5)*p*S(0)+vec2(S(10),S(11));
vec2 w=vec2(fbm(q*1.1),fbm(q*1.1+5.2));
float f=fbm(q+w*2.2),f2=fbm(q*2.3+w*3.+9.);
float v1=pow(1.-abs(sin((q.x+w.y*3.2+f*2.)*2.1)),22./S(1));
float v2=pow(1.-abs(sin((q.y*1.7-w.x*4.+f2*3.)*3.)),40./S(1));
vec3 c=mix(u_b,A*.42,sat((f-.35)*1.8)*.7);
c+=A*sat((f2-.55)*3.)*.12;
float shim=.7+.5*sin(q.x*2.+q.y*3.-u_a*1.);
c=mix(c,B*(.75+.45*shim),v1*sat(fbm(q*3.)*2.-.35));
c=mix(c,A*.75,v2*.55);
float g=exp(-pow((dot(p,vec2(.85,.52))-sin(u_a)*1.5)*1.7,2.));
c+=C*g*.11*S(2)*(1.+v1*3.);
return c;}`, calm: 0.82 },
{ id: "wood-rings", name: "Sawn timber", family: "material",
  mood: ["calm", "editorial"],
  about: "Planed boards with growth rings and knots, oil catching light.",
  use: "Carpenters, furniture makers, cafes and crafted goods.",
  avoid: "Not for technical or clinical subjects.",
  colours: ["#d99a5b", "#7a4524", "#ffe2ba", "#1c100a"],
  names: ["Pale wood", "Late wood", "Oil gleam", "Joint"],
  sliders: [["Board width", 0.25, 0.8, 0.46], ["Ring density", 10, 40, 22],
    ["Oil gleam", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){float w=S(0);float b=floor(p.y/w);
float fy=fract(p.y/w);
float h=h21(vec2(b,3.));
vec2 q=vec2(p.x+h*7.,(fy-.5)*w);
vec2 k=vec2(fract(q.x/2.4)*2.4-1.2,q.y-(h-.5)*w*.4);
float knot=exp(-dot(k*vec2(1.,2.2),k*vec2(1.,2.2))*26.);
float warp=fbm(vec2(q.x*.9,q.y*3.+b*7.));
float ring=(q.y+.06*sin(q.x*1.7+b)+warp*.16+knot*.14
*sign(k.y))*S(1);
float l=pow(fract(ring),3.);
vec3 c=mix(A,B,l*.85+.1)*(.72+.4*h21(vec2(b,9.)));
c*=.9+.18*vn(vec2(q.x*9.,q.y*260.));
c=mix(c,B*.35,sat(knot*1.6-.5));
float g=exp(-pow((p.x*.7+p.y*.35-sin(u_a)*1.3)*1.5,2.));
c+=C*g*S(2)*(.12+.2*(1.-l));
c*=.55+.45*smoothstep(0.,.035,min(fy,1.-fy)*w*3.);
return c*.9;}`, calm: 0.86 },
{ id: "terrazzo-floor", name: "Terrazzo", family: "material",
  mood: ["playful", "calm"],
  about: "Stone chips set in a polished floor under a passing shine.",
  use: "Interior studios, cafes, ceramics and lifestyle shops.",
  avoid: "Avoid behind product shots with their own speckle.",
  colours: ["#c9735a", "#5f8b84", "#e3c58e", "#1b191c"],
  names: ["Clay chips", "Sage chips", "Sand chips", "Binder"],
  sliders: [["Chip size", 0.06, 0.24, 0.13], ["Chip share", 0.2, 1, 0.7],
    ["Shine", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){vec3 c=u_b+(vn(p*90.)-.5)*.04;
for(int l=0;l<2;l++){float s=S(0)*(l==0?1.:.38);
vec2 g=p/s+float(l)*13.,id=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=id+vec2(x,y);
if(h21(i+3.)>S(1))continue;
vec2 q=g-i-h22(i);q=rot(h21(i)*TAU)*q;
float d=-1e3;float n=4.+floor(h21(i+1.)*3.);
for(float k=0.;k<7.;k++){if(k>=n)break;
float a=k/n*TAU+h21(i+k)*.8;
d=max(d,dot(q,vec2(cos(a),sin(a)))-.22-.24*h21(i*3.+k));}
float t=h21(i+7.);
vec3 col=t<.34?A:t<.67?B:t<.9?C:vec3(.9,.88,.83);
col*=.85+.25*vn(g*9.);
c=mix(c,col*(l==0?1.:.8),fill(d*s));}}
float g=exp(-pow((dot(p,vec2(.7,.7))-sin(u_a)*1.7)*1.4,2.));
return c*(.72+.28*g*S(2))+g*.09*S(2);}`, calm: 0.9 },
{ id: "carbon-weave", name: "Carbon weave", family: "material",
  mood: ["bold", "precise"],
  about: "A glossy twill of carbon fibre, light rolling across it.",
  use: "Motorsport, cycling, performance parts and sports kit.",
  avoid: "Not for gentle or traditional subjects.",
  colours: ["#cfd9e2", "#44505c", "#e8603c", "#090a0c"],
  names: ["Gleam", "Fibre", "Accent thread", "Resin"],
  sliders: [["Weave size", 0.03, 0.11, 0.06], ["Gloss", 0.3, 2, 1],
    ["Accent band", 0, 0.3, 0.09]],
  body: `vec3 scene(vec2 p){float s=S(0);vec2 g=rot(.5)*p/s;
vec2 i=floor(g),f=fract(g);
float k=mod(i.x-i.y,4.);bool horiz=k<2.;
float along=horiz?(f.x+mod(k,2.))*.5:(f.y+1.-mod(k,2.))*.5;
float across=horiz?f.y:f.x;
float round=sin(across*3.14159)*(.6+.4*sin(along*3.14159));
float thread=.8+.3*vn(vec2(across*9.,0.));
vec2 cur=vec2(.8*sin(u_a),.3*cos(u_a));
float lit_=exp(-dot(p-cur,(p-cur)*vec2(.55,1.6))*1.3);
float aniso=horiz?lit_:lit_*.45+.25*exp(-pow((p.x+p.y-cur.x)*2.,2.));
vec3 c=u_b+B*round*thread*(.35+.5*aniso)+A*pow(round,3.)*aniso*S(1)*.5;
float band=step(abs(dot(p,vec2(-.45,.9))+.55),S(2));
c=mix(c,C*(.2+.8*round*thread)*(.6+aniso),band);
c+=A*.05*S(1)*lit_;
return c;}`, calm: 0.82 },
{ id: "lava-crust", name: "Ember crust", family: "material",
  mood: ["bold", "calm"],
  about: "Dark cooled rock split by slow glowing seams that breathe.",
  use: "Grills, charcoal kitchens, forges and bold launches.",
  avoid: "Never for safety, fire services or anything alarming.",
  colours: ["#ffd27a", "#d9481f", "#6a3326", "#0f0b0b"],
  names: ["Hot core", "Ember", "Warm rock", "Cold rock"],
  sliders: [["Plate size", 0.14, 0.55, 0.31], ["Seam width", 0.01, 0.09, 0.035],
    ["Heat", 0.3, 1.8, 1]],
  body: `vec3 scene(vec2 p){vec2 q=p/S(0);
q+=(vec2(fbm(q*1.6),fbm(q*1.6+4.))-.5)*.55;
vec2 i=floor(q),f=fract(q);float d1=8.,d2=8.;vec2 id=i;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);
vec2 r=g+h22(i+g)-f;float d=length(r);
if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
float e=(d2-d1)*S(0);
float br=.65+.35*sin(u_a+h21(id)*TAU+p.x*3.);
float rock=fbm(p*14.);
vec3 c=u_b*(.8+1.4*rock)+C*.35*sat(fbm(p*5.+2.)-.45);
c+=C*.45*smoothstep(.1,0.,d1-.3)*rock*.3;
float glow=exp(-e/S(1)*1.4)*br*S(2);
c+=B*glow*.85+B*.22*exp(-e/S(1)*.35)*br*S(2);
c=mix(c,A,smoothstep(S(1)*.6,0.,e)*sat(br*S(2)-.25));
return c;}`, calm: 0.86 },
{ id: "ink-bloom", name: "Ink on paper", family: "material",
  mood: ["editorial", "quiet"],
  about: "Ink spreading through wet paper into feathered blooms.",
  use: "Writers, publishers, art schools and stationery.",
  avoid: "Mostly light paper: keep white words to the darkened side.",
  colours: ["#2b3f6b", "#a8473c", "#c99a4a", "#1d1a22"],
  names: ["Blue ink", "Red ink", "Ochre ink", "Desk"],
  sliders: [["Spread", 0.25, 0.7, 0.46], ["Feathering", 0.05, 0.5, 0.24],
    ["Paper tooth", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){vec2 w=p;p=stage(p);
vec3 paper=vec3(.93,.9,.83)-(vn(w*140.)-.5)*.11*S(2)
-(vn(w*24.)-.5)*.05*S(2);
vec3 c=paper*(.95+.05*sat(.5-p.x*.4+p.y*.4));
for(int i=0;i<3;i++){float f=float(i);
vec2 o=i==0?vec2(-.14,.14):i==1?vec2(.26,-.1):vec2(-.2,-.34);
float grow=.72+.28*sin(u_a-f*1.9);
float R=S(0)*(i==0?1.:i==1?.72:.5)*grow;
vec2 q=p-o;
float n=fbm(q*4.5+f*3.)-.5,n2=fbm(q*17.+f)-.5;
float d=length(q)+n*S(1)*1.3+n2*S(1)*.5-R;
float body=smoothstep(.035,-.03,d);
float edge=exp(-pow(d*34.,2.));
float dens=body*(.5+.35*fbm(q*7.+lp(.4)))+edge*.45;
vec3 ink=i==0?A:i==1?B:C;
c*=mix(vec3(1.),ink,sat(dens));}
return c;}`, calm: 0.93 },
{ id: "guilloche", name: "Engraved rosette", family: "material",
  mood: ["precise", "editorial"],
  about: "Fine engraved curves woven into a rosette that slowly turns.",
  use: "Law, finance, certificates of the client's own, watchmaking.",
  avoid: "Never imitate money, seals or official documents.",
  colours: ["#e8c98a", "#5e9a93", "#f7ecd2", "#0d1a1c"],
  names: ["Gold line", "Green line", "Highlight", "Plate"],
  sliders: [["Rosette size", 0.55, 0.95, 0.8], ["Lobes", 6, 24, 12],
    ["Line depth", 0.02, 0.12, 0.07]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float r=length(p),a=atan(p.y,p.x),n=floor(S(1)),R=S(0);
float sh=.55+.45*pow(abs(cos(a-u_a*1.)),6.);
for(int ring=0;ring<3;ring++){float f=float(ring);
float rc=R*(1.-f*.3),amp=S(2)*(1.-f*.18);
float d=1.;for(int k=0;k<7;k++){
float ph=float(k)/7.*TAU/n;
float m=ring==1?n*2.:n;
float w=rc+amp*sin((a+ph)*m+(ring==1?-u_a:u_a))
+amp*.45*sin((a-ph)*m*.5+f);
float sl=amp*m*.6/max(r,.1);
d=min(d,abs(r-w)/sqrt(1.+sl*sl));}
vec3 col=ring==1?B:A;
c=mix(c,col*sh,fill(d-.0011)*.95);}
c=mix(c,A*sh,ln(r-R*1.14,.0025)+ln(r-R*.16,.002));
c+=C*ln(r-R*1.18,.001)*.6;
return c;}`, pace: 0.5 },
{ id: "soap-film", name: "Soap bubbles", family: "material",
  mood: ["playful", "calm"],
  about: "Thin bubbles rising, their skins swimming with colour.",
  use: "Cleaning, laundry, child care and play spaces.",
  avoid: "Not for solemn or heavy subjects.",
  colours: ["#f4f8fa", "#d7a46c", "#6fb3ae", "#101a26"],
  names: ["Highlight", "Warm film", "Cool film", "Backdrop"],
  sliders: [["Bubble size", 0.18, 0.46, 0.33], ["Film colour", 0.2, 1.5, 0.9],
    ["Swirl", 0.5, 3, 1.5]],
  body: `vec3 bub(vec2 p,vec2 o,float R,float ph,vec3 c){
vec2 q=(p-o)/R;
q*=1.+.03*sin(atan(q.y,q.x)*3.+u_a*2.+ph);
float l=dot(q,q);if(l>1.)return c;
float z=sqrt(1.-l);vec3 n=vec3(q,z);
float sw=fbm(n.xy*S(2)+n.z+lp(.8)+ph);
float th=sw*2.2+n.y*.5+(1.-z)*1.4;
vec3 film=mix(B,C,.5+.5*cos(th*7.));
film=mix(film,A,pow(.5+.5*cos(th*13.+1.),4.)*.4);
float fres=.1+.9*pow(1.-z,1.6);
vec3 out_=mix(c,film,sat(fres*S(1)));
out_+=A*pow(sat(dot(n,normalize(vec3(-.5,.6,.55)))),60.);
out_+=A*.5*pow(sat(dot(n,normalize(vec3(.55,-.55,.6)))),40.);
return mix(c,out_,smoothstep(1.,.97,l));}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
for(int i=0;i<6;i++){float f=float(i);
vec2 h=h22(vec2(f,6.));
float R=S(0)*(i==0?1.:.2+.4*h.x);
vec2 o=i==0?vec2(.04,.02):vec2(cos(f*1.35),sin(f*1.35))*
(.62+.18*h.y);
o+=vec2(.035*sin(u_a+f*2.),.06*sin(u_a+f));
c=bub(p,o,R,f*2.7,c);}
return c;}` },
{ id: "frost-ferns", name: "Frost crystals", family: "material",
  mood: ["quiet", "precise"],
  about: "Six-armed ice crystals growing and catching cold light.",
  use: "Cooling, refrigeration, cold stores and air conditioning.",
  avoid: "No snow scenes for UAE place pages; use for cold itself.",
  colours: ["#eef8fb", "#7fb7cc", "#f2c89a", "#0a1a28"],
  names: ["Ice", "Shade ice", "Warm glint", "Cold night"],
  sliders: [["Crystal size", 0.35, 0.85, 0.62], ["Side shoots", 3, 9, 6],
    ["Growth", 0, 1, 0.55]],
  body: `float flake(vec2 p,float R,float n,float g){
float r=length(p),a=atan(p.y,p.x),w=TAU/6.;
a=abs(mod(a,w)-w*.5);
vec2 q=r*vec2(cos(a),sin(a));
float d=sg(q,vec2(0),vec2(R*g,0))-.008*(1.-q.x/R*.7);
for(float i=1.;i<10.;i++){if(i>n)break;
float x=R*i/(n+1.);
float len=R*.42*sin(i/(n+1.)*3.14159)*sat(g*1.6-i/n*.7);
vec2 e=vec2(x,0)+vec2(.5,.866)*len;
d=min(d,sg(q,vec2(x,0),e)-.0045);
vec2 m=mix(vec2(x,0),e,.55);
d=min(d,sg(q,m,m+vec2(len*.3,0))-.0025);}
return d;}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p)+B*.08*exp(-dot(p,p)*1.5);
float g=1.-S(2)*.55*(.5+.5*cos(u_a));
for(int i=0;i<5;i++){float f=float(i);
vec2 o=i==0?vec2(0):vec2(cos(f*1.57+.5),sin(f*1.57+.5))*.82;
float R=i==0?S(0):S(0)*.34;
vec2 q=rot(.25*sin(u_a+f)+f)*(p-o);
if(length(q)>R*1.15)continue;
float d=flake(q,R,floor(S(1)),g);
float sh=.5+.5*sin(atan(q.y,q.x)*2.+u_a*2.+length(q)*9.);
vec3 col=mix(B,A,sh)*(i==0?1.:.6);
c+=B*.14*exp(-max(d,0.)*40.);
c=mix(c,col,fill(d));
c+=C*fill(d)*pow(sh,12.)*.5;}
vec2 sp=p*11.,id=floor(sp),ff=fract(sp)-h22(id)*.8-.1;
c+=A*exp(-dot(ff,ff)*300.)*step(.9,h21(id+4.))
*(.5+.5*sin(u_a*2.+h21(id)*TAU));
return c;}`, still: 3 }
];
