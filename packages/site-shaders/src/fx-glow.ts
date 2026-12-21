// Three nested glass arches and a lit core, on black: a hard wedge of
// warm light sweeps across them and a thin cool beam follows. Each arch
// bends the light a little where it crosses, its colour splits into
// gold and steel at the beam's edge and a rim catches it; the floor
// under the mark mirrors the glow. u_c[0] is the ground (taken near
// black), u_c[1] the glass tint, u_c[2] the warm light, u_c[3] the
// cool fringe, u_c[4] the white core. The pointer swings the beam.
export const GLOW = `const float HB=.55;
float arch(vec2 p,float w){
vec2 q=vec2(abs(p.x)+w,max(p.y,0.));
return max(length(q)-2.*w,-(p.y+HB));}
float wedge(vec2 p,vec2 o,float a,float hw,float fall){
vec2 v=p-o;vec2 d=vec2(cos(a),sin(a));
float al=dot(v,d),ac=dot(v,vec2(-d.y,d.x));
float k=abs(ac)/max(al,.001);
return (1.-smoothstep(hw-.012,hw+.012,k))*smoothstep(.0,.25,al)
*exp(-al*fall);}
vec3 beams(vec2 p,float T,float sw){
vec2 o=vec2(-1.9,1.5);
float a=-.62+.36*sin(T*.45)+sw;
float e=.014;
vec3 warm=mix(u_c[2],u_c[4],.12);
vec3 cool=mix(u_c[3],u_c[4],.2);
vec3 b=vec3(wedge(p,o,a+e,.1,.5),wedge(p,o,a,.1,.5),
wedge(p,o,a-e,.1,.5))*vec3(1.,1.,1.);
vec3 c=warm*b.g*1.5+u_c[3]*vec3(b.b-b.g,0.,0.)*.0;
c.r+=warm.r*(b.r-b.g)*.9;
c.b+=cool.b*(b.b-b.g)*.9+cool.b*b.b*.2;
c.g+=cool.g*(b.b-b.g)*.5;
float a2=a+.5+.12*sin(T*.7);
c+=cool*wedge(p,vec2(2.1,1.2),a2+3.14159-.9+.25*sin(T*.3),.09,.38)*.7;
return c;}
vec3 scene(vec2 p,float T,float sw){
vec3 col=vec3(0.);
vec2 dl=vec2(.06+.07*sin(T*.5),0.);
float px=2.4/min(u_res.x,u_res.y);
float W[3];W[0]=.46;W[1]=.335;W[2]=.21;
float bw=.085;
float pulse=.7+.3*sin(T*1.3);
vec3 lit=beams(p,T,sw)*(.75+.5*fbm(p*2.4+T*.07));
vec3 L3=normalize(vec3(-1.,.8,.7));
col+=lit*.05;
float lum1=lum(lit);
for(int i=0;i<3;i++){
float wo=W[i],wi=wo-bw;
vec2 po=p-dl*float(i);
float dO=arch(po,wo),dI=arch(po,wi);
float band=max(dO,-dI);
float inside=(1.-smoothstep(-px,px,band));
float depth=clamp(-dO/bw,0.,1.);
vec2 g=vec2(arch(po+vec2(.004,0.),wo)-arch(po-vec2(.004,0.),wo),
arch(po+vec2(0.,.004),wo)-arch(po-vec2(0.,.004),wo));
vec2 n=normalize(g+1e-4);
float tb=1.-2.*depth;
vec3 n3=normalize(vec3(n*tb,sqrt(max(1.-tb*tb,.02))));
float dif=.35+.65*max(dot(n3,L3),0.);
float spc=pow(max(dot(n3,normalize(L3+vec3(0.,0.,1.))),0.),28.);
vec3 bent=beams(p+n*(.5-depth)*.09,T,sw);
float fi=float(i)/2.;
vec3 tint=mix(u_c[3],u_c[2],.15+.8*fi);
vec3 gl=u_c[0]*.4+tint*.035*(.4+depth)+u_c[3]*.02*(1.-depth);
float edge=exp(-depth*22.)+exp(-(1.-depth)*22.)*.7;
gl+=bent*(.3+1.3*edge)*(.6+.4*depth)*dif;
gl+=mix(u_c[2],u_c[4],.5)*spc*lum(lit+bent)*1.4;
gl+=u_c[3]*.05*max(-dot(n3,L3),0.)*(1.-edge);
gl+=bent*bent*.9*(1.-depth*.6);
float spill=exp(-length(p-vec2(.1,-.05))*3.2)*(.25+.5*pulse);
gl+=mix(u_c[2],u_c[4],.2)*spill*(.25+edge*.9)*(.3+.9*fi);
col=mix(col,gl,inside);
float rim=exp(-abs(dO)*170.)+exp(-abs(dI)*170.);
col+=mix(u_c[3],u_c[4],clamp(lum1*2.,0.,1.))*rim*(.14+1.7*lum(bent));
col+=lit*exp(-max(dO,0.)*9.)*(1.-inside)*.28;
}
vec2 pc=p-dl*3.;
vec2 gp=p*15.+vec2(T*.3,T*.14);vec2 gc=floor(gp);
float hh=h(gc);
float mote=(1.-smoothstep(.0,.07,length(fract(gp)-.5+(vec2(h(gc+7.),
h(gc+3.))-.5)*.6)))*step(.7,hh)*(.5+.5*sin(T*2.+hh*40.));
col+=mix(u_c[2],u_c[4],.5)*mote*lum(lit)*1.6;
float dC=arch(pc,.085);
float core=(1.-smoothstep(-px,px,dC));
float cg=.3+.7*(1.-smoothstep(-.5,.45,pc.y));
col=mix(col,mix(u_c[2],u_c[4],.5*cg)*cg*(1.+.4*pulse)+lit*.5,core);
col+=mix(u_c[2],u_c[4],.3)*exp(-max(dC,0.)*10.)*(.22+.12*pulse);
return col;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p*=1.18;p.y-=.0;
float T=u_time*1.05;p.y+=.1;
float sw=(u_mouse.x-.5)*.5;
vec3 col=scene(p,T,sw);
if(p.y<-HB){
vec2 r=vec2(p.x,-2.*HB-p.y);
float f=exp((p.y+HB)*4.2);
col=scene(r,T,sw)*f*.42;
col+=mix(u_c[2],u_c[3],.5)*exp(-abs(p.y+HB)*90.)*.06
*(.3+lum(col)*3.)*(1.-smoothstep(.2,1.1,abs(p.x)));}
else{col+=mix(u_c[3],u_c[2],.5)*exp(-abs(p.y+HB)*120.)*.07
*(1.-smoothstep(.0,.7,abs(p.x)));}
col+=u_c[0]*.3;
col+=u_c[2]*.07*exp(-length(p-vec2(.55,.25))*1.4)
+u_c[3]*.07*exp(-length(p-vec2(-.6,-.2))*1.4);
col+=u_c[2]*.05*exp(-length(p-vec2(0.,.1))*1.8);
col=1.-exp(-col*1.35);
col*=1.-.35*smoothstep(.6,1.9,length(p));
col+=(h(gl_FragCoord.xy+u_time)-.5)*.012;
gl_FragColor=vec4(max(col,0.),1.);}`;
