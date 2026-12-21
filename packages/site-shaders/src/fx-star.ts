// Star portal: a slab of lit glass, rounded diamond outside, a four-point
// star cut through it. The slab has real thickness: its two edges are
// bevelled, the light inside is bent by the bevel and splits into colour
// as it goes, and the picture it carries is silk, long ribbons of heated
// metal light over deep ink. The star is a window onto a hot core with
// anamorphic rays through its four points; motes drift in the dark and a
// hairline dial turns round it all, over a polished floor that holds the
// reflection. u_c[0] is the ink ground, u_c[1]
// the deep glass, u_c[2] the warm light, u_c[3] the cool rim, u_c[4] the
// white core. The pointer leans the light.
export const STAR = `float sdStar(vec2 p){
float a=length(p/vec2(.54,.24))-1.;
float b=length(p/vec2(.24,.54))-1.;
float k=.22;
float hh=clamp(.5+.5*(b-a)/k,0.,1.);
return (mix(b,a,hh)-k*hh*(1.-hh))*.22;}
float sdFrame(vec2 p){
vec2 q=mat2(.7071,-.7071,.7071,.7071)*p;
vec2 d=abs(q)-vec2(.58)+.22;
return length(max(d,0.))+min(max(d.x,d.y),0.)-.22;}
float slab(vec2 p){return max(sdFrame(p),-sdStar(p));}
float fb3(vec2 p){float a=.5,s=0.;
for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}
return s;}
float silk(vec2 q,float T){
vec2 w=vec2(fb3(q*1.2+vec2(T*.1,0.)),fb3(q*1.2+vec2(5.2,T*.09)));
return fb3(q*.9+w*2.4+vec2(0.,-T*.07));}
vec3 glass(vec2 q,float T,float spread,float glint,float lit){
float f0=silk(q,T);
float f1=silk(q*(1.+spread),T);
float f2=silk(q*(1.+spread*2.),T);
vec3 f=vec3(f0,f1,f2);
vec3 band=pow(vec3(.5)+.5*cos(f*vec3(15.)+q.y*.5),vec3(7.));
vec3 haze=smoothstep(vec3(.3),vec3(.75),f);
vec3 deep=mix(u_c[0],u_c[1],.85);
vec3 fine=pow(vec3(.5)+.5*cos(f*vec3(52.)+q.x*2.),vec3(26.));
vec3 c=deep*(.45+2.3*haze);
c+=mix(u_c[3],u_c[4],.5)*fine*haze*.5;
c+=u_c[2]*lit*haze*.55;
c+=u_c[3]*haze*haze*.55;
c+=u_c[2]*band*(.9+haze*1.4);
c+=u_c[4]*pow(band,vec3(2.))*haze*.7;
c+=u_c[2]*glint*.5;
return c;}
vec2 gradOf(vec2 p){vec2 e=vec2(.004,0.);
return vec2(slab(p+e.xy)-slab(p-e.xy),slab(p+e.yx)-slab(p-e.yx))/.008;}
vec3 scene(vec2 p,vec2 lean,float T){
float fr=sdFrame(p),hole=sdStar(p);
float d=max(fr,-hole);
vec2 g=gradOf(p);
float edge=smoothstep(.0,.055,-d);
float bev=1.-edge;
vec2 q=mat2(.7071,-.7071,.7071,.7071)*(p+g*bev*bev*.08+lean*.15)*vec2(1.4,4.);
float rim=pow(bev,3.);
float glint=smoothstep(.85,1.,dot(normalize(g+.0001),
normalize(vec2(-.55+lean.x+.3*sin(T*.3),.8+lean.y))))*pow(bev,1.6);
vec2 cp=lean*.5+vec2(.05*sin(T*.4),.04*cos(T*.33));
float wf=fract(T*.37);
vec3 gc=glass(q,T,.012+.03*bev,glint,exp(-length(p-cp)*1.6));
float sw=dot(p,normalize(vec2(1.,.55)))-(fract(T*.24)*3.4-1.7);
gc+=mix(u_c[3],u_c[4],.5)*(1.-smoothstep(.0,.09,abs(sw)))*.4*edge;
gc+=mix(u_c[2],u_c[4],.3)*exp(-pow((length(p-cp)-wf*1.5)*13.,2.))*(1.-wf)*.28;
gc*=.7+.45*edge;
gc+=u_c[3]*rim*.5+u_c[4]*pow(bev,9.)*.45;
vec2 rp=p-cp;
float hr=length(rp);
float pulse=.82+.18*sin(T*2.2);
vec3 core=u_c[2]*exp(-hr*2.4)*.55+u_c[4]*exp(-hr*7.)*.9*pulse
+u_c[4]*exp(-hr*24.)*1.3;
float ln=2.4-.5*pulse;
core+=mix(u_c[2],u_c[4],.5)*(exp(-abs(rp.y)*34.-abs(rp.x)*ln)
+exp(-abs(rp.x)*34.-abs(rp.y)*ln))*.5;
float wv=exp(-pow((hr-wf*1.5)*8.,2.))*(1.-wf);
core+=mix(u_c[2],u_c[4],.4)*wv*.6;
vec3 hv=u_c[0]*.5+core;
vec2 dp=p-cp*.25;
float fl=fract(T*.32);
for(int i=0;i<6;i++){float k=pow(.62,float(i)-fl+1.);
float sd=abs(sdStar(dp/k))*k;
float fade=smoothstep(.0,.5,k)*(1.-smoothstep(.7,1.6,k))*(.35+.65*k);
vec3 lc=mix(u_c[2],u_c[3],clamp(float(i)*.2+.15,0.,1.));
hv+=lc*(1.-smoothstep(.0,.012*k+.004,sd))*fade*.9
+lc*exp(-sd*28./k)*fade*.07;}
hv*=.3+.7*smoothstep(.0,.14,-hole);
vec3 col=u_c[0]*(.75-.4*length(p));
col+=mix(u_c[2],u_c[3],.3)*exp(-max(d,0.)*5.5)*.2*step(0.,fr);
col=mix(col,hv,(1.-smoothstep(-.003,.003,hole))*step(fr,0.));
col=mix(col,gc,(1.-smoothstep(-.003,.003,d)));
col+=u_c[2]*exp(-abs(d)*44.)*.16+u_c[4]*(1.-smoothstep(.0,.005,abs(d)))*.5;
return col;}
vec3 dialFx(vec2 b,float T){
float rr=length(b);
float tk=abs(fract(atan(b.y,b.x)*7.639)-.5);
float dial=(1.-smoothstep(.0,.006,abs(rr-1.05)));
vec3 c=u_c[3]*(dial*.16+(1.-smoothstep(.0,.1,tk))
*(1.-smoothstep(.0,.02,abs(rr-1.09)))*.3);
float ang=T*.6;
return c+u_c[4]*exp(-length(b-1.05*vec2(cos(ang),sin(ang)))*60.)*.9;}
vec3 motes(float T){
vec2 mc=floor(gl_FragCoord.xy/5.);
vec2 mf=fract(gl_FragCoord.xy/5.)-.5;
float m=step(.985,h(mc))*exp(-dot(mf,mf)*14.)
*(.4+.6*sin(T*1.6+h(mc+3.)*30.));
return mix(u_c[2],u_c[4],.5)*m*.7;}
vec3 pager(vec2 sp,float T){
float ex=max(u_res.x,u_res.y)/min(u_res.x,u_res.y);
float cyc=floor(mod(T*.5,3.));
float dots=0.;
for(int i=0;i<3;i++){float f=float(i);
float act=step(abs(f-cyc),.5);
vec2 dq=sp-vec2((f-1.)*.11,-(u_res.y>u_res.x?ex:1.)+.13);
float w=.012+.03*act;
float dd=length(max(abs(dq)-vec2(w,.0),0.))-.0045;
dots+=(1.-smoothstep(.0,.006,dd))*(.35+.65*act);}
return u_c[4]*dots*.8;}
void main(){
vec2 p0=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float asp=u_res.y/u_res.x;
float T=u_time;
float Z=asp>1.2?1.12:1.2;
vec2 p=(p0-vec2(0.,asp>1.2?.12:.26))*Z;
float hz=asp>1.2?-.78:-.76;
vec2 lean=(u_mouse-.5)*.5;
float sw=.06*sin(T*.8);
mat2 rot=mat2(cos(sw),sin(sw),-sin(sw),cos(sw));
float bob=.03*sin(T*1.1);
vec2 b=rot*(p+vec2(0.,bob));
vec3 col;
if(p.y>hz){col=scene(b,lean,T);
col+=u_c[2]*exp(-(p.y-hz)*5.)*.07;}
else{vec2 m=vec2(p.x+.006*sin(p.y*34.+T*.8),2.*hz-p.y);
col=scene(rot*(m+vec2(0.,bob)),lean,T)*.62*exp(-(hz-p.y)*2.6);
col+=u_c[2]*.05*exp(-abs(p.x)*1.8)*exp(-(hz-p.y)*3.);
col+=u_c[2]*.1*exp(-abs(p.x)*1.6)*exp(-(hz-p.y)*4.);}
col+=mix(u_c[2],u_c[3],.4)*(1.-smoothstep(.0,.004,abs(p.y-hz)))*.35
*(1.-smoothstep(.0,1.1,abs(p.x)));
col+=dialFx(b,T)+motes(T)+pager(p0,T);
col=1.-exp(-col*1.05);
col=pow(col,vec3(1.04,1.08,1.14));
col+=(h(gl_FragCoord.xy+T)-.5)*.018;
gl_FragColor=vec4(col,1.);}`;
