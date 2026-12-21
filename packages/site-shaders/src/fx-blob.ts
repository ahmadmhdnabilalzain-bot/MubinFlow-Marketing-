// A studio cluster: a ribbed, twisting hero body in the brand's main
// colour, with a black gloss ring, a paper-white satin pill and a small
// gloss bead set round it, all ray-marched and lit by one soft studio
// of boxes and strips built from the brand colours (or the picture the
// page gives as light). u_c[0] is the ground, u_c[1] the hero body,
// u_c[2] its lit side, u_c[3] a warm accent in the rim, u_c[4] the
// white of the pill. Wide frames spread the cluster out sideways. The
// pointer turns the group; the ribs breathe and the pieces tumble.
import { ENVPIC } from "./fx-sphere";

export const BLOB = `${ENVPIC}
mat2 rt(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 spin(vec3 p,float a,float b){p.xz=rt(a)*p.xz;p.yz=rt(b)*p.yz;
return p;}
float sdTor(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);
return length(q)-t.y;}
float sdCap(vec3 p,float h,float r){p.y-=clamp(p.y,-h,h);
return length(p)-r;}
const float R=1.75;
vec3 rinv(vec3 q,float a,float b){q.yz=rt(-b)*q.yz;q.xz=rt(-a)*q.xz;
return q;}
vec3 rpos(float th,float a,float b){
return rinv(vec3(R*cos(th),0.,R*sin(th)),a,b);}
float ra(){return .5;}
float rb(){return -.26-.1*sin(u_time*.19);}
float rg(vec3 p){return sdTor(spin(p,ra(),rb()),vec2(R,.017));}
vec2 mp(vec3 p){
float t=u_time;
vec3 a=spin(p,t*.16+.6,.45+.25*sin(t*.23));
float an=atan(a.z,a.x);
float pm=smoothstep(.25,.75,length(a.xz));
float rib=sin(an*6.+a.y*3.4-t*.7);
rib=sign(rib)*pow(abs(rib),.7);
float br=.86+.03*sin(t*.5);
float d0=length(a*vec3(1.,.95,1.))-br
+.13*rib*pm*(.85+.15*sin(t*.6+1.));
float w=t*.26,qa=ra(),qb=rb();
vec3 b=spin(p-rpos(w+.3,qa,qb),t*.4+1.,1.15+t*.3);
float d1=sdTor(b,vec2(.36,.16));
vec3 c=spin(p-rpos(w+1.85,qa,qb),t*.5,.7+t*.35);
float d2=sdCap(c,.27,.2);
vec3 e=p-rpos(w+3.5,qa,qb);
float d3=length(e)-.18;
vec3 f=spin(p-rpos(w+4.9,qa,qb),-t*.45,t*.4+2.);
float d4=sdTor(f,vec2(.24,.1));
vec2 r=vec2(d0,0.);
if(d1<r.x)r=vec2(d1,1.);
if(d2<r.x)r=vec2(d2,2.);
if(d3<r.x)r=vec2(d3,3.);
if(d4<r.x)r=vec2(d4,0.);
float d5=rg(p);
if(d5<r.x)r=vec2(d5,4.);
return r;}
vec3 nm(vec3 p){vec2 e=vec2(.008,-.008);
return normalize(e.xyy*mp(p+e.xyy).x+e.yyx*mp(p+e.yyx).x
+e.yxy*mp(p+e.yxy).x+e.xxx*mp(p+e.xxx).x);}
float strip(float az,float at,float w){
float d=abs(mod(az-at+3.14159,6.28318)-3.14159);
return (1.-smoothstep(w*.35,w,d));}
vec3 envA(vec3 d){
float az=atan(d.x,d.z);
float y=d.y;
vec3 s=mix(u_c[0]*.5+pal(1.)*.05,pal(1.)*.34+pal(2.)*.12,
smoothstep(-.5,.9,y));
float band=smoothstep(-.3,-.05,y)*(1.-smoothstep(.5,.9,y));
s+=vec3(1.)*strip(az,-.9,.2)*band*2.6;
s+=mix(pal(2.),vec3(1.),.5)*strip(az,2.2,.12)*band*2.2;
s+=mix(pal(3.),vec3(1.),.55)*strip(az,4.4,.28)*band*1.1;
s+=vec3(1.)*(1.-smoothstep(.1,.6,length(vec2(d.x*.7,d.z+.25))))
*smoothstep(.45,.92,y)*3.1;
s+=pal(1.)*(1.-smoothstep(-.9,.3,y))*.55;
return s;}
vec3 env(vec3 d){
vec3 e=envA(d);
if(u_hasTex>.5)e+=pic(d)*.3;
return e;}
vec3 px(vec2 fc){
vec2 p=(fc*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,0.,5.2),rd=normalize(vec3(p,-2.3));
float ay=(u_mouse.x-.5)*.8,ax=-.42+(u_mouse.y-.5)*.3;
ro.xz=rt(ay)*ro.xz;rd.xz=rt(ay)*rd.xz;
ro.yz=rt(ax)*ro.yz;rd.yz=rt(ax)*rd.yz;
float tt=0.,md=9.,id=0.;vec3 q=ro,qm=ro;float hit=0.,gl=9.;
for(int i=0;i<64;i++){q=ro+rd*tt;vec2 m=mp(q);gl=min(gl,rg(q));
if(m.x<md){md=m.x;qm=q;id=m.y;}
if(m.x<.0012){hit=1.;break;}tt+=m.x*.85;if(tt>9.)break;}
float cov=hit>.5?1.:(1.-smoothstep(.0,.016,md));
vec3 g=u_c[0];
float vg=length(p*vec2(.55,.8));
vec3 bg=mix(g*1.3,g*.7,smoothstep(0.,1.9,vg));
vec3 hot=mix(pal(3.),vec3(1.),.12);
bg+=hot*exp(-gl*16.)*.55;
vec3 col=bg;
if(cov>.01){
q=hit>.5?q:qm;
vec3 n=nm(q);vec3 v=-rd;
vec3 L=normalize(vec3(-.5,.8,.55));
float nv=max(dot(n,v),0.);
float nl=dot(n,L);
float ao=1.;
for(int k=1;k<4;k++){float h2=.07*float(k);
ao-=(h2-mp(q+n*h2).x)*(.5/float(k));}
ao=clamp(ao,.15,1.);
float wr=clamp((nl+.3)/1.3,0.,1.);wr=wr*wr*(3.-2.*wr);
vec3 rf=id<.5?envA(reflect(rd,n)):env(reflect(rd,n));
vec3 c;
if(id<.5){
vec3 body=pal(1.);vec3 lit=pal(2.);
c=body*(.16+1.05*wr)*1.15;
c=mix(c,lit*.9,smoothstep(.7,1.,wr)*.28);
c+=body*.4*pow(1.-nv,2.)*.5;
c+=mix(pal(3.),lit,.5)*pow(1.-nv,3.)*.38*(.3+.7*max(dot(n,
normalize(vec3(.7,.1,-.6))),0.));
float f=.04+.9*pow(1.-nv,5.);
c+=rf*(.05+f*.85)*mix(vec3(1.),lit,.5)*1.;
c+=vec3(1.)*(pow(max(dot(reflect(rd,n),L),0.),40.)*.45
+pow(max(dot(reflect(rd,n),L),0.),260.)*1.6);
c+=vec3(1.)*pow(max(dot(reflect(rd,n),normalize(vec3(.8,.3,.5))),0.),90.)*.5;
}else if(id<1.5){
float f=.06+.94*pow(1.-nv,4.);
float ir=.5+.5*sin(nv*7.+u_time*.5);
c=pal(1.)*.03*wr+rf*(.22+f*1.1);
c+=mix(pal(2.),mix(pal(3.),vec3(1.),.3),ir)*pow(1.-nv,4.)*.5;
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),150.)*1.4;
}else if(id<2.5){
vec3 w=mix(vec3(1.),pal(4.),.55);
c=w*(.1+.95*wr)*1.6;
c+=pal(2.)*.12*(1.-wr)*(.4+.6*pow(1.-nv,2.));
c+=rf*(.04+.25*pow(1.-nv,3.));
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),22.)*.22;
}else{
float f=.05+.95*pow(1.-nv,4.);
c=pal(2.)*.1*wr+rf*(.3+f)*vec3(1.,.97,.95);
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),120.);
}
c*=mix(.55,1.,ao);
if(id>3.5)c=mix(hot,vec3(1.),.45)*1.7;
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
col=mix(bg,c,cov);
}else{
col+=pal(1.)*exp(-md*7.)*.05;}
return col;}
void main(){
vec2 fc=gl_FragCoord.xy;
vec3 col=(px(fc+vec2(.25,.15))+px(fc-vec2(.25,.15))
+px(fc+vec2(-.15,.25))+px(fc+vec2(.15,-.25)))*.25;
col=pow(col,vec3(.96));
col+=(h(fc+u_time)-.5)*.016;
gl_FragColor=vec4(col,1.);}`;
