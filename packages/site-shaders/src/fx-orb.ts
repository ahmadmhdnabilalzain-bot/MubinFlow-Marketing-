// Live plasma instrument: a plasma core turning inside a fine globe,
// three orbit rings that pass in front of and behind it, each with a
// bead and a comet trail, a dial of ticks with a sweep, corner marks
// and a running timecode set in segment type. u_c[0] is the ground;
// the ramp, ring, dial and type colours come from the rest of the
// palette. The pointer tilts the whole instrument.
export const ORB = `float on(float m,float i){
return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return (1.-smoothstep(-.05,.05,max(d.x,d.y)));}
float seg(vec2 q,float m){
float s=on(m,0.)*bx(q,vec2(0.,.86),vec2(.34,.07))
+on(m,1.)*bx(q,vec2(.42,.43),vec2(.07,.36))
+on(m,2.)*bx(q,vec2(.42,-.43),vec2(.07,.36))
+on(m,3.)*bx(q,vec2(0.,-.86),vec2(.34,.07))
+on(m,4.)*bx(q,vec2(-.42,-.43),vec2(.07,.36))
+on(m,5.)*bx(q,vec2(-.42,.43),vec2(.07,.36))
+on(m,6.)*bx(q,vec2(0.,0.),vec2(.34,.07));
return min(s,1.);}
float mask(float d){
return d<.5?63.:d<1.5?6.:d<2.5?91.:d<3.5?79.:d<4.5?102.:d<5.5?109.
:d<6.5?125.:d<7.5?7.:d<8.5?127.:111.;}
float digit(float v,float i){
float f=floor(fract(v)*24.);
float d=i<.5?floor(v/600.):i<1.5?floor(v/60.)
:i<3.5?floor(mod(v,60.)/10.):i<4.5?floor(v)
:i<6.5?floor(f/10.):f;
return mask(mod(d,10.));}
float hud(vec2 q){
float i=floor(q.x/.07+4.);
if(i<0.||i>7.||abs(q.y)>.05)return 0.;
vec2 u=(q-vec2((i-3.5)*.07,0.))/.04;
if(abs(abs(i-3.5)-1.5)<.1){
float dd=min(length(u-vec2(0.,.5)),length(u+vec2(0.,.5)));
return (1.-smoothstep(.14,.22,dd))*(.4+.6*step(fract(u_time),.5));}
return seg(u,digit(u_time,i));}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);
return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
vec3 ringc(vec2 pp,float Rr,float ca,float ph,float sp,float k,float fr){
vec2 q=rot(pp,ph);vec2 ab=vec2(Rr,Rr*ca);
float e=length(q/ab);
vec2 gq=q/(ab*ab);
float gl=length(gq)/max(e,.001);
float ds=(e-1.)/max(gl,.001);
float nf=(1.-smoothstep(-.02,.02,q.y));
float hf=mix(1.-nf,nf,fr);
float an=atan(q.y/ab.y,q.x/ab.x);
float th=u_time*sp+k;
float tr=exp(-mod(th-an,6.2832)*1.5);
vec3 ac=pal(2.),lt=pal(u_n-1.);
float w=.0115,s=ds/w;
float al=(1.-smoothstep(.8,1.,abs(s)));
vec3 nn=vec3(rot(normalize(gq+.00001),-ph)*s,sqrt(max(1.-s*s,0.)));
vec3 L=normalize(vec3(-.5,.6,.6));
float df=max(dot(nn,L),0.);
float sp2=pow(max(dot(reflect(-L,nn),vec3(0.,0.,1.)),0.),22.);
vec3 c=(ac*(.2+1.*df)*(.7+1.2*tr)+lt*sp2*1.1)*al*hf*(.5+.5*hf);
c+=ac*.3*tr*exp(-abs(ds)*60.)*hf;
vec2 bp=vec2(cos(th)*ab.x,sin(th)*ab.y);
float bd=length(q-bp);
float bf=(1.-smoothstep(-.15,.15,sin(th)));
vec3 bc=mix(ac,lt,.7)*((1.-smoothstep(.008,.022,bd))*1.6
+.45*exp(-bd*22.));
return c+bc*mix(1.-bf,bf,fr);}
void main(){
float mn=min(u_res.x,u_res.y);
vec2 ar=u_res/mn;
vec2 p0=(gl_FragCoord.xy*2.-u_res)/mn;
float por=step(1.2,ar.y);
float R=mix(.46,.56,por);
vec2 c=vec2(0.,mix(.17,.32,por));
vec2 pp=p0-(u_mouse-.5)*.16-c;
float r=length(pp),t=u_time*.3;
vec3 g=u_c[0],ac=pal(2.),mt=pal(3.),lt=pal(u_n-1.);
float z=sqrt(max(1.-(r*r)/(R*R),0.));
vec3 n=normalize(vec3(pp/R,z));
float a=t*.6;
vec3 m=vec3(n.x*cos(a)+n.z*sin(a),n.y,-n.x*sin(a)+n.z*cos(a));
vec2 q=m.xy*1.7+m.z*vec2(.6,.35);
for(int i=0;i<4;i++){q+=.55*vec2(sin(q.y*1.9+t*1.3+float(i)),
cos(q.x*1.7-t+float(i)*1.7));}
float e=fbm(q+t*.5);
float rr=length(m.xy);
vec2 dr=m.xy/(rr+.0001);
vec2 rq=dr*2.2+vec2(rr*2.4-t*1.6,rr*.9+t*.3);
rq+=.5*vec2(fbm(q+t),fbm(q-t));
float v1=1.-abs(2.*fbm(rq)-1.);
float v2=1.-abs(2.*fbm(q*1.5-t*.7)-1.);
float v=max(v1*smoothstep(.0,.35,rr),v2*.8);
float v3=1.-abs(2.*fbm(q*2.4+vec2(t,-t))-1.);
float v4=1.-abs(2.*fbm(q*5.2+vec2(-t,t*.7))-1.);
float f1=.9*pow(v,12.)+1.2*pow(v,30.)+.8*pow(v3,16.)+.5*pow(v4,20.);
vec3 haze=ramp(clamp(e*1.3-.1,0.,1.));
float fr=pow(1.-z,2.6);
float sh=.35+.65*smoothstep(-.35,.85,dot(n,normalize(vec3(-.5,.55,.6))));
vec3 core=mix(g*.3,haze*.3,.4+.6*smoothstep(.0,.8,z))*sh;
core*=1.-.75*fr;
core+=mix(ac,lt,.35+.4*f1)*f1*(.8+1.2*z);
core+=mix(ac,lt,.5)*exp(-pow(r/R*2.4,2.));
core+=ac*exp(-pow(r/R*1.2,2.))*.25;
float lon=atan(m.x,m.z)*6./6.2832,lat=asin(clamp(m.y,-1.,1.))*5./1.5708;
float gr=max((1.-smoothstep(.0,.05,abs(fract(lon)-.5)-.45)),
(1.-smoothstep(.0,.05,abs(fract(lat)-.5)-.45)));
core+=mt*gr*.1*smoothstep(.0,.5,z);
core+=mix(ac,lt,.4)*pow(fr,1.5);
core+=lt*(1.-smoothstep(.0,.05,abs(r-R*.995)))*.5*(.5+.5*n.y);
core+=lt*pow(max(dot(n,normalize(vec3(-.45,.6,.65))),0.),40.)*.35;
float edge=(1.-smoothstep(R-.008,R,r));
float halo=exp(-max(r-R,0.)*3.6)*(1.-edge);
vec3 col=g*(1.-.18*length(p0))+mix(ac,lt,.25)*halo*.6;
col+=(ringc(pp,R*1.2,.34,t*.5+.4,.9,.0,0.)
+ringc(pp,R*1.34,.2,-t*.4+2.2,-.7,2.,0.)
+ringc(pp,R*1.48,.5,t*.3+4.,.55,4.,0.))*(1.-edge);
col=mix(col,core,edge);
col+=ringc(pp,R*1.2,.34,t*.5+.4,.9,.0,1.)
+ringc(pp,R*1.34,.2,-t*.4+2.2,-.7,2.,1.)
+ringc(pp,R*1.48,.5,t*.3+4.,.55,4.,1.);
col=1.-exp(-col*1.1);
col=pow(col,vec3(1.12));
float D=min(R*1.7,ar.x-.07),ang=atan(pp.y,pp.x);
float k=ang/6.2832*96.,ti=floor(k);
float mj=1.-step(.5,mod(ti,8.));
float nz=vn(vec2(ti*.45,u_time*1.1));
float tk=(1.-smoothstep(.1,.2,abs(fract(k)-.5)))
*step(D-.014-.06*nz*nz-.012*mj,r)*step(r,D);
float lit=exp(-mod(u_time*.5-ang,6.2832)*1.1);
col+=mix(mt*.5,ac*1.3,min(lit+nz*nz,1.))*(tk*(.5+.5*mj)
+(1.-smoothstep(.001,.004,abs(r-D)))*.35);
vec2 b=abs(p0)-ar+.07;
col+=mt*.7*max((1.-smoothstep(.002,.005,abs(b.y)))*step(-.12,b.x)
*step(b.x,.005),(1.-smoothstep(.002,.005,abs(b.x)))*step(-.12,b.y)
*step(b.y,.005));
float hy=max(c.y-D-.17,-ar.y+.14);
col+=mix(lt,ac,.35)*hud(p0-vec2(0.,hy))*.85;
vec2 rq2=p0-vec2(0.,hy-.09);
float rk=floor(rq2.x/.014+.5);
float rl=step(abs(rk),20.)*(1.-smoothstep(.0012,.003,abs(rq2.x-rk*.014)))
*step(abs(rq2.y+.005*step(.5,mod(rk,5.))),.012+.012*(1.-step(.5,
mod(rk,5.))));
float notch=(1.-smoothstep(.003,.01,abs(rq2.x-(fract(u_time*.1)*2.-1.)*.28)))
*step(abs(rq2.y),.03);
col+=mt*.55*rl+ac*1.4*notch;
col+=(h(gl_FragCoord.xy+t)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
