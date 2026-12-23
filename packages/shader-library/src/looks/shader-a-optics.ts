// Shader-a, beams, lamps and curves drawn by mathematics.
import type { SpecA } from "./shader-a-spec";

export const OPTICS_A: SpecA[] = [
{ id: "prism-split", name: "Prism split", family: "optics",
  mood: ["editorial", "precise"],
  about: "A white beam entering a glass prism and leaving as colours.",
  use: "Analysis, studios, printing and seeing-things-clearly ideas.",
  avoid: "Avoid if the page already has many colours.",
  colours: ["#f4f7fa", "#7f9cb5", "#f0b36b", "#090b12"],
  names: ["Beam", "Glass", "Lamp spill", "Dark room"],
  sliders: [["Prism size", 0.25, 0.55, 0.4], ["Spread", 0.1, 0.6, 0.32],
    ["Dust", 0, 1, 0.5]],
  body: `float tri(vec2 p,float r){const float k=1.732;
p.x=abs(p.x)-r;p.y=p.y+r/k;
if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.;
p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
vec3 scene(vec2 p){p=stage(p);float R=S(0);vec3 c=bgg(p);
float sw=.07*sin(u_a);
vec2 hit=vec2(-R*.45,R*.1),ex=vec2(R*.45,R*.06);
vec2 src=vec2(-1.7,-.34+sw);
float dust=.75+S(2)*.9*(vn(p*14.+lp(.9))-.45);
float d=sg(p,src,hit);
c+=A*(exp(-d*d*1800.)*.75+exp(-d*30.)*.12)*dust;
for(int i=0;i<36;i++){float t=float(i)/35.;
vec2 e=ex+vec2(1.7,(.12-S(1)*t)*1.7+sw*.8);
float dd=sg(p,ex,e);
vec3 hue=sat(abs(mod(t*4.6+vec3(0,4,2),6.)-3.)-1.);
float away=sat((p.x-ex.x)*2.+.25);
c+=hue*(exp(-dd*dd*2600.)*.11+exp(-dd*26.)*.006)*dust*(.3+.7*away);}
float g=tri(p,R);
float in1=sg(p,hit,ex);
c=mix(c,c*.7+B*.1+B*.14*sat(p.y/R+.5),fill(g));
c+=A*exp(-in1*in1*900.)*.22*fill(g);
c+=B*ln(g,.003)*(.45+.55*sat(dot(normalize(p),vec2(-.6,.8))));
c+=B*.25*ln(g+.035,.0015);
c+=C*.08*exp(-length(p-src*.6)*2.);
return c;}` },
{ id: "bokeh-depth", name: "Depth of lights", family: "optics",
  mood: ["calm", "playful"],
  about: "Out-of-focus lights in three depths drifting past the lens.",
  use: "Events, dining, weddings and evening retail openings.",
  avoid: "Not where the page must feel technical.",
  colours: ["#ffd08a", "#c8607a", "#7fc0c4", "#121018"],
  names: ["Amber lamps", "Rose lamps", "Cool lamps", "Night"],
  sliders: [["Light size", 0.05, 0.16, 0.095], ["Light share", 0.2, 0.9, 0.5],
    ["Lens rim", 0, 1, 0.6]],
  body: `vec3 scene(vec2 p){vec3 c=u_b*(1.+.5*exp(-p.y*p.y*3.));
for(int l=0;l<3;l++){float f=float(l);
float R=S(0)*(.45+f*.55);float cell=R*3.1;
vec2 g=p/cell+vec2(f*3.7,f*1.3),id=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=id+vec2(x,y);
float h=h21(i+f*17.);if(h>S(1))continue;
vec2 o=i+h22(i+f)+.12*vec2(sin(u_a+h*40.),cos(u_a+h*23.));
vec2 d=(g-o)*cell/R;
float hex=max(length(d),max(abs(d.x),dot(abs(d),vec2(.5,.866)))*1.07);
float soft=.1+(2.-f)*.02+f*.09;
float disc=1.-smoothstep(1.-soft,1.+soft*.5,hex);
float rim=smoothstep(.55,.95,hex)*disc*S(2);
float t=h21(i+5.);
vec3 col=t<.55?A:t<.8?B:C;
float br=.7+.3*sin(u_a*2.+h*30.);
c+=col*(disc*(.16+.06*(2.-f))+rim*.14)*br*(1.-f*.15);}}
return c;}`, calm: 0.82 },
{ id: "lighthouse-sweep", name: "Lighthouse sweep", family: "optics",
  mood: ["calm", "bold"],
  about: "A lighthouse beam turning through mist over a dark sea.",
  use: "Guidance, advisory, marine and coastal businesses.",
  avoid: "Not for businesses far from the idea of guidance.",
  colours: ["#ffe6b0", "#3c5f7a", "#d9735a", "#0a101c"],
  names: ["Beam", "Sea and mist", "Lantern red", "Night"],
  sliders: [["Beam width", 0.05, 0.3, 0.13], ["Mist", 0, 1, 0.55],
    ["Sea swell", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){float s=side();
vec2 o=vec2(s*asp()*.4*step(1.1,asp())+step(asp(),1.1)*.15,.1);
float hz=-.36;
vec3 c=mix(B*.55,u_b,sat((p.y-hz)*1.1));
vec2 g=p*20.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*220.)*step(.95,h21(id+2.))*.5*sat(p.y);
float an=u_a*1.;vec2 dir=vec2(cos(an),sin(an)*.14);
float zf=sin(an);
vec2 v=p-o;float mist=1.+S(1)*(fbm(p*2.5+lp(.5))-.5)*1.6;
for(float k=-1.;k<2.;k+=2.){vec2 d=normalize(dir*k);
float al=dot(v,d),ac=abs(v.x*d.y-v.y*d.x);
if(al<=0.)continue;
float w=.012+al*S(0)*(1.+.8*max(zf*k,0.));
float len=abs(cos(an))*.75+.25;
c+=A*exp(-pow(ac/w,2.)*1.6)*exp(-al*(1.3-len*.5))*.55*mist;}
c+=A*exp(-length(v)*9.)*(.5+.6*pow(max(zf,0.),8.));
if(p.y<hz){float dp=hz-p.y;
float wv=vn(vec2(p.x*5./(dp+.25),1./(dp+.06)*2.+sin(u_a)*S(2)*1.5));
c=mix(B*.28,u_b*.6,sat(dp*1.8));
c+=B*.3*smoothstep(.55,.9,wv)*S(2);
c+=A*exp(-pow((p.x-o.x)*7./(1.+dp*4.),2.))*smoothstep(.45,.85,wv)*.35;}
vec2 t=p-vec2(o.x,0.);
float half_=.032+(o.y-t.y)*.075;
float tow=max(abs(t.x)-half_,max(t.y-o.y+.045,hz-.02-t.y));
float rock=(length(vec2(t.x/.32,(p.y-hz+.1)/.15))-1.)*.15
+.035*(vn(p*18.)-.5);
vec3 tc=mix(u_b*1.8,A*.45,sat(.5-t.x/half_*.5*s));
tc=mix(tc,C*.6,step(.5,fract((t.y-hz)*5.5)));
c=mix(c,tc,fill(tow));
c=mix(c,u_b*.5,fill(rock));
float room=bx(t-vec2(0,o.y),vec2(.028,.036));
c=mix(c,A*(.8+.2*sin(u_a*2.)),fill(room));
c=mix(c,C*.5,fill(bx(t-vec2(0,o.y+.052),vec2(.04,.012))));
return c;}`, pace: 0.6 },
{ id: "fanous-glow", name: "Hanging lanterns", family: "optics",
  mood: ["quiet", "editorial"],
  about: "Pierced brass lanterns swaying, throwing patterned light.",
  use: "Ramadan, Eid, evening majlis, dates and gifting.",
  avoid: "Seasonal: not for an all-year opening.",
  colours: ["#ffc66e", "#8a5a2a", "#fff0cc", "#110c12"],
  names: ["Flame", "Brass", "Hot light", "Night"],
  sliders: [["Lantern size", 0.16, 0.34, 0.25], ["Sway", 0, 0.2, 0.08],
    ["Wall light", 0, 1.5, 0.8]],
  body: `vec4 lamp(vec2 p,vec2 piv,float len,float s,float ph){
float a=S(1)*sin(u_a+ph);
vec2 q=rot(-a)*(p-piv);
float chain=ln(q.x,.0022)*step(-len,q.y)*step(q.y,0.);
q.y+=len+s;q/=s;
float body=max(abs(q.x)-.55+.22*abs(q.y),abs(q.y)-.6);
float roof=max(abs(q.x)-(.92-q.y)*1.1,max(.6-q.y,q.y-.95));
float foot=max(abs(q.x)-.34+(q.y+.6)*.3,max(q.y+.6,-.9-q.y));
float tip=length(q-vec2(0,1.02))-.08;
float frame=min(roof,min(foot,tip));
vec3 col=vec3(0);float al=chain;col=B*.7;
if(body*s<px()){vec2 g=vec2(q.x/(.55-.22*abs(q.y))*1.6,q.y*3.);
vec2 h=fract(g+vec2(0,.5))-.5;
float star=min(abs(h.x)+abs(h.y),max(abs(h.x),abs(h.y))*1.35);
float hole=1.-smoothstep(.34,.39,star);
float rib=step(abs(abs(q.x)-(.55-.22*abs(q.y))*.34),.02);
hole=max(hole,0.)*(1.-rib)*step(abs(q.y),.5);
float fl_=.85+.15*sin(u_a*5.+ph*9.+q.y*3.);
vec3 glass=mix(A,C,sat(1.-length(q)*1.4))*fl_;
vec3 metal=B*(.3+.7*sat(.5-q.x));
vec3 b=mix(metal,glass,hole);
col=mix(col,b,fill(body*s));al=max(al,fill(body*s));}
vec3 m=B*(.35+.85*sat(.45-q.x*.8))+C*.3*ln(q.y-.62,.02);
col=mix(col,m,fill(frame*s));al=max(al,fill(frame*s));
return vec4(col,al);}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);float s=S(0);
vec2 piv[3]=vec2[3](vec2(.02,1.1),vec2(-.56,1.1),vec2(.56,1.1));
float ln_[3]=float[3](.66,.28,.42);
for(int i=0;i<3;i++){float f=float(i),sz=s*(i==0?1.:.66);
float a=S(1)*sin(u_a+f*2.2);
vec2 mid=piv[i]+rot(a)*vec2(0,-(ln_[i]+sz));
vec2 d=p-mid;float r=length(d),an=atan(d.y,d.x)+a;
float ray_=.55+.45*smoothstep(-.2,.6,sin(an*12.)*sin(an*5.+f));
float fk=.92+.08*sin(u_a*5.+f*5.);
c+=A*exp(-r*3.2)*.22*ray_*S(2)*fk+B*exp(-r*1.4)*.1*S(2);}
for(int i=0;i<3;i++){float f=float(i),sz=s*(i==0?1.:.66);
vec4 l=lamp(p,piv[i],ln_[i],sz,f*2.2);c=mix(c,l.rgb,l.a);}
return c;}`, pace: 0.6 },
{ id: "stage-spot", name: "Stage spotlights", family: "optics",
  mood: ["bold", "editorial"],
  about: "Spotlights crossing in haze, pooling on a round stage.",
  use: "Launches, awards, performance venues and show openings.",
  avoid: "Put a real subject on it, or keep it for events only.",
  colours: ["#ffe3bd", "#7aa9b8", "#e08a63", "#0c0b10"],
  names: ["Warm lamp", "Cool lamp", "Side lamp", "House dark"],
  sliders: [["Beam width", 0.06, 0.24, 0.13], ["Haze", 0, 1, 0.55],
    ["Stage size", 0.35, 0.8, 0.58]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=u_b;
float R=S(2),ti=.24,fy=-.56;
float haze=1.+S(1)*(fbm(p*vec2(2.,3.)+lp(.6))-.5)*1.8;
vec2 e=vec2(p.x,(p.y-fy)/ti);float r=length(e)-R;
float side_=max(abs(p.x)-R,p.y-fy);
side_=max(side_,length(vec2(p.x,(p.y-fy+.11)/ti))-R);
c=mix(c,B*.12*(1.-abs(p.x)/R)+u_b*1.3,fill(min(side_,1.)));
float top=fill(r*ti);
c=mix(c,u_b*1.9,top);
for(int i=0;i<3;i++){float f=float(i);
vec3 col=i==0?A:i==1?B:C;
vec2 src=vec2((f-1.)*.9+(i==0?.06:0.),1.15);
vec2 aim=vec2(sin(u_a+f*2.1)*R*.62*(i==0?.35:1.),fy);
vec2 d=normalize(aim-src),v=p-src;
float al=dot(v,d),ac=abs(v.x*d.y-v.y*d.x);
float L=length(aim-src);
float w=.025+al*S(0);
float beam=exp(-pow(ac/w,4.))*step(0.,al)*smoothstep(L+.06,L-.05,al);
c+=col*beam*(.1+.14*al/L)*haze;
vec2 pool=vec2(p.x-aim.x,(p.y-fy)/ti)/(w*0.+L*S(0)*1.15);
c+=col*exp(-pow(length(pool),4.))*.5*top;
c+=col*exp(-length(p-src)*7.)*.6;}
c+=A*ln(r*ti,.0025)*(.25+.5*sat(-(p.y-fy)*6.));
return c;}` },
{ id: "harmonograph", name: "Harmonograph", family: "mathematics",
  mood: ["quiet", "precise"],
  about: "One unbroken fading curve, as drawn by swinging pendulums.",
  use: "Music, architecture, research and thoughtful consultancies.",
  avoid: "Too slight for busy retail pages.",
  colours: ["#f4dfb4", "#6aa7a8", "#fff6e2", "#10141c"],
  names: ["Start of line", "End of line", "Pen point", "Paper night"],
  sliders: [["Figure size", 0.5, 1, 0.82], ["Fade", 0.2, 2.4, 1.1],
    ["Line width", 0.0015, 0.006, 0.003]],
  body: `vec2 pt(float t){float e=exp(-t*S(1)*.035);
float ph=u_a;
return S(0)*.5*e*vec2(sin(t*2.+ph)+sin(t*3.01),
sin(t*3.+1.3)+sin(t*2.+ph*1.+.6));}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
if(length(p)>S(0)*1.45)return c;
float best=1e3,age=0.,prev=0.;vec2 a=pt(0.);
for(int i=1;i<420;i++){float t=float(i)*.075;vec2 b=pt(t);
float d=sg(p,a,b);
float al=1.-float(i)/420.;
c+=mix(B,A,al)*fill(d-S(2))*(.4+.6*al);
c+=mix(B,A,al)*exp(-d*140.)*.004;
a=b;}
float t=fract(T*1.)*31.4;
c+=C*(fill(length(p-pt(t))-.012)+exp(-length(p-pt(t))*30.)*.4);
return c;}`, pace: 0.5 },
{ id: "epicycle-draw", name: "Circles on circles", family: "mathematics",
  mood: ["precise", "playful"],
  about: "Arms turning on arms, the tip tracing a flower as it goes.",
  use: "Education, mathematics tutoring, engineering and planning.",
  avoid: "Not for hurried, sales-led pages.",
  colours: ["#f0d69a", "#5d969c", "#ef8a5c", "#0f1318"],
  names: ["Arms", "Circles", "Drawn line", "Board"],
  sliders: [["Reach", 0.55, 1, 0.82], ["Petals", 2, 7, 4],
    ["Second wheel", 0, 0.5, 0.26]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float n=floor(S(1)),R=S(0);
float r1=R*.58,r2=R*.42*(1.-S(2)),r3=R*.42*S(2);
float f1=1.,f2=-(n-1.),f3=n+1.;
float head=fract(T)*TAU;
vec2 a=vec2(r1+r2+r3,0.);float best=1e3;
for(int i=1;i<=220;i++){float fi=float(i)/220.;float t=fi*TAU;
vec2 b=r1*vec2(cos(t*f1),sin(t*f1))+r2*vec2(cos(t*f2),sin(t*f2))
+r3*vec2(cos(t*f3),sin(t*f3));
float d=sg(p,a,b);
float back=fract((head-t)/TAU);
c=mix(c,C,fill(d-.0022)*(.22+.78*pow(1.-back,2.)));
c+=C*exp(-d*60.)*.006*(1.-back);
a=b;}
vec2 o=vec2(0);
float rr[3]=float[3](r1,r2,r3),ff[3]=float[3](f1,f2,f3);
for(int i=0;i<3;i++){
vec2 e=o+rr[i]*vec2(cos(head*ff[i]),sin(head*ff[i]));
c=mix(c,B,ln(length(p-o)-rr[i],.0014)*.6);
c=mix(c,A,fill(sg(p,o,e)-.0035));
c=mix(c,A,fill(length(p-o)-.012));o=e;}
c=mix(c,C,fill(length(p-o)-.02));c+=C*exp(-length(p-o)*22.)*.4;
return c;}`, pace: 0.4, still: 5 },
{ id: "julia-bloom", name: "Fractal bloom", family: "mathematics",
  mood: ["bold", "calm"],
  about: "A fractal coastline of spirals, slowly folding and unfolding.",
  use: "Research, technology, art and curiosity-led openings.",
  avoid: "Avoid under long text: rich detail competes with it.",
  colours: ["#f3d9a4", "#2f6f7a", "#c7663f", "#0b0e16"],
  names: ["Edge light", "Outer field", "Inner flame", "Core"],
  sliders: [["Zoom", 0.8, 2, 1.25], ["Morph", 0, 0.08, 0.028],
    ["Banding", 0.5, 3, 1.3]],
  body: `vec3 scene(vec2 p){p=stage(p);
vec2 z=rot(.45)*p*1.45/S(0);
vec2 k=vec2(-.79,.15)+S(1)*vec2(cos(u_a),sin(u_a));
float m=0.,i_=0.;
for(int i=0;i<80;i++){
z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+k;
m=dot(z,z);if(m>64.)break;i_+=1.;}
if(i_>=80.)return mix(u_b,C*.35,sat(dot(z,z)*.6));
float sm=i_-log2(max(log2(m),1.))+1.;
float t=sat(sm/34.*S(2));
vec3 c=mix(u_b,B*.85,smoothstep(.02,.3,t));
c=mix(c,C,smoothstep(.3,.62,t));
c=mix(c,A,smoothstep(.62,.96,t));
c*=.86+.14*cos(sm*1.9);
return c;}`, calm: 0.82 },
{ id: "field-lines", name: "Field lines", family: "mathematics",
  mood: ["precise", "quiet"],
  about: "Lines of force streaming between two charges that circle.",
  use: "Electrical, energy, physics and engineering consultancies.",
  avoid: "Not a measurement: never pair it with invented values.",
  colours: ["#f4b860", "#5fa8b4", "#f6f0e2", "#0c1119"],
  names: ["Source", "Sink", "Flow light", "Field dark"],
  sliders: [["Charge gap", 0.25, 0.7, 0.45], ["Line count", 8, 32, 18],
    ["Flow light", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p);
vec2 o=S(0)*vec2(cos(u_a)*.25+1.,sin(u_a)*.55)*rot(.0);
o=vec2(S(0)*cos(.45*sin(u_a)),S(0)*sin(.45*sin(u_a)));
vec2 a=p+o,b=p-o;float ra=length(a),rb=length(b);
float psi=atan(a.y,a.x)-atan(b.y,b.x);
float phi=log(rb/ra);
float n=floor(S(1));
float k=psi/TAU*n;
float w=fwidth(psi)*n/TAU;if(w>1.)w=fwidth(k);
float d=abs(fract(k)-.5);
float gw=max(length(vec2(dFdx(k),dFdy(k))),1e-4);
if(gw>.5)gw=.02;
float line=1.-smoothstep(.6,1.6,(.5-d)/gw);
float mixv=sat(.5-phi*.45);
vec3 col=mix(A,B,sat(.5+phi*-.5));
float fade=exp(-dot(p,p)*.55);
float run=pow(.5+.5*sin(phi*7.+u_a*3.+floor(k)*1.7),8.);
vec3 c=bgg(p)+col*line*(.3+run*S(2))*fade;
c+=A*(fill(ra-.05)+exp(-ra*10.)*.5);
c+=B*(fill(rb-.05)+exp(-rb*10.)*.5);
c+=C*line*run*.25*fade;
return c;}`, pace: 0.6 },
{ id: "twin-helix", name: "Twin helix", family: "mathematics",
  mood: ["calm", "precise"],
  about: "Two strands of spheres winding round one another in depth.",
  use: "Clinics, genetics education, wellness and life science.",
  avoid: "Never suggest testing or results the client does not offer.",
  colours: ["#e9f2ee", "#e08f6c", "#55a3a3", "#0a1118"],
  names: ["Highlight", "First strand", "Second strand", "Depth"],
  sliders: [["Helix width", 0.2, 0.5, 0.34], ["Turns", 1, 3.5, 2],
    ["Lean", 0, 1, 0.45]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
p=rot(S(2))*p;float R=S(0);
for(int pass=0;pass<3;pass++){
for(int i=0;i<34;i++){float u=float(i)/33.,y=(u-.5)*2.3;
float a=u*S(1)*TAU+u_a;
float z=sin(a);
int lay=z<-.34?0:z<.34?1:2;
vec2 m=vec2(cos(a)*R,y),n=vec2(-cos(a)*R,y);
if(lay==1&&pass==1&&mod(float(i),2.)<.5){
float d=sg(p,m,n);
vec3 rc=mix(C,B,sat((p.x-n.x)/(m.x-n.x+1e-3)));
c=mix(c,rc*.45,fill(d-.006));}
for(int s=0;s<2;s++){float zz=s==0?z:-z;
int l2=zz<-.34?0:zz<.34?1:2;
if(l2!=pass)continue;
vec2 o=s==0?m:n;float rad=.045*(1.+zz*.34);
vec2 d=(p-o)/rad;float q=dot(d,d);
if(q<1.){vec3 nn=vec3(d,sqrt(1.-q));
float df=sat(dot(nn,vec3(-.5,.6,.62)));
vec3 col=(s==0?B:C)*(.22+.85*df)+A*pow(df,22.)*.55;
col=mix(u_b,col,.55+.45*sat(zz*.5+.6));
c=mix(c,col,smoothstep(1.,.8,q));}}}}
return c;}`, pace: 0.5 }
];
