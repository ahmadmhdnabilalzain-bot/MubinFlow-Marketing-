// Shader-a, raymarched solids.
import type { SpecA } from "./shader-a-spec";

export const SOLIDS_A: SpecA[] = [
{ id: "winding-stair", name: "Winding stair", family: "solids",
  mood: ["editorial", "precise"],
  about: "A stone stair turning round its column, lit from one side.",
  use: "Openings about progress, training or property; white words.",
  avoid: "Do not use where steps must show a real process count.",
  colours: ["#f1d9b5", "#c97b4a", "#6f8f9a", "#0d1014"],
  names: ["Stone light", "Rim warmth", "Cool fill", "Night"],
  sliders: [["Step rise", 0.12, 0.34, 0.22], ["Stair width", 0.5, 1.3, 0.95],
    ["View height", 1, 4, 2.4]],
  body: `float map(vec3 q){float h=S(0),n=16.,w=TAU/n;
float a=atan(q.z,q.x)+T*w*2.,r=length(q.xz);
float y=q.y-a/w*h+T*h*2.;float turn=n*h;
float k=floor(y/h);float sa=(floor(a/w)+.5)*w;
vec2 p2=rot(-(a-sa))*vec2(r,0.);
float yy=mod(q.y+T*h*2.-floor(a/w)*h+turn*.5,turn)-turn*.5;
vec3 s=vec3(p2.x-S(1)*.5-.35,yy,p2.y);
float d=sbox(s,vec3(S(1)*.5,h*.45,r*w*.47),.012);
return min(d*.7,r-.3);}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0.,S(2),3.6),rd=ray(p,ro,vec3(0,.1,0),1.9);
float t;bool hit;MARCH(ro,rd,t,hit,9.,90)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
float ao=sat(map(q+n*.14)/.14);
vec3 base=mix(A*.85,C*.55,sat(length(q.xz)-.6));
vec3 c=lit(n,rd,base,ao)*(.35+.65*ao);
return mix(c,u_b,smoothstep(3.2,6.5,t));}` },
{ id: "pillar-field", name: "Pillar field", family: "solids",
  mood: ["precise", "bold"],
  about: "A field of square pillars rising and settling like a slow tide.",
  use: "Data, finance, logistics or building firms; white words.",
  avoid: "Not a chart: never let it stand for real figures.",
  colours: ["#8fc7c0", "#e0a45e", "#f3eee2", "#07100f"],
  names: ["Pillar tone", "Raised tone", "Highlight", "Depth"],
  sliders: [["Pillar height", 0.2, 1.6, 0.9], ["Pillar gap", 0.02, 0.2, 0.07],
    ["View tilt", 1.4, 4, 2.5]],
  body: `float hgt(vec2 i){float w=sin(u_a+i.x*.55+i.y*.35);
return S(0)*(.25+.45*(.5+.5*w)+.3*h21(i));}
float map(vec3 q){vec2 i=floor(q.xz/.5);float d=1e3;
vec2 f=q.xz-(i+.5)*.5;float h=hgt(i);
d=sbox(vec3(f.x,q.y-h*.5,f.y),vec3(.25-S(1)*.5,h*.5,.25-S(1)*.5),.015);
float e=.25-max(abs(f.x),abs(f.y))+S(1)*.4;
return max(min(d,max(e,q.y-S(0))),-q.y-.1);}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(3.,S(2),3.),rd=ray(p,ro,vec3(0,0,0),2.2);
float t;bool hit;MARCH(ro,rd,t,hit,12.,100)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
float h=hgt(floor((q.xz-n.xz*.01)/.5))/S(0);
vec3 base=mix(A*.35,B*.8,smoothstep(.55,.95,h));
float ao=sat(.25+q.y/S(0));
vec3 c=lit(n,rd,base,ao)*ao;
c+=C*.25*smoothstep(.02,0.,abs(q.y-h*S(0)))*n.y*h;
return mix(c,u_b,smoothstep(3.,7.5,length(q.xz)+1.));}` },
{ id: "gyroid-shell", name: "Gyroid shell", family: "solids",
  mood: ["calm", "precise"],
  about: "A porous shell of one unbroken surface, turning slowly.",
  use: "Science, health technology and engineering openings.",
  avoid: "Not for food, fashion or anything warm and human.",
  colours: ["#dbeee9", "#2f8f86", "#d7895a", "#081113"],
  names: ["Shell light", "Shell body", "Inner glow", "Backdrop"],
  sliders: [["Pore size", 3, 9, 5.5], ["Wall depth", 0.02, 0.14, 0.06],
    ["Shell radius", 0.7, 1.2, 1]],
  body: `float map(vec3 q){q.xz*=rot(.9*sin(u_a));
q.xy*=rot(.35);vec3 g=q*S(0);
g+=vec3(0,T*TAU,0);
float gy=abs(dot(sin(g),cos(g.yzx)))/S(0)-S(1);
return max(gy,length(q)-S(2))*.75;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,0,3.4),rd=ray(p,ro,vec3(0),2.1);
float t;bool hit;MARCH(ro,rd,t,hit,6.,110)
vec3 col=bgg(p)+C*.14*exp(-dot(p,p)*2.);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
float inner=sat((S(2)-length(q))*3.);
vec3 base=mix(B*.7,C,inner);
float ao=sat(map(q+n*.12)/.09+.2);
return lit(n,rd,base,ao)*(.45+.55*ao)+C*inner*.18;}` },
{ id: "linked-rings", name: "Linked rings", family: "solids",
  mood: ["editorial", "quiet"],
  about: "Three polished rings linked through each other, turning.",
  use: "Partnership, jewellery, weddings and joint ventures.",
  avoid: "Avoid where a logo already uses rings.",
  colours: ["#fff0d2", "#c59a55", "#8a5a34", "#0c0a09"],
  names: ["Soft box", "Gold", "Floor bounce", "Studio black"],
  sliders: [["Ring size", 0.4, 0.75, 0.58], ["Band depth", 0.04, 0.16, 0.09],
    ["Sway", 0, 1, 0.5]],
  body: `float map(vec3 q){q.xz*=rot(S(2)*sin(u_a));q.yz*=rot(-.35);
float R=S(0),r=S(1),d;
d=tor(q.xzy,R,r);
vec3 a=q-vec3(R*1.15,0,0);a.yz*=rot(sin(u_a)*.25);d=min(d,tor(a,R,r));
vec3 b=q+vec3(R*1.15,0,0);b.yz*=rot(-sin(u_a)*.25);
return min(d,tor(b,R,r));}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,.3,3.8),rd=ray(p,ro,vec3(0),2.2);
float t;bool hit;MARCH(ro,rd,t,hit,8.,90)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 r=reflect(rd,n);vec3 c=envl(r)*B*1.35;
float band=smoothstep(.1,.6,sin(r.y*4.+r.x*2.+u_a));
c+=A*band*.18+A*pow(sat(dot(r,normalize(vec3(-.4,.7,.5)))),40.);
return c*(.55+.45*sat(map(q+n*.1)/.1));}` },
{ id: "frame-passage", name: "Frame passage", family: "solids",
  mood: ["bold", "precise"],
  about: "A walk through square portals, each turned a little further.",
  use: "Launches, events and anything about going forward.",
  avoid: "Not behind long reading: the depth draws the eye.",
  colours: ["#f6e7c9", "#d5683f", "#3f6c74", "#0a0d11"],
  names: ["Lamp light", "Near frames", "Far frames", "Night"],
  sliders: [["Portal width", 0.8, 1.5, 1.1], ["Twist", 0, 0.5, 0.2],
    ["Frame depth", 0.03, 0.2, 0.09]], calm: 0.92,
  body: `float map(vec3 q){float per=1.2,z=q.z-T*per*2.;
float k=floor(z/per+.5);z-=k*per;
q.xy*=rot(S(1)*sin((q.z)*.45));
float o=bx(q.xy,vec2(S(0)+.22)),i=bx(q.xy,vec2(S(0)));
return max(max(o,-i),abs(z)-S(2));}
vec3 scene(vec2 p){p.x-=side()*min(asp(),2.)*.55;
vec3 ro=vec3(.25*sin(u_a),.1,0),rd=ray(p,ro,vec3(0,0,-3),1.3);
float t;bool hit;MARCH(ro,rd,t,hit,16.,90)
vec3 col=u_b+A*.35*exp(-dot(p,p)*5.);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 base=mix(B*.8,C*.5,smoothstep(1.5,7.,t));
vec3 c=lit(n,rd,base,1.)*.8;
c+=A*.3*sat(-n.z*-1.)*exp(-t*.3);
return mix(c,col,smoothstep(6.,15.,t));}` },
{ id: "lantern-arcade", name: "Sunlit arcade", family: "architecture",
  mood: ["calm", "editorial"],
  about: "A long arcade of pointed arches with sun falling between them.",
  use: "Hospitality, property and heritage businesses in the UAE.",
  avoid: "Not for software or technical products.",
  colours: ["#ffd9a0", "#b98b62", "#7b5a48", "#140e0b"],
  names: ["Sunlight", "Limestone", "Shade stone", "Deep shade"],
  sliders: [["Arch width", 0.55, 0.95, 0.75], ["Arch spacing", 1.1, 2.4, 1.6],
    ["Sun angle", 0.2, 1.4, 0.7]],
  body: `float arch(vec2 p,float w){
vec2 m=vec2(abs(p.x),p.y-.35);
float top=length(m+vec2(w*.55,0.))-w*1.55;
return p.y<.35?m.x-w:max(top,-p.y);}
float map(vec3 q){float per=S(1);
float z=mod(q.z-T*per+per*.5,per)-per*.5;
float wall=max(abs(z)-.17,-arch(q.xy,S(0)));
wall=max(wall,abs(q.x)-1.7);
float col=length(vec2(abs(q.x)-S(0),z))-.09;
col=max(col,q.y-.4);
return min(min(wall,col),q.y+.75);}
vec3 scene(vec2 p){p.x-=side()*min(asp(),2.)*.3;
vec3 ro=vec3(.15,.05,1.),rd=ray(p,ro,vec3(.05,.12,-3),1.35);
float t;bool hit;MARCH(ro,rd,t,hit,18.,100)
vec3 sky=mix(A*.55,A,exp(-abs(rd.y)*4.));
if(!hit)return sky;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 l=normalize(vec3(.8,S(2),.35));
float s;bool sh;vec3 o=q+n*.02;MARCH(o,l,s,sh,4.,40)
vec3 base=q.y<-.73?C:B;
float tile=step(.5,fract((floor(q.x*3.)+floor((q.z-T*S(1))*0.))*.5));
if(q.y<-.73)base*=.82+.18*tile;
vec3 c=base*(.16+.14*n.y)+base*A*sat(dot(n,l))*(sh?0.:1.05);
return mix(c,sky*.55,smoothstep(5.,17.,t));}` },
{ id: "mercury-drops", name: "Mercury drops", family: "solids",
  mood: ["bold", "calm"],
  about: "Drops of liquid metal merging and parting in a studio.",
  use: "Design studios, beauty devices and modern product makers.",
  avoid: "Do not use for drinks or medicine: it reads as metal.",
  colours: ["#f4f1ea", "#7fa7b0", "#c98d63", "#0b0e12"],
  names: ["Soft box", "Side light", "Floor glow", "Studio"],
  sliders: [["Drop size", 0.22, 0.5, 0.36], ["Merge", 0.1, 0.6, 0.32],
    ["Reach", 0.4, 1.1, 0.75]],
  body: `float sm(float a,float b,float k){float h=sat(.5+.5*(b-a)/k);
return mix(b,a,h)-k*h*(1.-h);}
float map(vec3 q){float d=length(q)-S(0)*1.25;
for(int i=0;i<5;i++){float f=float(i);
float a=u_a*(mod(f,2.)<.5?1.:-1.)+f*1.9;
vec3 o=S(2)*vec3(cos(a+f),sin(a*1.+f*2.4)*.8,sin(a+f*.7)*.6);
d=sm(d,length(q-o)-S(0)*(.45+.12*f*.5),S(1));}
return d;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,0,3.6),rd=ray(p,ro,vec3(0),2.1);
float t;bool hit;MARCH(ro,rd,t,hit,8.,80)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 r=reflect(rd,n);
float fr=pow(1.-sat(-dot(n,rd)),2.);
vec3 c=envl(r)*.95+B*fr*.5;
c+=C*.25*sat(-r.y)+A*.5*smoothstep(.02,0.,abs(r.y-.25)-.03);
return c;}` },
{ id: "dot-globe", name: "Dot globe", family: "solids", pace: 0.4,
  mood: ["precise", "editorial"],
  about: "A sphere of even dots turning, with arcs of travel across it.",
  use: "Trading, shipping, travel and consultancies with a wide reach.",
  avoid: "It is no map: never suggest offices or routes that exist.",
  colours: ["#f2e8d5", "#4f9d97", "#e2925a", "#08101a"],
  names: ["Near dots", "Far dots", "Arcs", "Deep sea"],
  sliders: [["Globe size", 0.55, 0.95, 0.8], ["Dot size", 0.006, 0.02, 0.011],
    ["Arc reach", 0.05, 0.4, 0.2]],
  body: `vec3 turn(vec3 v){v.xz*=rot(u_a);v.yz*=rot(.4);
return v;}
vec3 scene(vec2 p){p=stage(p);float R=S(0);
vec3 c=bgg(p)+B*.10*exp(-pow((length(p)-R)*7.,2.));
float rr=dot(p,p)/(R*R);
if(rr<1.){vec3 v=vec3(p/R,sqrt(1.-rr));
v.yz*=rot(-.4);v.xz*=rot(-u_a);
float lat=asin(clamp(v.y,-1.,1.)),lon=atan(v.z,v.x);
float n=44.,row=floor(lat/3.1416*n+.5),la=row/n*3.1416;
float m=max(1.,floor(n*2.*cos(la)));
float lo=(floor(lon/TAU*m)+.5)/m*TAU;
float d=length(vec2((lon-lo)*cos(la),lat-la))*R;
float z=sqrt(1.-rr);
float land=smoothstep(.48,.56,vn(vec2(lo*1.6,la*2.4)+3.));
c+=mix(B*.5,A,z*land)*fill(d-S(1)*(.55+.75*land))*(.3+.7*z);}
for(int i=0;i<4;i++){float f=float(i);
vec3 a=normalize(vec3(cos(f*2.1),sin(f*1.3)*.6,sin(f*2.1)));
vec3 b=normalize(vec3(cos(f*2.1+1.4),cos(f)*.5,sin(f*2.1+1.4)));
float head=fract(T*2.+f*.27)*1.4;
for(int k=0;k<48;k++){float s=float(k)/47.;
vec3 v=normalize(mix(a,b,s))*(1.+S(2)*sin(s*3.1416));v=turn(v);
if(v.z<0.&&dot(v.xy,v.xy)<1.)continue;
float tail=sat(1.-(head-s)*2.6)*step(s,head);
float d=length(p-v.xy*R);
c+=C*(.10*fill(d-.004)+tail*fill(d-.008));}}
return c;}` },
{ id: "raked-sand", name: "Raked garden", family: "material",
  mood: ["quiet", "calm"],
  about: "Raked sand ringing three smooth stones as the sun walks round.",
  use: "Spas, wellness, landscape design and calm consultancies.",
  avoid: "Too still a mood for sales, sport or events.",
  colours: ["#e6cfa8", "#77706c", "#fff0d6", "#1c1612"],
  names: ["Sand", "Stone", "Sunlight", "Shade"],
  sliders: [["Rake spacing", 0.045, 0.12, 0.072],
    ["Stone size", 0.1, 0.26, 0.18],
    ["Sun height", 0.3, 1.2, 0.6]], calm: 0.84,
  body: `vec3 stn(int i){return i==0?vec3(.04,.12,1.):
i==1?vec3(.52,-.24,.7):vec3(-.34,-.4,.48);}
float ht(vec2 p){float R=S(1),d=1e3,h=0.;
for(int i=0;i<3;i++){vec3 s=stn(i);
vec2 q=(p-s.xy)*vec2(1.,1.18);
float e=length(q)-R*s.z;d=min(d,e);
float r=R*s.z,z=1.-dot(q,q)/(r*r);
if(z>0.)h=max(h,sqrt(z)*r*(.75+.12*vn(q*22.)));}
float sp=S(0);
float line=p.y+.035*sin(p.x*3.1);
float k=smoothstep(sp*3.,sp*4.6,d);
float ring=sin(d/sp*TAU),flat_=sin(line/sp*TAU);
float g=mix(ring,flat_,k)*sp*.16*smoothstep(.0,.03,d);
return h+g;}
vec3 scene(vec2 p){p=stage(p);
float an=2.4+.7*sin(u_a);
vec3 l=normalize(vec3(cos(an),sin(an),S(2)));
float h=ht(p),e=.003;
vec3 n=normalize(vec3(h-ht(p+vec2(e,0)),h-ht(p+vec2(0,e)),e));
float sh=1.;
for(int i=1;i<=28;i++){float s=float(i)*.012;
vec2 q=p+l.xy/length(l.xy)*s;
float rise=h+s*l.z/length(l.xy);
sh=min(sh,sat(1.-(ht(q)-rise)*55.));}
float stone=0.;
for(int i=0;i<3;i++){vec3 s=stn(i);
stone=max(stone,fill(length((p-s.xy)*vec2(1.,1.18))-S(1)*s.z));}
float grain=vn(p*190.)-.5;
vec3 base=mix(A*(.93+.16*grain),B*(.8+.5*vn(p*26.)),stone);
float d=sat(dot(n,l));
vec3 c=base*(.24+.9*d*sh)+C*pow(d,14.)*.22*stone*sh;
return mix(c,u_b,sat(dot(p,p)*.34-.12));}` },
{ id: "pearl-strand", name: "Pearl strand", family: "solids",
  mood: ["quiet", "calm"],
  about: "A strand of pearls swaying in soft studio light.",
  use: "Jewellery, bridal and beauty houses.",
  avoid: "Not for industrial or software businesses.",
  colours: ["#fff6ee", "#e7c8c0", "#a9c3c9", "#161013"],
  names: ["Lamp", "Rose sheen", "Blue sheen", "Velvet"],
  sliders: [["Pearl size", 0.07, 0.14, 0.104], ["Drape", 0.2, 0.9, 0.55],
    ["Sway", 0, 0.3, 0.12]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
for(int s=0;s<2;s++){float fs=float(s);
for(int i=0;i<23;i++){float u=(float(i)-11.)/11.;
float sw=S(2)*sin(u_a+fs*1.7)*(1.-u*u);
vec2 o=vec2(u*(.95-fs*.12)+sw,
u*u*S(1)*(1.4-fs*.3)-S(1)*.8+.3-fs*.34+.02*sin(u_a+u*5.));
float r=S(0)*(1.-fs*.22)*(1.-.18*u*u);
vec2 d=(p-o)/r;float l=dot(d,d);
c*=1.-.5*exp(-length(p-o-vec2(.03,-.05))*length(p-o-vec2(.03,-.05))
/(r*r)*1.2);
if(l<1.){vec3 n=vec3(d,sqrt(1.-l));
float df=sat(dot(n,normalize(vec3(-.5,.7,.5))));
vec3 sheen=mix(B,C,.5+.5*sin(n.x*3.+n.y*2.+float(i)*.4+u_a));
vec3 col=sheen*(.25+.7*df)+A*pow(df,30.)*.8;
col+=B*pow(1.-n.z,2.)*.5;
c=mix(c,col,smoothstep(1.,.9,l));}}}
return c;}` }
];
