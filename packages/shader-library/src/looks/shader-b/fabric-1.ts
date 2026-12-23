// Fabric, part one: how cloth folds, weaves and takes the light.
import { own, type OwnLook } from "./kit";

export const FABRIC_1: OwnLook[] = [
own({ id: "satin-drape", family: "fabric", name: "Satin drape",
  about: "Heavy satin falling in soft folds with a gliding sheen.",
  use: "Fashion, bridal, salons and premium launches.",
  avoid: "Behind thin light text where the sheen passes.",
  col: "#2a0b16 #b3324f #ffd5cf", names: "Fold shade,Satin,Sheen",
  dials: "Fold count:1.5:6:3|Fold depth:0.3:1.6:1|Sheen:0:1:0.6",
  mood: "bold calm", body: `float hgt(vec2 p){
float s=p.x+p.y*.35+.25*sin(p.y*1.7+T)+.3*vn(p*1.2+lp(.3));
return (sin(s*S(0)*2.2)*.7+sin(s*S(0)*3.7+p.y*2.+T)*.3)*S(1)*.22
+sin(p.x*1.3-p.y*2.6+cos(T))*.07;}
vec3 look(vec2 p){
float e=.01,h=hgt(p);
vec3 n=normalize(vec3(h-hgt(p+vec2(e,0)),h-hgt(p+vec2(0,e)),e));
vec3 l=normalize(vec3(-.55,.45,.7));
float d=dot(n,l)*.5+.5;
vec3 half1=normalize(l+vec3(0,0,1));
float an=dot(n.xy,normalize(vec2(1,.35)));
float sp=exp(-pow((dot(n,half1)-.95)*9.,2.))*S(2);
float weave=(vn(p*vec2(240.,30.))-.5)*.06;
vec3 c=mix(BG,A,sat(d*d*1.35+weave));
c+=B*sp*.75+B*pow(sat(an*.5+.5),6.)*S(2)*.22;
return c;}` }),
own({ id: "stage-pleats", family: "fabric", name: "Stage curtain",
  about: "A velvet curtain swaying, with footlights along its hem.",
  use: "Events, theatres, opening nights and announcements.",
  avoid: "Everyday retail; it promises an occasion.",
  col: "#0c0305 #8e1023 #ffc46b", names: "Dark,Velvet,Footlight",
  dials: "Pleat count:4:16:9|Sway:0:1:0.5|Parting:0:0.8:0.22",
  mood: "bold playful", body: `vec3 look(vec2 p){
float side=sign(p.x+1e-4),x=abs(p.x);
float open1=S(2)*(.5+.45*sat(.2-p.y*.6))*(1.+.08*sin(T));
float u=(x-open1)/(1.9-open1);
float ph=u*S(0)*3.14159+sin(T+p.y*2.+side)*S(1)*.7*(1.-p.y)*.5
+side*1.3+p.y*u*.8;
float f=sin(ph)+.35*sin(ph*2.3+1.);
float lit=pow(sat(.5+.42*cos(ph)),2.);
float rim=pow(sat(1.-abs(cos(ph))),6.)*.12;
vec3 c=mix(BG,A,sat(lit+f*.12));c+=A*rim;
c*=.45+.65*sat(1.-(p.y+1.)*.35);
float foot=exp(-(p.y+1.)*3.2);
c+=B*foot*.5*(.6+.4*lit);
float edge=x-open1-.02*sin(p.y*9.+side);
vec3 back=BG*.6+B*exp(-dot(p*vec2(2.2,1.),p*vec2(2.2,1.)))*.35;
c*=.6+.4*sat(edge*7.);
return mix(back,c,ink(-edge));}` }),
own({ id: "twill-macro", family: "fabric", name: "Twill close-up",
  about: "Cloth seen very close: round threads over and under.",
  use: "Tailors, uniforms, upholstery and textile traders.",
  avoid: "Small cards; the threads turn to noise.",
  col: "#0e1420 #2f4f82 #c9bfae #ffffff",
  names: "Gap,Warp thread,Weft thread,Fibre shine",
  dials: "Thread count:5:24:10|Lean:-0.8:0.8:0.3|Raking light:0:1:0.6",
  mood: "precise quiet", body: `vec3 look(vec2 p){
vec2 q=rot(S(1))*p*S(0);
q.y+=.25*sin(q.x*.35+T);q.x+=.15*sin(q.y*.3-T);
vec2 i=floor(q),f=fract(q)-.5;
bool up=mod(i.x+i.y,4.)<2.;
float prof=up?cos(f.x*3.):cos(f.y*3.);
float along=up?f.y:f.x;
vec3 col=up?A:B;
float twist=sin((up?f.y+f.x*.6:f.x+f.y*.6)*19.+hs(up?i.xx:i.yy)*6.);
float nx=up?f.x:f.y;
float l=sat(prof*.8+.2-nx*(.6+S(2))*(cos(T)*.4+.8)*.8);
float end=1.-.35*smoothstep(.2,.5,abs(along));
vec3 c=col*(.3+.85*l)*end*(1.+.09*twist);
c+=C*pow(sat(prof),8.)*.14*S(2)*(.5+.5*sin(T+q.x*.4+q.y*.2));
float w=up?abs(f.x):abs(f.y);
return mix(BG,c,smoothstep(.5,.42,w));}` }),
own({ id: "sadu-bands", family: "fabric", name: "Woven bands",
  about: "Hand-loom bands of steps and diamonds, rippling as hung.",
  use: "National Day, heritage crafts, Gulf hospitality.",
  avoid: "Brands with no wish for a regional craft voice.",
  col: "#8c1c13 #f1e7d3 #16110f #c97a2b",
  names: "Wool red,Ecru,Charcoal,Ochre",
  dials: "Weave scale:2:7:3.4|Ripple:0:1:0.5|Thread grain:0:1:0.6",
  mood: "bold editorial", body: `vec3 look(vec2 p){
float wv=sin(p.x*2.6+p.y*.8+T)*S(1);
vec2 q=p+vec2(0,wv*.06);
vec2 g=q*S(0);vec2 px=floor(g*9.)/9.;
float band=mod(floor(px.y+.5),5.),y=px.y+.5-floor(px.y+.5);
float x=fract(px.x*.9)-.5;
vec3 c=BG;
if(band==0.){c=step(abs(x)*1.3,.5-abs(y-.5))>.5?B:A;
c=abs(x)+abs(y-.5)<.18?C:c;}
else if(band==1.){c=abs(y-.5)<.34?BG:A;
if(abs(y-.5)<.11)c=step(.5,fract(px.x*3.))>.5?A:C;}
else if(band==2.){float t=abs(fract(px.x*1.8)-.5)*2.;
c=step(t,y)>.5?B:BG;if(abs(y-t)<.12)c=B;}
else if(band==3.){c=abs(y-.5)<.2?B:BG;
if(abs(y-.5)<.2&&mod(floor(px.x*9.),2.)<1.)c=B;}
else{c=mod(floor(px.x*4.5)+floor(y*4.),2.)<1.?C:A;}
vec2 th=fract(g*27.)-.5;
float yarn=1.-S(2)*(th.y*th.y*1.1+th.x*th.x*.4)
+S(2)*(vn(g*vec2(9.,60.))-.5)*.35;
float shade=1.+cos(p.x*2.6+p.y*.8+T)*S(1)*.28;
return c*yarn*shade*(1.-.18*dot(p*.5,p*.5));}` }),
own({ id: "stockinette", family: "fabric", name: "Knit stitch",
  about: "Rows of plump knitted loops with a slow breathing swell.",
  use: "Baby goods, homeware, crafts and winter collections.",
  avoid: "Industrial or technical work.",
  col: "#4a2f3a #e9c8c0 #f7efe6", names: "Shade,Yarn,Fluff light",
  dials: "Stitch count:4:18:8|Plumpness:0.5:1.3:1|Swell:0:1:0.5",
  mood: "calm playful", body: `float st(vec2 f){
float a=seg(f,vec2(.04,-.05),vec2(.32,.72));
float b=seg(f,vec2(.96,-.05),vec2(.68,.72));
return min(a,b);}
vec3 look(vec2 p){
float sw=sin(length(p)*3.-T)*S(2);
vec2 g=p*S(0)*.62*(1.+sw*.025);g.y*=1.15;
vec2 f=fract(g);vec2 i=floor(g);
float d=1e3,dy=0.;
for(int k=-1;k<=1;k++){vec2 ff=f-vec2(0,float(k));float x=st(ff);
if(x<d){d=x;dy=ff.y;}}
float r=.23*S(1);float t=sat(1.-d*d/(r*r));
float z=sqrt(t);
float side=f.x<.5?1.:-1.;
float fib=vn(vec2((f.x*side*2.-dy)*26.,(i.x+i.y)*3.))-.5;
float fuzz=(hs(floor(p*180.))-.5)*.1;
float l=z*(.72+.3*dy)+fib*.22+fuzz+sw*.08;
vec3 c=mix(BG,A,sat(l));
c=mix(c,B,sat((l-.72)*2.2));
return mix(BG*.8,c,soft(d-r*1.08,.04));}` }),
own({ id: "velvet-wave", family: "fabric", name: "Velvet nap",
  about: "Deep velvet where a passing hand of light brushes the pile.",
  use: "Jewellery trays, perfume, lounges and fine gifting.",
  avoid: "Cheerful mass retail.",
  col: "#04110d #0f5c46 #7fe0b6", names: "Depth,Pile,Nap light",
  dials: "Fold scale:0.6:2.5:1.7|Brush:0:1:0.7|Pile grain:0:1:0.5",
  mood: "quiet calm", body: `float fh(vec2 p){vec2 q=rot(.55)*p*S(0);
q.x+=.45*sin(q.y*1.7+cos(T))+.8*vn(q*.9+lp(.2));
return pow(.5+.5*sin(q.x*3.4),.7)*(.7+.3*vn(q*vec2(1.,.4)+4.));}
vec3 look(vec2 p){
float h=fh(p);
float hx=fh(p+vec2(.02,0))-h,hy=fh(p+vec2(0,.02))-h;
vec3 n=normalize(vec3(-hx*22.,-hy*22.,1.));
float graze=pow(sat(1.-n.z),1.4);
vec2 hand=vec2(cos(T)*1.1,sin(T*2.)*.45);
float br=exp(-dot(p-hand,p-hand)*2.2)*S(1);
float pile=(hs(floor(p*220.))-.5)*S(2)*.22;
float dif=max(dot(n,normalize(vec3(-.6,.3,.6))),0.);
vec3 c=mix(BG,A,sat(dif*(.35+h)+br*.35));
c+=B*graze*(.4+br*.9)+A*br*.25+A*pile*(.4+h);
return c;}` }),
own({ id: "sheer-layers", family: "fabric", name: "Sheer veils",
  about: "Three sheer curtains drifting across a bright window.",
  use: "Spas, linen, bedrooms, bridal and soft launches.",
  avoid: "Dark themes and heavy trades.",
  col: "#bfae9c #fffaf0 #d9b8a6 #8d7a6c",
  names: "Room,Window,Veil,Frame",
  dials: "Breeze:0:1:0.6|Fold count:2:9:5|Veil weight:0.2:0.9:0.5",
  mood: "calm quiet", body: `vec3 look(vec2 p){
float win=box(p-vec2(0,.1),vec2(1.05,.82),0.);
vec3 c=mix(BG,A,soft(win,.08));
float bar=min(abs(p.x),abs(abs(p.x)-.52))-.014;
bar=min(bar,abs(p.y-.3)-.012);
c=mix(c,C,soft(bar,.012)*ink(win)*.7);
for(int k=0;k<3;k++){float f=float(k);
float br=sin(T+f*2.+p.y*1.8)*S(0)*.22*(1.1-p.y);
float x=p.x+br+f*.31;
float ph=x*S(1)*(1.+f*.23)+1.4*vn(vec2(x*2.,p.y*.7+f*5.));
float fold=pow(abs(sin(ph*1.7)),3.);
float edge=(f-1.)*.55+br*1.6;
float cover=smoothstep(-.5,.5,(p.x-edge)*(mod(f,2.)*2.-1.)+.45);
float op=S(2)*(.25+.55*fold)*cover;
vec3 veil=mix(A,B,.35+.55*fold+.1*f);
veil+=(vn(p*vec2(300.,8.))-.5)*.05;
c=mix(c,veil,sat(op));}
return c*(1.-.14*dot(p*.55,p*.55));}` }),
own({ id: "quilt-diamond", family: "fabric", name: "Quilted diamonds",
  about: "Padded leather-soft diamonds, stitched, under a moving lamp.",
  use: "Car interiors, upholstery, bedding and leather goods.",
  avoid: "Airy, minimal or food brands.",
  col: "#0b0807 #6b3b22 #e8b98a #f3e3c8",
  names: "Crease,Hide,Lamp light,Thread",
  dials: "Diamond size:0.2:0.8:0.42|Padding:0.3:1.5:1|Gloss:0:1:0.5",
  mood: "bold precise", body: `vec3 look(vec2 p){
vec2 q=vec2(p.x+p.y*1.35,p.x-p.y*1.35)/S(0)*.7;
vec2 f=fract(q)-.5;vec2 a=abs(f)*2.;
vec2 sl=-vec2(pow(a.x,5.),pow(a.y,5.))*sign(f)*3.*S(1);
sl-=f*1.3*S(1);
vec2 gr=vec2(sl.x+sl.y,(sl.x-sl.y)*1.35)*.55;
float peb=vn(p*90.)-.5;
vec3 n=normalize(vec3(-gr+vec2(peb*.3,vn(p*90.+7.)*.3-.15),1.));
vec3 l=normalize(vec3(cos(T)*.7,.35+sin(T)*.35,.6));
float d=max(dot(n,l),0.);
float sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.)*S(2);
float pinch=(1.-pow(a.x,8.))*(1.-pow(a.y,8.));
vec3 c=mix(BG,A,(.18+d*.95)*(.3+.7*pinch))+B*sp*.6;
float e=min(.5-abs(f.x),.5-abs(f.y));
float along=(.5-abs(f.x)<.5-abs(f.y))?f.y:f.x;
float st=soft(abs(e-.055)-.009,.006)*step(.35,fract(along*13.));
c=mix(c,C*(.5+.6*d),st);
float btn=length(vec2(a.x-1.,a.y-1.))-.12;
return mix(c,B*(.3+.6*sat(-(a.x-1.)*sign(f.x)*4.)),soft(btn,.03));}` }),
own({ id: "brocade-relief", family: "fabric", name: "Damask relief",
  about: "A tone-on-tone woven pattern that shows as light turns.",
  use: "Fine dining, abaya and kandura houses, wedding halls.",
  avoid: "Under long reading; the pattern competes.",
  col: "#161b2e #2c3a63 #c9a96a", names: "Ground,Cloth,Gilt thread",
  dials: "Motif size:0.3:1.2:0.6|Gilt:0:1:0.6|Light turn:0:1:0.8",
  mood: "editorial quiet", body: `float motif(vec2 p){
vec2 f=abs(fract(p)-.5);float r=length(f),a=atan(f.y,f.x);
float fl=r-.2-.09*cos(a*8.);
float eye=r-.075;
vec2 c=abs(fract(p+.5)-.5);
float dia=c.x+c.y-.17;
float ring=abs(length(c)-.27)-.022;
return min(min(max(fl,-eye),dia),ring);}
vec3 look(vec2 p){
float drape=sin(p.x*1.8+p.y*.5+cos(T))*.05;
vec2 q=(p+vec2(drape,0))/S(0);
float d=motif(q);float m=soft(d,.012);
float twill=sin((q.x+q.y)*190.),sat1=sin(q.x*260.);
float ang=T*1.+p.x*1.3+p.y*.9;
float shineA=.5+.5*cos(ang*1.)*S(2);
vec3 ground=mix(BG,A,.35+.18*twill*.5+(1.-shineA)*.5);
vec3 fig=mix(A*.9,B,S(1)*shineA*shineA);
fig*=1.+sat1*.09;
vec3 c=mix(ground,fig,m);
float lip=soft(abs(d)-.008,.01);
c+=B*lip*S(1)*.25*shineA;
c*=1.+cos(p.x*1.8+p.y*.5+cos(T))*.16;
return c;}` }),
own({ id: "flag-silk", family: "fabric", name: "Silk in wind",
  about: "A length of silk streaming in the wind across the frame.",
  use: "Celebrations, travel, fashion drops and campaigns.",
  avoid: "Still, serious pages.",
  col: "#f2ede4 #c8102e #1b7a4b #ffffff",
  names: "Sky,Silk,Second silk,Sheen",
  dials: "Wind:0.3:1.5:1|Ribbon width:0.2:0.8:0.42|Sheen:0:1:0.6",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec3 c=BG*(.94+.08*p.y);
for(int k=1;k>=0;k--){float f=float(k);
float x=p.x*1.4+f*2.;
float w=S(0);
float y=(sin(x*1.6-T+f)*.22+sin(x*3.1-T*2.)*.09)*w
+(f*.55-.25);
float tw=sin(x*1.2-T+f*3.);
float hw=S(1)*(.35+.65*abs(tw))*(.75+.25*sin(x*.7+f));
float d=abs(p.y-y)-hw;
c*=1.-soft(abs(p.y-y+.14)-hw,.12)*.16;
float v=(p.y-y)/max(hw,.001);
float slope=cos(x*1.6-T+f)*.8+cos(x*3.1-T*2.)*.5;
float l=.72+slope*.3+v*tw*.25;
vec3 col=(k==0?A:B)*(.72+.28*smoothstep(-.25,.25,tw));
vec3 s=col*l;
s+=C*pow(sat(1.-abs(slope*.6-v*.5+.1)),10.)*S(2)*.7;
s*=.94+.06*sin(v*hw*420.);
c=mix(c,s,ink(d));}
return c;}` }),
own({ id: "stitch-run", family: "fabric", name: "Running stitch",
  about: "Embroidery thread sewing concentric paths into linen.",
  use: "Alterations, monograms, handmade gifts and schools.",
  avoid: "Luxury minimal pages; it is homely.",
  col: "#23303f #e8dfcf #e4703a #6fb3a6",
  names: "Thread shadow,Linen,First thread,Second thread",
  dials: "Row spacing:0.08:0.3:0.15|Stitch length:8:36:18|Curve:0:1:0.6",
  mood: "playful editorial", body: `vec3 look(vec2 p){
float weave=vn(p*vec2(160.,22.))+vn(p*vec2(22.,160.))-1.;
vec3 c=A*(1.+weave*.14)*(1.03-.1*dot(p*.5,p*.5));
vec2 o=p-vec2(-1.,-.9);
float a=atan(o.y,o.x);
float r=length(o)+sin(a*5.+1.)*.09*S(2)+sin(a*9.)*.03*S(2);
float idx=floor(r/S(0));
float off=(fract(r/S(0))-.5)*S(0);
float len=a*(idx+1.)*S(0)*S(1);
float prog=fract(LP-idx*.083);
float sewn=smoothstep(0.,.02,prog*1.9-a-.05);
float s=fract(len)-.5;
vec2 cap=vec2(max(abs(s)-.32,0.)/S(1),off);
float d=length(cap)-.014;
float dsh=length(cap+vec2(0.,.008))-.015;
float old=.55;
float m=max(sewn,old);
c*=1.-soft(dsh,.012)*.35*m;
vec3 th=mod(idx,3.)<2.?B:C;
th*=.75+.5*sat(.5+off*30.)+.12*sin(len*40.+off*300.);
c=mix(c,mix(mix(BG,A,.75),th,sewn*.7+.3),ink(d)*m);
return c;}` }),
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
