// Glass, part two: vessels, lenses and coloured panes.
import { own, type OwnLook } from "./kit";

export const GLASS_2: OwnLook[] = [
own({ id: "flacon-turn", family: "glass", name: "Scent flacon",
  about: "A faceted perfume bottle turning under a soft light.",
  use: "Perfume, oud oils, cosmetics and product launches.",
  avoid: "Where the client's own bottle picture will be shown.",
  col: "#efe4da #c9803a #ffffff #5b3217",
  names: "Backdrop,Scent,Glint,Deep scent",
  dials: "Facet count:3:12:6|Turn:0:1:0.7|Fill level:0.2:0.9:0.62",
  mood: "editorial quiet", body: `vec3 look(vec2 p){
vec3 c=BG*(1.04-.14*length(p-vec2(-.5,.6))*.7);
c*=1.-exp(-pow((p.y+.66)*16.,2.))*exp(-pow((p.x-.14)*2.1,4.))*.3;
vec2 q=p-vec2(0,-.2);
float body=box(q,vec2(.45,.45),.16);
float neck=box(p-vec2(0,.33),vec2(.12,.09),.02);
float cap=box(p-vec2(0,.54),vec2(.19,.14),.04);
float u=clamp(q.x/.45,-.999,.999);
float n=floor(S(0));
float ang=asin(u)+sin(T)*S(1)*.8;
float fi=ang/3.14159*n;float face=floor(fi);float e=abs(fract(fi)-.5);
float nx=sin((face+.5)/n*3.14159);
float lit=sat(.6-nx*.55+.12*sin(face*2.3));
vec2 rq=q-vec2(nx*.09,0);
float lev=-.45+.9*S(2)+sin(q.x*7.+T*2.)*.008;
vec3 glass=c*(.9+.14*lit);
float inner=box(rq,vec2(.37,.36),.12);
vec3 liq=mix(C,A,sat(lit*1.1+(q.y+.3)*.3));
liq+=A*exp(-pow((q.y+.3)*8.,2.))*.25;
glass=mix(glass,liq,ink(inner)*ink(rq.y-lev));
glass+=B*soft(abs(rq.y-lev)-.006,.006)*ink(inner)*.5;
glass+=B*soft(.5-e-.03,.03)*.28;
glass+=B*pow(sat(1.-abs(u+.62)*7.),2.)*.75;
glass+=B*soft(abs(body+.022)-.008,.008)*.55;
glass-=vec3(.14)*soft(abs(body+.004)-.008,.01);
c=mix(c,glass,ink(body));
c=mix(c,c*.92+B*(.08+.2*lit)+B*soft(abs(neck+.015)-.006,.01),ink(neck));
float cu=clamp(p.x/.19,-1.,1.);
vec3 cm=C*(.5+1.2*pow(sat(1.-abs(cu+.3+.2*sin(T)*S(1))),3.));
cm+=B*pow(sat(1.-abs(cu-.55)*6.),2.)*.5;
return mix(c,cm,ink(cap));}` }),
own({ id: "leaded-light", family: "glass", name: "Coloured window",
  about: "A leaded window of coloured glass with light passing over.",
  use: "Schools, chapels of learning, heritage halls and crafts.",
  avoid: "Brands with a tight palette of their own.",
  col: "#14110f #2e7d8c #c9842b #8c2f39",
  names: "Lead,Sea glass,Amber glass,Garnet glass",
  dials: "Pane size:1.5:6:3|Light pass:0:1:0.7|Glass ripple:0:1:0.5",
  mood: "bold editorial", body: `vec3 look(vec2 p){
vec2 q=p*S(0);
vec2 i=floor(q),f=fract(q);float a=8.,b=8.,id=0.;vec2 ma;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);
vec2 o=h2(i+g)*.8+.1;vec2 r=g+o-f;float d=dot(r,r);
if(d<a){a=d;id=hs(i+g+2.);ma=r;}}
for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y);
vec2 o=h2(i+g)*.8+.1;vec2 r=g+o-f;vec2 df=r-ma;
if(dot(df,df)>.0001)b=min(b,dot(.5*(ma+r),normalize(df)));}
vec3 col=id<.4?A:(id<.72?B:(id<.88?C:mix(B,vec3(1),.6)));
float rip=fbm(q*3.+id*20.+vec2(fbm(q*5.)))-.5;
vec2 sun=vec2(cos(T)*1.3,.4+sin(T)*.4);
float l=.62+exp(-dot(p-sun,p-sun)*1.3)*S(1)*.75+rip*S(2)*.8;
vec3 c=col*l+pow(sat(rip*2.2),3.)*S(2)*.6;
float lead=b-.045;
float bev=soft(abs(b-.07)-.012,.012);
c*=1.-soft(b-.13,.08)*.3;
c=mix(c,BG+bev*.06,ink(lead/S(0)));
return c;}` }),
own({ id: "magnifier", family: "glass", name: "Reading glass",
  about: "A lens roving over a printed field of dots, enlarging it.",
  use: "Inspection, audits, search, research and editors.",
  avoid: "Brands about speed or scale.",
  col: "#e7e2d8 #1f2a44 #c2492f #9a8f7c",
  names: "Paper,Print,Found mark,Rim",
  dials: "Dot spacing:0.05:0.16:0.09|Lens size:0.25:0.75:0.46|Zoom:1.3:3:2",
  mood: "precise playful", body: `vec3 field(vec2 p,float aa){
vec2 g=p/S(0);vec2 i=floor(g),f=fract(g)-.5;
float h=hs(i);float r=.13+.14*h*h;
float m=1.-smoothstep(-aa,aa,length(f)-r);
vec3 col=hs(i+5.)>.955?B:A;
return mix(BG,col,m*(.35+.65*step(.3,h)));}
vec3 look(vec2 p){
vec2 o=vec2(sin(T)*.7,sin(T*2.)*.3);float R=S(1);
vec2 d=p-o;float r=length(d);
vec3 c=field(p,.06);
c*=1.-soft(length(p-o-vec2(.08,-.1))-R,.12)*.2*step(R,r);
vec2 h0=o+vec2(.72,-.69)*R,h1=o+vec2(.72,-.69)*(R+.55);
c=mix(c,A*.55+vec3(.18)*soft(seg(p,h0,h1)-.01,.02),ink(seg(p,h0,h1)-.055));
if(r<R){float u=r/R;
vec2 q=o+d/S(2)*(1.+pow(u,5.)*.7);
c=field(q,.035);
c.r=field(q+d*.006*u,.035).r;
c+=vec3(.14)*soft(length(d-vec2(-R*.35,R*.4))-R*.18,R*.2);
c*=1.-pow(u,8.)*.3;}
float rim=abs(r-R-.025)-.028;
float lit=sat(dot(d/max(r,.001),vec2(-.6,.8))*.5+.5);
return mix(c,C*(.45+.9*lit*lit),ink(rim));}` }),
own({ id: "condensation", family: "glass", name: "Wiped mirror",
  about: "A misted pane being wiped clear in a slow sweeping curve.",
  use: "Cleaning, glazing, bath fittings and reveal openings.",
  avoid: "Pages that need the whole ground to stay calm.",
  col: "#101c26 #e8a46a #5aa0b4 #cfd9dd",
  names: "Night,Warm light,Cool light,Mist",
  dials: "Mist:0.2:1:0.75|Wipe width:0.15:0.6:0.34|Drips:0:1:0.5",
  mood: "playful calm", body: `vec3 scene(vec2 q,float bl){
vec3 c=mix(BG*1.6,B*.28,sat(.5-q.y*.6));
for(int i=0;i<9;i++){float f=float(i);vec2 h=h2(vec2(f,31.));
vec2 o=vec2(h.x*3.2-1.6,h.y*1.4-.7);
float d=length(q-o)-.07-.12*hs(vec2(f,7.));
c+=(mod(f,2.)<1.?A:B)*soft(d,bl)*.55;}
float bx=floor(q.x*7.);float top=-.5+.55*hs(vec2(bx,1.));
float b=step(q.y,top)*step(.12,abs(fract(q.x*7.)-.5)*-1.+.55);
vec3 win=A*step(.7,hs(floor(q*vec2(28.,22.))))*.7;
return mix(c,BG*.7+win,b*(1.-smoothstep(.0,.2,bl)));}
vec3 look(vec2 p){
float prog=.5-.5*cos(T);
float wy=.3*sin(p.x*2.2)-.02;
float along=sat((p.x+1.35)/2.7);
float wiped=soft(abs(p.y-wy)-S(1),.03)
*smoothstep(along-.02,along+.02,prog*1.1-.02);
float clear1=wiped;
vec3 mist=mix(scene(p,.3),C,S(0)*.55);
mist+=(vn(p*120.)-.5)*.09*S(0);
vec2 g=p*34.;vec2 i=floor(g);
float drop=soft(length(fract(g)-.5-(h2(i)-.5)*.5)-.08-.2*hs(i+1.),.08);
mist+=drop*.09*(hs(i+4.)>.5?1.:-.5);
vec3 c=mix(mist,scene(p,.012)*1.2,clear1);
float rim=1.-smoothstep(.0,.05,abs(abs(p.y-wy)-S(1)));
c+=C*rim*wiped*(1.-wiped)*.9;
float x=p.x*9.;float id=floor(x);float h=hs(vec2(id,2.));
float run=sat((wy-S(1)-p.y)*2.)*step(.7,h);
float len=h*.55*S(2)*smoothstep(.4,1.,prog);
float inx=step(-1.35,p.x)*step(p.x,prog*2.9-1.45);
float drip=soft(abs(fract(x)-.5)-.07,.06)*step(0.,wy-S(1)-p.y)
*step(wy-S(1)-len,p.y)*step(.7,h)*inx;
c=mix(c,scene(p,.04)*1.2,drip*.8*S(2));
return c+run*0.;}` }),
own({ id: "bevel-tiles", family: "glass", name: "Mirror tiles",
  about: "Bevelled mirror tiles reflecting a room of soft colour.",
  use: "Salons, lounges, fitting rooms and interior studios.",
  avoid: "Under small text; every bevel is an edge.",
  col: "#1a1d22 #cfd6dd #b0705a #5d7f8f",
  names: "Shade,Silver,Warm room,Cool room",
  dials: "Tile size:0.25:0.8:0.45|Tilt:0:1:0.55|Bevel:0.04:0.2:0.1",
  mood: "editorial precise", body: `vec3 room(vec2 q){
vec3 c=mix(BG,A,smoothstep(-1.2,1.3,q.y+.2*sin(q.x*2.)));
c=mix(c,B,exp(-dot(q-vec2(-.8,-.1),q-vec2(-.8,-.1))*1.6));
c=mix(c,C,exp(-dot(q-vec2(.9,.3),q-vec2(.9,.3))*1.3));
return c+A*soft(abs(q.x-.15+q.y*.2)-.09,.06)*.55;}
vec3 look(vec2 p){
vec2 g=p/S(0);float row=floor(g.y);g.x+=.5*mod(row,2.);
vec2 i=floor(g),f=fract(g)-.5;
vec2 tilt=(h2(i)-.5)*S(1)*.9
+vec2(sin(T+i.x*.8+i.y*.5),cos(T+i.y*.9))*S(1)*.2;
vec2 q=p+tilt+f*.06;
float ex=.5-abs(f.x),ey=.5-abs(f.y);
float bev=S(2);
vec3 c=room(q);
if(min(ex,ey)<bev){vec2 n=ex<ey?vec2(sign(f.x),0):vec2(0,sign(f.y));
c=room(q+n*.45);
float lit=dot(n,vec2(-.6,.8));
c*=.82+.4*lit;c+=A*pow(sat(lit),2.)*.25;}
c=mix(c,A,soft(abs(min(ex,ey)-bev)-.004,.006)*.45);
return mix(BG,c,smoothstep(.004,.014,min(ex,ey)));}` }),
own({ id: "water-glass", family: "glass", name: "Drinking glass",
  about: "A tumbler of water bending the stripes behind it.",
  use: "Restaurants, water delivery, dietitians and tableware.",
  avoid: "Dry trades.",
  col: "#f3efe6 #2f7f8f #e2734b #ffffff",
  names: "Wall,Stripe,Accent stripe,Glint",
  dials: "Stripe count:4:16:8|Water level:0.2:0.9:0.6|Slide:0:1:0.6",
  mood: "playful editorial", body: `vec3 wall(vec2 q){
float x=(q.x+q.y*.45)*S(0)*.5+sin(T)*S(2);
float s=smoothstep(.02,-.02,abs(fract(x)-.5)-.2);
vec3 col=mod(floor(x),4.)<1.?B:A;
return mix(BG,col,s*.9);}
vec3 look(vec2 p){
vec3 c=wall(p);
float table=step(p.y,-.62);
c=mix(c,BG*.86,table);
float hw=.36+(p.y+.6)*.07;
float u=p.x/hw;
float top=.62,bot=-.66;
c*=1.-soft(length(vec2((p.x-.28)*.8,(p.y+.68)*4.5))-.45,.25)*.22*table;
float inside=step(abs(u),1.)*step(bot,p.y)*step(p.y,top);
float lev=bot+(top-bot)*S(1)+sin(T*2.)*.006*u;
if(inside>0.){float z=sqrt(sat(1.-u*u));
if(p.y<lev){vec2 q=vec2(-p.x*(.55+.9*z*z)+.06,p.y*.92);
c=wall(q)*vec3(.93,.97,.98);}
else c=wall(p+vec2(u*u*u*.07,0));
c*=1.-pow(abs(u),6.)*.34;
c+=C*pow(sat(1.-abs(u+.66)*8.),2.)*.7;
c+=C*pow(sat(1.-abs(u-.8)*12.),2.)*.4;}
vec2 e=vec2(p.x/(.36+(lev+.6)*.07),(p.y-lev)/.07);
float surf=abs(length(e)-1.);
c=mix(c,C,soft(surf-.03,.03)*.75);
c=mix(c,c*.93+.06,ink((length(e)-1.)*.07));
vec2 r=vec2(p.x/(.36+(top+.6)*.07),(p.y-top)/.08);
c=mix(c,C,soft(abs(length(r)-1.)-.035,.035)*.9);
c=mix(c,A*.5+.45,soft(abs(length(r)-.93)-.012,.02)*.5);
vec2 b=vec2(p.x/(.36+(bot+.6)*.07),(p.y-bot)/.07);
float base=abs(length(b)-1.);
return mix(c,A*.4+.5,soft(base-.04,.04)*step(p.y,bot+.01));}` }),
own({ id: "gem-scatter", family: "glass", name: "Loose stones",
  about: "Small cut stones on dark velvet, twinkling in turn.",
  use: "Jewellers, gem dealers, watchmakers and bridal sets.",
  avoid: "Everyday services.",
  col: "#0c0910 #dbeaf5 #3fa38a #c2455d",
  names: "Velvet,Diamond,Green stone,Red stone",
  dials: "Stone size:0.5:1.5:1|Stone spread:0.2:0.9:0.55|Sparkle:0:1:0.7",
  mood: "bold quiet", body: `vec3 look(vec2 p){
vec3 c=BG*(.8+.6*fbm(p*vec2(2.,3.)))+(hs(floor(p*180.))-.5)*.02;
c+=BG*exp(-dot(p,p)*.9)*1.6;
float sc=3.4/S(0);vec2 g=p*sc;vec2 i=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y);
if(hs(id+2.)>S(1))continue;
vec2 h=h2(id);vec2 q=rot(h.x*6.)*(g-id-.2-h*.6);
float r=.16+.14*h.y;
float a=atan(q.y,q.x),k=TAU/8.;
float d=length(q)*cos(mod(a,k)-k*.5);
c*=1.-soft(length(g-id-.2-h*.6-vec2(.1,-.12))-r,.14)*.55;
if(d>r+.02)continue;
float tab=d<r*.52?1.:0.;
float fc=floor(a/k+(tab>0.?0.:.5));
float v=hs(vec2(fc+tab*9.,id.x+id.y*7.));
float t=hs(id+7.);vec3 col=t<.55?A:(t<.78?B:C);
float tw=pow(sat(sin(T*2.+v*TAU+h.x*9.)),8.);
vec3 s=col*(.28+v*.75)+vec3(tw)*S(2)*.8;
s+=col*soft(abs(d-r*.52)-.008,.01)*.4;
c=mix(c,s,ink((d-r)/sc));
vec2 sq=g-id-.2-h*.6-vec2(-r*.4,r*.4);
float star=exp(-abs(sq.x)*40.)*exp(-abs(sq.y)*9.)
+exp(-abs(sq.y)*40.)*exp(-abs(sq.x)*9.);
c+=vec3(star*tw*S(2)*.8);}
return c;}` }),
own({ id: "prism-rain", family: "glass", name: "Hung crystals",
  about: "Strings of clear crystal drops swaying in window light.",
  use: "Chandelier makers, wedding halls and event styling.",
  avoid: "Outdoor or trade services.",
  col: "#1c1a22 #f1f4fa #9db7d6 #f4cf9a",
  names: "Room,Crystal,Cool light,Warm light",
  dials: "Strand count:4:18:9|Sway:0:1:0.5|Drop size:0.6:1.4:1",
  mood: "quiet calm", body: `vec3 look(vec2 p){
vec3 c=BG+C*exp(-dot(p-vec2(-.9,.5),p-vec2(-.9,.5))*.9)*.14
+B*exp(-dot(p-vec2(1.,-.2),p-vec2(1.,-.2))*.8)*.14;
float n=S(0)/3.;
for(int k=0;k<2;k++){float f=float(k);
float nn=n*(1.+f*.6);
float i0=floor(p.x*nn+f*.5);
for(int j=-1;j<=1;j++){float id=i0+float(j);
float h=hs(vec2(id,f+3.));
float len=.6+h*1.3;
float sw=sin(T+h*TAU)*S(1)*.07;
float y=1.05-p.y;if(y<0.)continue;
float x=(id+.5-f*.5)/nn+sw*sat(y/len)*y;
float dx=p.x-x;
float sp=.135*S(2)*(1.-f*.3);
c+=A*exp(-abs(dx)*500.)*step(y,len)*.14*(1.-f*.5);
float cell=floor(y/sp);if(cell*sp>len)continue;
float last=step(len,(cell+1.)*sp);
vec2 q=vec2(dx,(fract(y/sp)-.5)*sp);
float r=sp*(.26+.14*last);
float d=(abs(q.x)*1.5+abs(q.y)-r*(1.1+.4*last))*.6;
if(d>.02){c+=A*exp(-d*260.)*.04;continue;}
float face=step(0.,q.x)+2.*step(0.,q.y);
float tw=pow(sat(sin(T*2.+hs(vec2(id,cell))*TAU+face*1.6)),10.);
vec3 g=mix(B,C,hs(vec2(cell,id)));
g=mix(BG,g,.25+.22*face)+A*tw*.9+A*soft(abs(d+.006)-.003,.004)*.35;
c=mix(c,g,ink(d)*(1.-f*.4));
c+=A*tw*exp(-length(q)*55.)*.4;}}
return c;}` }),
];
