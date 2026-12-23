// Shader-a, motion graphics with a subject: systems, plans and type-free
// compositions.
import type { SpecA } from "./shader-a-spec";

export const MOTION_A: SpecA[] = [
{ id: "drum-bands", name: "Turning drums", family: "motion",
  mood: ["bold", "playful"],
  about: "Stacked drums with inlaid blocks turning against each other.",
  use: "Retail, packaging, printing and product makers.",
  avoid: "Not where a quiet, formal page is wanted.",
  colours: ["#efdcb6", "#c2583c", "#2f7176", "#121015"],
  names: ["Cream band", "Red band", "Teal band", "Studio"],
  sliders: [["Drum width", 0.4, 0.8, 0.6], ["Band count", 3, 9, 6],
    ["Block share", 0.2, 0.8, 0.5]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float R=S(0),n=floor(S(1)),H=1.5,bh=H/n;
c*=1.-.6*exp(-pow((p.y+H*.5+.06)*9.,2.)-p.x*p.x/(R*R));
float x=p.x/R;if(abs(x)>=1.)return c;
float y=p.y-.09*sqrt(1.-x*x);
float k=floor((y+H*.5)/bh);
if(k<0.||k>=n)return c;
float fy=fract((y+H*.5)/bh);
float dir=mod(k,2.)<.5?1.:-1.;
float a=asin(x)+dir*fract(T)*TAU*.5+k*.7;
float m=12.,u=a/TAU*m,id=mod(floor(u),m/2.);
float tone=mod(k,3.);
vec3 base=tone<1.?A:tone<2.?B:C;
float blk=step(h21(vec2(id,k)),S(2));
float w=step(abs(fract(u)-.5),.42)*step(abs(fy-.5),.3);
vec3 col=mix(base,tone<1.?C:A,blk*w);
float z=sqrt(1.-x*x);
float lt=.14+.86*pow(sat(dot(vec2(x,z),vec2(-.55,.83))),1.2);
col*=lt;col+=A*pow(sat(dot(vec2(x,z),vec2(-.34,.94))),40.)*.22;
col*=smoothstep(0.,.05,fy)*smoothstep(1.,.95,fy)*.6+.4;
return mix(c,col,fill((abs(x)-1.)*R));}`, pace: 0.5 },
{ id: "card-fan", name: "Card fan", family: "motion",
  mood: ["editorial", "playful"],
  about: "Cards fanning open and closed in depth, each catching light.",
  use: "Portfolios, memberships, loyalty, stationery and print.",
  avoid: "Never dress it up as a payment card.",
  colours: ["#f1e6cf", "#d4744a", "#3d6d72", "#14121a"],
  names: ["First card", "Middle cards", "Last card", "Table"],
  sliders: [["Card size", 0.3, 0.55, 0.43], ["Fan spread", 0.4, 1.8, 1.1],
    ["Shadow", 0, 1, 0.65]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float s=S(0),open_=.55+.45*sin(u_a);
vec2 piv=vec2(0.,-.75);
for(int i=0;i<7;i++){float f=float(i)/6.;
float a=(f-.5)*S(1)*open_+.06*sin(u_a+f*4.);
vec2 q=rot(-a)*(p-piv)-vec2(0.,.85);
vec2 half_=vec2(s*.62,s);
float d=bx(q,half_-.04)-.04;
float sh=bx(q+vec2(-.035,.02),half_-.04)-.04;
c*=1.-S(2)*.55*(1.-smoothstep(-.02,.07,sh));
vec3 col=mix(mix(A,B,sat(f*2.)),C,sat(f*2.-1.));
col*=.7+.3*sat(.6-q.x+q.y*.4)-.06*f;
col+=.12*exp(-pow((q.x+q.y*.5-.3*sin(u_a+f*2.))*7.,2.));
float deco=ln(bx(q,half_-.075)-.02,.002);
deco+=fill(length(q-vec2(0.,s*.45))-s*.17);
deco+=ln(length(q-vec2(0.,s*.45))-s*.25,.002);
for(float k=0.;k<3.;k++)
deco+=fill(bx(q-vec2(-s*.1*k*.5,-s*.45-k*.055),
vec2(s*.36-k*.04,.008))-.006);
col=mix(col,mix(u_b,A,step(.75,f)*0.),sat(deco)*.55);
c=mix(c,col,fill(d));}
return c;}`, pace: 0.6 },
{ id: "domino-run", name: "Domino run", family: "motion",
  mood: ["playful", "precise"],
  about: "A curve of dominoes toppling in turn and rising again.",
  use: "Process, change, logistics chains and cause and effect.",
  avoid: "Avoid where falling could read as failure.",
  colours: ["#f1e4cb", "#d9804a", "#56848a", "#15131a"],
  names: ["Tiles", "Marked tiles", "Floor tint", "Room"],
  sliders: [["Fall angle", 0.6, 1.4, 1.1], ["Curve", 0, 1, 0.55],
    ["Tile height", 0.3, 0.6, 0.46]],
  body: `float ph(float f){float t=fract(T-f*.045);
return smoothstep(0.,.14,t)*(1.-smoothstep(.55,.85,t));}
float map(vec3 q){float d=q.y;
for(int i=0;i<13;i++){float f=float(i);
float x=(f-6.)*.34,z=S(1)*.9*sin(f*.45-1.);
vec3 o=q-vec3(x+.04,0.,z);
if(length(o)>1.)continue;
o.xy=rot(ph(f)*S(0))*o.xy;
o.x+=.04;
d=min(d,sbox(o-vec3(0,S(2)*.5,0),vec3(.035,S(2)*.5,.16),.012));}
return d;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(1.6,1.6,3.3),rd=ray(p,ro,vec3(0,.12,0),2.3);
float t;bool hit;MARCH(ro,rd,t,hit,10.,100)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 l=normalize(vec3(-.5,.8,.4));
float sh=1.;float s=.03;
for(int i=0;i<24;i++){float h=map(q+l*s);
sh=min(sh,8.*h/s);s+=clamp(h,.02,.2);if(s>2.)break;}
sh=sat(sh);
vec3 base;
if(q.y<.02){base=C*.28;}
else{float id=floor((q.x+.17)/.34+6.);
base=mod(id,3.)<.5?B:A;}
vec3 c=base*(.22+.14*n.y+.8*sat(dot(n,l))*sh);
return mix(c,u_b,smoothstep(1.6,4.2,length(q.xz)));}`, pace: 0.8,
  still: 3.4 },
{ id: "swiss-forms", name: "Swiss forms", family: "motion",
  mood: ["editorial", "bold"],
  about: "Big arcs, discs and bars sliding on a strict square grid.",
  use: "Design, architecture, culture and agency openings.",
  avoid: "Not for soft, traditional or luxury brands.",
  colours: ["#ece2cc", "#cc5236", "#25565c", "#15161b"],
  names: ["Paper", "Signal", "Deep", "Ink"],
  sliders: [["Module", 0.25, 0.6, 0.4], ["Turning share", 0, 1, 0.55],
    ["Print grain", 0, 1, 0.45]],
  body: `vec3 scene(vec2 p){float s=S(0);vec2 g=p/s,id=floor(g),
f=fract(g)-.5;
float h=h21(id),h2=h21(id+9.);
float step_=fract(T*1.+h2);
float ea=smoothstep(0.,.22,step_)+smoothstep(.5,.72,step_);
float turn=h<S(1)?ea*1.5708:0.;
float base=floor(h2*4.)*1.5708;
vec2 q=rot(base+turn*1.)*f;
if(turn>3.)q=rot(base+3.14159)*f;
int k=int(floor(h21(id+4.)*5.));
vec3 bg=h21(id+2.)<.5?u_b:(h21(id+3.)<.5?C:u_b*1.6);
vec3 fg=h21(id+6.)<.4?B:A;
float d=1.;
if(k==0)d=length(q+.5)-1.;
else if(k==1)d=max(length(q-vec2(0,-.5))-.5,-q.y-.5);
else if(k==2)d=abs(length(q+.5)-.5)-.17;
else if(k==3)d=max(q.x+q.y,max(abs(q.x),abs(q.y))-.5);
else d=length(q)-.2-.08*sin(fract(T)*TAU+h*6.);
vec3 c=mix(bg,fg,fill(d*s));
c*=1.+S(2)*.14*(vn(gl_FragCoord.xy*.7)-.5);
return c*.96;}`, calm: 0.92, pace: 0.5, still: 1 },
{ id: "mobius-band", name: "Endless band", family: "motion",
  mood: ["quiet", "editorial"],
  about: "A half-twisted band with one side, stripes running round it.",
  use: "Recycling, circular economy, renewal and long-term care.",
  avoid: "Not the recycling mark: never present it as a certification.",
  colours: ["#efe0c0", "#3f8a80", "#d78355", "#0e1215"],
  names: ["Stripe", "Band", "Edge", "Studio"],
  sliders: [["Loop size", 0.6, 1, 0.82], ["Band width", 0.16, 0.42, 0.3],
    ["Stripes", 2, 16, 8]],
  body: `float map(vec3 q){q.yz*=rot(-.85);q.xy*=rot(.25*sin(u_a));
float a=atan(q.z,q.x);vec2 c=vec2(length(q.xz)-S(0),q.y);
c=rot(a*.5+u_a*.5)*c;
return sbox(vec3(c,0.),vec3(S(1),.028,1.),.02)*.6;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,0,3.6),rd=ray(p,ro,vec3(0),2.2);
float t;bool hit;MARCH(ro,rd,t,hit,8.,120)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 w=q;w.yz*=rot(-.85);w.xy*=rot(.25*sin(u_a));
float a=atan(w.z,w.x);vec2 cc=vec2(length(w.xz)-S(0),w.y);
cc=rot(a*.5+u_a*.5)*cc;
float k=fract((a/TAU+fract(T))*floor(S(2))*2.);
vec3 base=mix(B,A,smoothstep(.62,.66,k)*step(abs(cc.x),S(1)*.55));
base=mix(base,C,step(S(1)-.035,abs(cc.x)));
float ao=sat(map(q+n*.15)/.09+.25);
return lit(n,rd,base,ao)*(.5+.5*ao);}`, pace: 0.5 },
{ id: "node-web", name: "Living network", family: "motion",
  mood: ["precise", "calm"],
  about: "Points joined by fine links, pulses passing along them.",
  use: "Networks, integration, associations and referral services.",
  avoid: "Not a real system map: never label the points.",
  colours: ["#dfeee6", "#4e8f8a", "#efa35a", "#0b1014"],
  names: ["Points", "Links", "Pulses", "Depth"],
  sliders: [["Spacing", 0.24, 0.6, 0.38], ["Drift", 0, 0.4, 0.25],
    ["Pulse share", 0.1, 1, 0.45]],
  body: `vec2 nd(vec2 id){vec2 h=h22(id);
return id+.5+(h-.5)*.55+S(1)*vec2(sin(u_a+h.x*TAU),cos(u_a+h.y*TAU));}
vec3 scene(vec2 p){vec3 c=bgg(p);
for(int l=0;l<2;l++){float fl_=float(l);
float s=S(0)*(1.-fl_*.35),dim=1.-fl_*.65;
vec2 g=p/s+fl_*7.3,id=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 i=id+vec2(x,y),a=nd(i);
float deg=0.;
for(int k=0;k<4;k++){
vec2 o=k==0?vec2(1,0):k==1?vec2(0,1):k==2?vec2(1,1):vec2(-1,1);
float h=h21(i*3.+o);
if(h>(k<2?.75:.35))continue;
vec2 b=nd(i+o);float d=sg(g,a,b)*s;
c=mix(c,B*.8,fill(d-.0012)*.75*dim);
if(h21(i+o*5.)<S(2)){float t=fract(T*2.+h*7.);
vec2 m=mix(a,b,t);float dm=length(g-m)*s;
c+=C*dim*(fill(dm-.006)+.35*exp(-dm*60.));}}
float d=length(g-a)*s,big=step(.82,h21(i+11.));
float rad=.009+.016*big;
c=mix(c,A*(.55+.45*dim),fill(d-rad)*dim);
c+=A*.25*ln(d-rad-.014,.0012)*big*dim;}}
return c;}`, calm: 0.85, pace: 0.6 },
{ id: "circuit-run", name: "Circuit run", family: "motion",
  mood: ["precise", "bold"],
  about: "Copper tracks and pads on a dark board, signals running them.",
  use: "Electronics, repair, smart building and hardware makers.",
  avoid: "Not for software alone, where no hardware is involved.",
  colours: ["#c98a4e", "#1f4a42", "#ffe2a8", "#08130f"],
  names: ["Copper", "Solder mask", "Signal", "Board"],
  sliders: [["Track spacing", 0.05, 0.14, 0.085], ["Signal share", 0.1, 1, 0.4],
    ["Board sheen", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){float s=S(0);
vec3 c=u_b+B*.25*exp(-pow(dot(p,vec2(.7,.7))-.4*sin(u_a),2.)*1.5)*S(2);
c+=(vn(p*vec2(260.,30.))-.5)*.025;
float row=floor(p.y/s),x=p.x+h21(vec2(row,1.))*9.;
float L=s*7.,cell=floor(x/L),fx=x-cell*L;
float h=h21(vec2(cell,row)),h2=h21(vec2(row,cell)+4.);
float y=fract(p.y/s)*s-s*.5;
float x0=L*(.08+.2*h),x1=L*(.65+.27*h2);
float bendx=mix(x0,x1,.5);
float jog=(h>.5?1.:-1.)*s*.22;
float ty=jog*clamp((fx-bendx)/(abs(jog)*2.)+.5,0.,1.)-jog*.5;
float d=abs(y-ty)-s*.07;
if(fx<x0||fx>x1)d=1.;
float pad0=length(vec2(fx-x0,y+jog*.5))-s*.2;
float pad1=length(vec2(fx-x1,y-jog*.5))-s*.2;
float pad=min(pad0,pad1);
float cu=max(fill(d),fill(pad));
vec3 col=A*(.42+.25*sat(.5+y/s))+A*.25*exp(-pow(x*.3-sin(u_a),2.));
c=mix(c,col,cu);
c=mix(c,u_b*.5,fill(pad+s*.11));
if(h21(vec2(row,cell)+8.)<S(1)){
float run=mix(x0,x1,fract(T*2.+h*5.));
float behind=run-fx;
float tail=smoothstep(s*3.,0.,behind)*step(0.,behind);
c=mix(c,C,fill(d+s*.015)*tail);
c+=C*.3*exp(-length(vec2(behind,y-ty))/s*2.5);}
if(h2<.16){float chip=bx(vec2(fx-bendx,y),vec2(s*.9,s*.36))-s*.05;
vec3 pk=u_b*2.2+B*.3*sat(y/s+.5);
c=mix(c,pk,fill(chip));c=mix(c,A*.6,ln(chip,s*.015));}
return c;}`, calm: 0.85 },
{ id: "route-plan", name: "Route plan", family: "motion",
  mood: ["precise", "editorial"],
  about: "A tilted street grid with journeys drawing themselves across.",
  use: "Delivery, transport, field services and facilities.",
  avoid: "An invented grid: never present it as a real district.",
  colours: ["#e8dcc2", "#3c5a63", "#f0934f", "#10181d"],
  names: ["Markers", "Blocks", "Routes", "Streets"],
  sliders: [["Block size", 0.14, 0.36, 0.22], ["View tilt", 0, 0.8, 0.55],
    ["Route width", 0.006, 0.022, 0.012]],
  body: `float path(vec2 q,int i){float f=float(i);
vec2 a=vec2(-7.+f,-3.+f*2.),m=vec2(1.+f*2.,-3.+f*2.);
vec2 n=vec2(1.+f*2.,1.+f),b=vec2(6.,1.+f);
float l1=length(m-a),l2=length(n-m),l3=length(b-n),L=l1+l2+l3;
float head=fract(T+f*.33)*(L+9.);
vec2 pts[4]=vec2[4](a,m,n,b);float acc=0.,best=1e3,al=0.;
for(int k=0;k<3;k++){vec2 s=pts[k],e=pts[k+1]-s;
float len=length(e);
float h=sat(dot(q-s,e)/max(dot(e,e),1e-4));
float d=length(q-s-e*h);
if(d<best){best=d;al=acc+h*len;}acc+=len;}
float tail=step(al,head)*smoothstep(head-22.,head-9.,al);
return best+(1.-tail)*9.;}
vec3 scene(vec2 p){float t=S(1);
float depth=1./(1.+(p.y)*t*.55);
vec2 w=vec2(p.x*depth,(p.y)*depth*(1.+t*.5));
w=rot(.35)*w;float s=S(0);vec2 q=w/s;
vec2 f=fract(q)-.5;
vec3 c=u_b;
float blk=bx(f,vec2(.36))-.06;
vec2 id=floor(q);float h=h21(id);
c=mix(c,B*(.3+.5*h),fill(blk*s/depth));
c+=B*.25*ln((blk+.0)*s/depth,.0015)*step(.5,h);
for(int i=0;i<3;i++){float d=path(q,i)*s/depth;
c=mix(c,C,fill(d-S(2)));c+=C*.18*exp(-max(d,0.)*40.);
float f2=float(i);
vec2 end=vec2(6.,1.+f2);
float e=length(q-end)*s/depth;
float pu=fract(T*2.+f2*.3);
c=mix(c,A,fill(e-.022));
c+=A*ln(e-.022-pu*.07,.0018)*(1.-pu);}
return mix(c,u_b,sat(p.y*t*.8));}`, calm: 0.82 },
{ id: "drawn-plan", name: "Drawing plan", family: "motion",
  mood: ["precise", "quiet"],
  about: "A floor plan on drafting paper, drawn wall by wall in light.",
  use: "Architects, fit-out, interior and contracting firms.",
  avoid: "An invented plan: never show it as a client project.",
  colours: ["#eef3f4", "#8fb4c4", "#f2b36b", "#10283a"],
  names: ["Walls", "Fine lines", "Pen", "Drafting blue"],
  sliders: [["Plan size", 0.65, 1.1, 0.9], ["Wall weight", 0.006, 0.026, 0.014],
    ["Paper grid", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){vec2 w=p;p=stage(p)/S(0);
vec3 c=u_b*(1.+.25*exp(-dot(p,p)))+(vn(w*190.)-.5)*.03;
vec2 g=abs(fract(w/.08-.5)-.5)*.08,G=abs(fract(w/.4-.5)-.5)*.4;
c+=B*S(2)*(.16*ln(min(g.x,g.y),.0008)+.3*ln(min(G.x,G.y),.0016));
vec4 W[11]=vec4[11](vec4(-.8,-.55,.8,-.55),vec4(.8,-.55,.8,.55),
vec4(.8,.55,-.8,.55),vec4(-.8,.55,-.8,-.55),
vec4(-.2,-.55,-.2,-.05),vec4(-.2,.17,-.2,.55),
vec4(-.8,.02,-.45,.02),vec4(.25,.55,.25,.12),
vec4(.25,.12,.55,.12),vec4(-.2,-.05,.12,-.05),
vec4(.34,-.05,.8,-.05));
float prog=fract(T+.62)*16.;
float fade=1.-smoothstep(14.8,15.9,prog);
float draw=prog;
for(int i=0;i<11;i++){vec2 a=W[i].xy,b=W[i].zw;
float k=sat(draw-float(i));
c=mix(c,B,ln(sg(p,a,b),.0008)*.35);
if(k<=0.)continue;vec2 e=mix(a,b,k);
float d=sg(p,a,e);
c=mix(c,A,fill((d-S(1))*S(0))*fade);
if(k<1.){float dp=length(p-e);c+=C*(fill(dp-.02)+exp(-dp*16.)*.5);}}
vec2 dr[3]=vec2[3](vec2(-.2,-.05),vec2(.12,-.05),vec2(-.45,.02));
for(int i=0;i<3;i++){vec2 q=p-dr[i];float r=length(q);
float k=sat(prog-11.-float(i)*.6);
float an=atan(q.y,q.x);
c=mix(c,B,ln(r-.21,.0016)*step(0.,an)*step(an,1.5708*k)*fade);}
float dim=sat(prog-12.5)*fade;
float d=sg(p,vec2(-.8,-.68),vec2(-.8+1.6*dim,-.68));
if(dim>0.){c=mix(c,C,ln(d,.0018));
for(float x=-.8;x<=.81;x+=.6)if(x<-.8+1.6*dim+.01)
c=mix(c,C,ln(sg(p,vec2(x,-.71),vec2(x,-.65)),.0018));}
return c;}`, calm: 0.85, pace: 0.6, still: 2.4 },
{ id: "ring-bars", name: "Radial pulse", family: "motion",
  mood: ["bold", "playful"],
  about: "A ring of bars rising and falling round a calm centre.",
  use: "Audio, podcasts, events, radio and music schools.",
  avoid: "It reacts to no sound: never suggest it is live audio.",
  colours: ["#f3d089", "#cf5f52", "#6fa6a2", "#121017"],
  names: ["Low bars", "High bars", "Inner ring", "Night"],
  sliders: [["Ring size", 0.25, 0.55, 0.38], ["Bar count", 40, 120, 76],
    ["Reach", 0.15, 0.5, 0.32]],
  body: `vec3 scene(vec2 p){p=stage(p);float r=length(p);
float a=atan(p.y,p.x),n=floor(S(1)),w=TAU/n;
vec3 c=bgg(p);
float k=floor(a/w),am=(k+.5)*w;
float v=.5+.28*sin(am*3.+u_a*2.)+.22*sin(am*7.-u_a*3.);
v*=.55+.45*vn(vec2(cos(am),sin(am))*3.+lp(1.));
float len=S(2)*v+.015,R=S(0);
vec2 q=rot(am)*p;
float d=sg(q,vec2(R,0),vec2(R+len,0))-R*w*.26;
vec3 col=mix(A,B,sat((r-R)/S(2)));
c+=col*.16*exp(-max(d,0.)*30.);
c=mix(c,col,fill(d));
float din=sg(q,vec2(R-.035,0),vec2(R-.035-len*.25,0))-R*w*.14;
c=mix(c,C*.7,fill(din));
float pulse=fract(T*2.);
c+=C*.35*ln(r-R*.55*(.6+.4*pulse),.002)*(1.-pulse);
c=mix(c,u_b*1.6+C*.12,fill(r-R*.45));
c+=C*.5*ln(r-R*.45,.002);
return c;}`, pace: 0.6 }
];
