// Shader-a, tilings and repeated geometry.
import type { SpecA } from "./shader-a-spec";

export const TILES_A: SpecA[] = [
{ id: "girih-lattice", name: "Girih lattice", family: "geometry",
  mood: ["precise", "editorial"],
  about: "Interlaced eight-point stars in raised brass, light passing over.",
  use: "Government-facing, finance, architecture and culture work.",
  avoid: "Do not use as mere decoration behind unrelated products.",
  colours: ["#f3d28a", "#2e6a68", "#fff4d8", "#0b1618"],
  names: ["Brass", "Tile ground", "Glint", "Grout"],
  sliders: [["Tile size", 0.25, 0.8, 0.46], ["Band width", 0.008, 0.04, 0.019],
    ["Glint", 0, 1.5, 0.8]], calm: 0.86,
  body: `float oct(vec2 q,float r){vec2 a=abs(q),b=abs(rot(.7854)*q);
float s1=max(a.x,a.y)-r,s2=max(b.x,b.y)-r;return min(s1,s2);}
float net(vec2 p){float s=S(0);vec2 q=mod(p,s)-s*.5;
vec2 r=mod(p+s*.5,s)-s*.5;
float d=abs(oct(q,s*.32));
d=min(d,abs(oct(r,s*.17)));
vec2 a=abs(q);float spoke=max(min(a.x,a.y),s*.4-max(a.x,a.y));
d=min(d,spoke);
float dg=abs(a.x-a.y)*.707;
d=min(d,max(dg,s*.46-length(q)));
return d;}
vec3 scene(vec2 p){float d=net(p)-S(1);
float wood=1.-smoothstep(-px(),px(),d);
vec2 e=vec2(.006,-.006);
float rise=smoothstep(0.,-S(1),d);
float nx=clamp((net(p+e.xx)-net(p-e.xx))/.012,-1.,1.);
float sweep=exp(-pow((dot(p,vec2(.8,.6))-sin(u_a)*1.6)*1.8,2.));
vec2 s=vec2(S(0));vec2 id=floor(p/s);
float st=fill(oct(mod(p,s)-s*.5,S(0)*.32));
vec3 ground=mix(u_b*1.5,B*(.55+.25*h21(id)),st);
ground*=.65+.35*smoothstep(0.,.05,d);
vec3 brass=A*(.35+.35*rise+.2*nx)+C*sweep*S(2)*(.25+.5*max(nx,0.));
return mix(ground+C*sweep*.04*S(2),brass,wood);}` },
{ id: "hex-flip", name: "Turning tiles", family: "geometry",
  mood: ["playful", "precise"],
  about: "Hexagon tiles flipping over in a wave to show a second face.",
  use: "Product ranges, studios, retail launches and events.",
  avoid: "Not for solemn subjects: the flip is light-hearted.",
  colours: ["#e5cfa6", "#2d5f73", "#c8644a", "#0e1418"],
  names: ["Front face", "Back face", "Edge", "Gap"],
  sliders: [["Tile size", 0.08, 0.26, 0.15], ["Wave length", 0.5, 4, 1.8],
    ["Tile gap", 0.02, 0.18, 0.07]],
  body: `float hex(vec2 q){q=abs(q);return max(q.x,dot(q,vec2(.5,.866)));}
vec3 scene(vec2 p){float s=S(0);vec2 q=p/s,r=vec2(1.,1.732),h=r*.5;
vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;
vec2 g=dot(a,a)<dot(b,b)?a:b,id=q-g;
float ph=u_a-dot(id*s,vec2(.85,.5))*S(1);
float ang=3.14159*smoothstep(.2,.8,.5+.5*sin(ph))
;float c0=cos(ang);
vec2 f=vec2(g.x,g.y/max(abs(c0),.04));
float d=(hex(f)-.5+S(2)*.5)*s;
float below=hex(g+vec2(0.,.09))-.5+S(2)*.5;
vec3 c=u_b*(1.-.5*(1.-smoothstep(0.,.1,below)));
vec3 face=c0>0.?A:B;
float shade=.35+.65*abs(c0);
face*=shade*(.86+.2*f.y+.06*h21(floor(id*3.)));
face+=C*(1.-abs(c0))*.5;
face+=.1*smoothstep(.34,.48,f.y)*abs(c0);
return mix(c,face,fill(d));}`, calm: 0.9 },
{ id: "quasi-field", name: "Fivefold field", family: "geometry",
  mood: ["quiet", "editorial"],
  about: "A never-repeating fivefold pattern drifting like cast relief.",
  use: "Research, consulting, design and software with depth.",
  avoid: "Not behind fine print: the pattern is busy at small sizes.",
  colours: ["#d9c7a7", "#46606a", "#f7efe0", "#11161b"],
  names: ["Ridge", "Valley", "Light", "Shadow"],
  sliders: [["Grain size", 8, 30, 16], ["Relief", 0.3, 2, 1.1],
    ["Band count", 1, 6, 3]],
  body: `float qf(vec2 p){float s=0.;for(int i=0;i<5;i++){
float a=float(i)*1.25664;
s+=cos(dot(p,vec2(cos(a),sin(a)))*S(0)+sin(u_a+a*2.)*2.);}
return s/5.;}
float ht(vec2 p){float v=qf(p)*S(2);
return smoothstep(.15,.85,abs(fract(v*.5)*2.-1.));}
vec3 scene(vec2 p){float e=.004,h=ht(p);
vec3 n=normalize(vec3((h-ht(p+vec2(e,0)))*S(1)*.9,
(h-ht(p+vec2(0,e)))*S(1)*.9,1.));
vec3 l=normalize(vec3(-.5,.7,.6));
float d=sat(dot(n,l));
vec3 c=mix(B,A,h)*(.3+.8*d);
c+=C*pow(sat(dot(n,normalize(l+vec3(0,0,1)))),30.)*.35;
return mix(c,u_b,sat(dot(p,p)*.12));}`, calm: 0.9 },
{ id: "facet-cells", name: "Facet cells", family: "geometry",
  mood: ["bold", "calm"],
  about: "Irregular cut-stone facets catching a light that circles them.",
  use: "Stone, tiling, interiors and premium materials.",
  avoid: "Not for soft, gentle brands.",
  colours: ["#e8d6bd", "#7d6a6e", "#ffb877", "#141118"],
  names: ["Lit stone", "Dim stone", "Warm light", "Joint"],
  sliders: [["Facet size", 0.12, 0.6, 0.3], ["Tilt", 0.2, 2, 1],
    ["Joint width", 0.005, 0.06, 0.018]],
  body: `vec3 scene(vec2 p){vec2 q=p/S(0),i=floor(q),f=fract(q);
float d1=8.,d2=8.;vec2 id=i,m1=vec2(0),m2=vec2(0);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);
vec2 o=h22(i+g);o=.5+.38*sin(o*TAU+u_a*.0+o.yx*3.);
vec2 r=g+o-f;float d=dot(r,r);
if(d<d1){d2=d1;m2=m1;d1=d;id=i+g;m1=r;}
else if(d<d2){d2=d;m2=r;}}
float edge=dot((m1+m2)*.5,normalize(m2-m1))*S(0);
vec2 tl=(h22(id+3.)-.5)*S(1);
vec3 n=normalize(vec3(tl-m1*.25,1.));
vec3 l=normalize(vec3(cos(u_a),sin(u_a),.75));
float d=sat(dot(n,l));
vec3 c=mix(B*.45,A,d*d)*(.85+.25*h21(id));
c+=C*pow(d,8.)*.55;
c*=.75+.25*smoothstep(0.,.05,edge);
return mix(u_b,c,smoothstep(S(2)*.5,S(2)*.5+px(),edge));}`, calm: 0.9 },
{ id: "conduit-arcs", name: "Flowing conduits", family: "geometry",
  mood: ["precise", "playful"],
  about: "Quarter-turn pipes joined into one network, light moving inside.",
  use: "Utilities, plumbing, networks, logistics and integration.",
  avoid: "Never present it as a diagram of the client's own system.",
  colours: ["#8fa9a4", "#f0a252", "#f4eee0", "#0c1215"],
  names: ["Pipe", "Flow", "Glint", "Wall"],
  sliders: [["Tile size", 0.18, 0.5, 0.3], ["Pipe width", 0.05, 0.2, 0.11],
    ["Flow length", 0.1, 0.8, 0.4]],
  body: `vec3 scene(vec2 p){vec2 q=p/S(0),i=floor(q),f=fract(q)-.5;
float flip=h21(i)<.5?-1.:1.;f.x*=flip;
vec2 c0=f.x+f.y>0.?vec2(.5):vec2(-.5);
vec2 v=f-c0;float r=length(v),x=(r-.5)/S(1);
float an=atan(v.y,v.x)/1.5708;
float chk=mod(i.x+i.y,2.)*2.-1.;
float dirn=chk*flip*sign(c0.x);
float k=fract(an*dirn-T*2.);
vec3 c=u_b*(1.+.25*h21(i+5.));
float sh=length(v-vec2(.06,-.08))-.5;
c*=1.-.55*(1.-smoothstep(S(1),S(1)*2.2,abs(sh)));
if(abs(x)<1.){float z=sqrt(1.-x*x);
vec3 pipe=A*(.12+.55*z)+C*pow(sat(z*.8-x*.6*sign(c0.y)),12.)*.5;
float on=smoothstep(S(2),0.,k)*smoothstep(0.,.04,k);
pipe=mix(pipe,B*(.5+.6*z),on*sat(1.-abs(x)*1.4));
c=mix(c,pipe,smoothstep(1.,1.-px()*2./(S(0)*S(1)),abs(x)));}
return c;}`, calm: 0.82 },
{ id: "basket-weave", name: "Woven bands", family: "geometry",
  mood: ["calm", "editorial"],
  about: "Broad bands woven over and under, sliding slowly through.",
  use: "Craft, furniture, textile trade and home brands.",
  avoid: "Not for software or medical subjects.",
  colours: ["#d8b184", "#8b4a35", "#f4e3c4", "#1a100c"],
  names: ["Warp", "Weft", "Fibre light", "Gap"],
  sliders: [["Band size", 0.1, 0.36, 0.2], ["Band fill", 0.6, 0.96, 0.84],
    ["Fibre", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){vec2 q=rot(.7854)*p/S(0);
vec2 i=floor(q),f=fract(q)-.5;
float over=mod(i.x+i.y,2.);float w=S(1)*.5;
float inx=step(abs(f.x),w),iny=step(abs(f.y),w);
vec3 c=u_b;
for(int k=0;k<2;k++){bool vert=(k==0)==(over>.5);
float in0=vert?inx:iny;if(in0<.5)continue;
float across=(vert?f.x:f.y)/w;
float along=vert?q.y:q.x;
float fa=fract(along*.5+(vert?i.x:i.y)*.5)*2.;
float lift=vert?(over<.5?1.:0.):(over>.5?1.:0.);
float wave=sin((along+(vert?i.x:i.y))*3.14159);
float round=sqrt(sat(1.-across*across*.8));
float slide=along-fract(T)*(vert?4.:-4.);
float fib=vn(vec2(across*14.,mod(slide*3.,12.)));
vec3 base=(vert?A:B)*(.45+.55*round)*(.6+.4*abs(wave));
base*=1.-S(2)*.45*(fib-.3);
base+=C*S(2)*.14*pow(round,6.)*abs(wave);
c=base;}
return c;}`, calm: 0.9 },
{ id: "stacked-blocks", name: "Stacked blocks", family: "geometry",
  mood: ["bold", "precise"],
  about: "An isometric wall of cubes, columns easing up and down.",
  use: "Storage, construction, shipping and modular products.",
  avoid: "Not a chart: the heights mean nothing.",
  colours: ["#f2cf9a", "#b85f43", "#4a3b52", "#17121d"],
  names: ["Top face", "Left face", "Right face", "Gap"],
  sliders: [["Cube size", 0.1, 0.3, 0.18], ["Lift", 0, 1, 0.6],
    ["Edge light", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){float s=S(0);vec2 q=p/s;
vec2 r=vec2(1.732,3.),h=r*.5;
float col=floor(q.x/.866);
q.y+=S(1)*.6*sin(fract(T)*TAU+col*.7);
vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;
vec2 g=dot(a,a)<dot(b,b)?a:b,id=q-g;
float an=atan(g.x,g.y)/TAU*6.;
int face=abs(an)<1.?0:(g.x<0.?1:2);
vec3 c=face==0?A:face==1?B:C;
float e=min(min(abs(g.x),abs(g.y+g.x*.577)),abs(g.y-g.x*.577));
vec2 ag=abs(g);float rim=.866-max(ag.x,dot(ag,vec2(.5,.866)));
c*=.72+.28*sat(1.-length(g-vec2(-.3,.3))*.7)+.1*h21(floor(id*2.));
float seam=face==0?min(abs(g.y-abs(g.x)*.577),rim):
min(abs(g.x),min(rim,abs(g.y-abs(g.x)*.577)));
c+=A*S(2)*.35*(1.-smoothstep(0.,.045,seam));
c=mix(u_b,c,smoothstep(.0,.03,rim));
return c*(.8+.2*sat(p.y+.6));}`, calm: 0.9 },
{ id: "sunflower-seeds", name: "Seed spiral", family: "geometry",
  mood: ["calm", "playful"],
  about: "Seeds set in a golden spiral, swelling in waves from the core.",
  use: "Wellness, food growers, education and gardens.",
  avoid: "Not for heavy industry.",
  colours: ["#f6d98b", "#c8692f", "#7ea37a", "#101510"],
  names: ["Core", "Middle", "Rim", "Ground"],
  sliders: [["Seed spacing", 0.028, 0.07, 0.042], ["Seed size", 0.4, 1, 0.75],
    ["Wave", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float s=S(0),r=length(p);
float n0=r*r/(s*s);
for(int k=-30;k<30;k++){float n=floor(n0)+float(k);
if(n<1.||n>520.)continue;
float a=n*2.39996+u_a*.0+.12*sin(u_a-n*.008);
float rr=s*sqrt(n);vec2 o=rr*vec2(cos(a),sin(a));
float w=sin(u_a*1.-rr*9.);
float rad=s*.62*S(1)*(1.+S(2)*.45*w);
vec2 d=p-o;float l=length(d);
if(l<rad*1.6){c*=1.-.45*(1.-smoothstep(rad*.7,rad*1.6,
length(d-vec2(.008,-.012))));
float t=sat(rr/.95);
vec3 col=mix(mix(A,B,sat(t*1.8)),C,sat(t*2.-1.));
float z=sqrt(sat(1.-l*l/(rad*rad)));
col*=.4+.6*sat(dot(vec3(d/rad,z),vec3(-.5,.6,.65)));
col+=A*pow(sat(dot(vec3(d/rad,z),vec3(-.4,.5,.76))),18.)*.4;
col*=.8+.3*(.5+.5*w)*S(2)+.2*(1.-S(2));
c=mix(c,col,fill(l-rad));}}
return c;}` },
{ id: "moire-gratings", name: "Moire gratings", family: "geometry",
  mood: ["quiet", "precise"],
  about: "Two fine ring sets sliding over each other into broad bands.",
  use: "Optics, audio, printing and design practices.",
  avoid: "Not beside small text or where eye strain matters.",
  colours: ["#e9d8b8", "#5f8f97", "#c9785a", "#0d1117"],
  names: ["First lines", "Second lines", "Crossing", "Ground"],
  sliders: [["Line count", 20, 70, 38], ["Offset", 0.02, 0.4, 0.14],
    ["Line weight", 0.15, 0.75, 0.42]],
  body: `float g(float r){float w=fwidth(r)*1.;
float v=abs(fract(r)-.5)*2.;
return smoothstep(S(2)+w*2.,S(2)-w*2.,v);}
vec3 scene(vec2 p){p=stage(p);
vec2 o=S(1)*vec2(cos(u_a),sin(u_a)*.6);
float a=g(length(p-o)*S(0)*.5),b=g(length(p+o)*S(0)*.5);
float m=smoothstep(1.3,.5,length(p));
vec3 c=u_b;
c=mix(c,A*.8,a*m);c=mix(c,B*.8,b*m*.85);
c=mix(c,C*1.15,a*b*m);
return c+(h21(gl_FragCoord.xy)-.5)/90.;}` },
{ id: "mirror-wheel", name: "Mirror wheel", family: "geometry",
  mood: ["bold", "playful"],
  about: "Coloured glass shards folded by mirrors into a turning rosette.",
  use: "Events, festivals, arts and celebration pages.",
  avoid: "Not for calm or clinical services.",
  colours: ["#e0a458", "#2f7f7a", "#a8434f", "#140f14"],
  names: ["Amber shards", "Teal shards", "Red shards", "Dark"],
  sliders: [["Mirrors", 4, 12, 8], ["Shard size", 0.1, 0.4, 0.22],
    ["Turn", 0, 2, 1]],
  body: `vec3 scene(vec2 p){p=stage(p);float r=length(p),a=atan(p.y,p.x);
float n=floor(S(0)),w=TAU/n;
a=abs(mod(a+u_a*.0+sin(u_a)*S(2)*.4,w)-w*.5);
vec2 q=r*vec2(cos(a),sin(a))/S(1);
q+=vec2(.8*cos(u_a),.8*sin(u_a))*S(2)*.5;
vec2 i=floor(q),f=fract(q);
float d1=8.,d2=8.;vec2 id=i;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);
vec2 v=g+h22(i+g+4.)-f;float d=abs(v.x)+abs(v.y);
if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
float h=h21(id+1.);
vec3 col=h<.34?A:h<.67?B:C;
col*=.55+.6*h21(id+8.)+.25*sin(u_a+h*20.);
col+=.22*A*smoothstep(.55,0.,d1);
col*=smoothstep(.0,.09,d2-d1);
float m=smoothstep(.98,.9,r);
col+=A*.5*exp(-pow((r-.99)*60.,2.));
return mix(bgg(p),col,m)+A*exp(-pow((r-.99)*60.,2.))*.25;}` }
];
