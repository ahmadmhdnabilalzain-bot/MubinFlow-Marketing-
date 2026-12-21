// Film-thumbnail reel under a lens: one strip of picture frames slides
// through a magnifier, so the frame in the middle swells into the hero
// and the others fall away in size and light; two dim strips run the
// other way behind it. Every frame carries an edge number in segment
// type, the hero a playhead timecode. The frame under the pointer
// lifts, brightens and shows a play button. u_c[0] is the ground.
import { ART } from "./fx-art";

export const FILM = `${ART}
float on(float m,float i){return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return (1.-smoothstep(-.06,.06,max(d.x,d.y)));}
float seg(vec2 q,float m){
float s=on(m,0.)*bx(q,vec2(0.,.86),vec2(.34,.09))
+on(m,1.)*bx(q,vec2(.42,.43),vec2(.09,.36))
+on(m,2.)*bx(q,vec2(.42,-.43),vec2(.09,.36))
+on(m,3.)*bx(q,vec2(0.,-.86),vec2(.34,.09))
+on(m,4.)*bx(q,vec2(-.42,-.43),vec2(.09,.36))
+on(m,5.)*bx(q,vec2(-.42,.43),vec2(.09,.36))
+on(m,6.)*bx(q,vec2(0.,0.),vec2(.34,.09));
return min(s,1.);}
float mask(float d){
return d<.5?63.:d<1.5?6.:d<2.5?91.:d<3.5?79.:d<4.5?102.:d<5.5?109.
:d<6.5?125.:d<7.5?7.:d<8.5?127.:111.;}
float num(vec2 q,float v,float hgt){
float i=floor(q.x/(hgt*.8)+1.5);
if(i<0.||i>2.||abs(q.y)>hgt)return 0.;
vec2 u=vec2(q.x-(i-1.)*hgt*.8,q.y)/hgt*vec2(1.,1.);
float d=i<.5?floor(mod(v,1000.)/100.):i<1.5?floor(mod(v,100.)/10.)
:mod(v,10.);
return seg(vec2(u.x*1.9,u.y*1.9),mask(d));}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);
return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
float hill(vec2 uv,float id,float k){
float x=uv.x*2.6+id*7.+k*13.;
return .56-k*.15+.13*fbm(vec2(x,k*4.))-.05*k;}
vec3 still(vec2 uv,float id){
vec3 sky=mix(pal(id+1.)*1.1,pal(id)*.9,smoothstep(.15,1.,uv.y));
vec2 sp=vec2(.25+.5*h1(id),.55+.16*h1(id+4.));
float d=length((uv-sp)*vec2(1.5,1.));
sky=mix(sky,vec3(1.),(1.-smoothstep(.135,.15,d))*.95);
sky+=pal(id+2.)*.5*exp(-d*3.);
vec3 col=sky;
for(int i=0;i<3;i++){float k=float(i);
float y=hill(uv,id,k);
vec3 hc=mix(pal(id+2.+k)*.9,u_c[0],.2+.22*k);
hc=mix(hc,sky,.28*(2.-k)*smoothstep(.0,.6,uv.y));
col=mix(col,hc,(1.-smoothstep(.0,.012,uv.y-y)));}
return col;}
vec4 strip(vec2 p,float yc,float speed,float seed,float a,float sc){
float w=1.05,e=exp(-p.x*p.x/(w*w));
float u=p.x*(1.-a*e)/sc;
float dd=1.-a*e*(1.-2.*p.x*p.x/(w*w));
vec2 q=vec2(u,(p.y-yc)*dd/sc);
float sh=.9;
float body=(1.-smoothstep(-.012,.012,abs(q.y)-sh*.5));
float fw=.92,sp=1.02;
float stp=u_time/2.4+u_scroll;
float hop=sp*(floor(stp)+smoothstep(.4,1.,fract(stp)))+sp*.5;
float x=q.x+seed*3.+mix(u_time*speed+u_scroll*sp,hop,step(.01,a));
float id=floor(x/sp);float fx=fract(x/sp)*sp;
vec2 fq=vec2(fx-sp*.5,q.y);
vec2 half2=vec2(fw*.5,.3);
vec2 mp=(u_mouse*2.-1.)*vec2(u_res.x/u_res.y,1.);
float near=(1.-smoothstep(.0,.7,length(vec2(p.x-mp.x,p.y-mp.y)*vec2(.5,1.))));
near*=(1.-smoothstep(.0,.6,abs(mp.y-yc)))*step(.01,a);
vec2 d=abs(fq)-half2*(1.+.07*near)+.03;
float sdf=length(max(d,0.))-.03+min(max(d.x,d.y),0.);
float fm=(1.-smoothstep(-.006,.006,sdf));
float rim=exp(-abs(sdf)*110.);
vec2 uv=(fq/(half2*2.*(1.+.07*near)))+.5;
uv=(uv-.5)/(1.+.07*step(.01,a)*(.5+.5*sin(u_time*.8+id)))+.5;
vec3 col=mix(u_c[0],pal(1.),.5)*.6+vec3(.02);
vec3 st=(u_hasTex>.5?face(vec2(uv.x,.2+uv.y*.5),id+seed*5.)
:still(uv,id+seed*5.))*(1.05+.4*near);
col=mix(col,st,fm);
col+=mix(pal(2.),vec3(1.),.4)*rim*(.3+.55*near);
float vig=1.-.4*length(uv-.5);col=mix(col,col*vig,fm);
vec2 hq=vec2(fract(x/.17)-.5,q.y-sh*.5+.075);
float hole=(1.-smoothstep(.0,.012,length(max(abs(hq)-vec2(.04,.022),0.))
-.012));
col=mix(col,u_c[0]*.9+vec3(.04),hole*step(abs(hq.y),.05));
float nm=num(vec2(fq.x+.28,fq.y+sh*.5-.085),mod(id,100.)+1.,.04)*step(.01,a);
col=mix(col,pal(2.)*1.1,nm*.9);
float hero=step(.01,a)*exp(-p.x*p.x*16.);
float wt=max(near,hero);
vec2 bq=fq-vec2(-.3,-.17);
float disc=(1.-smoothstep(.052,.058,length(bq)));
float tri=step(abs(bq.y),.03-(bq.x+.014)*.55)*step(-.014,bq.x)
*step(bq.x,.028);
col=mix(col,mix(col,vec3(1.),.9),disc*wt*fm);
col=mix(col,u_c[0],tri*wt*fm);
vec2 sq=vec2(fq.x-.22,fq.y+sh*.5-.075);
float bar=(1.-smoothstep(.0015,.004,abs(sq.y)))*step(abs(sq.x),.22);
float pr=fract(u_time*.08)*.44-.22;
float knob=(1.-smoothstep(.01,.016,length(vec2(sq.x-pr,sq.y))));
col=mix(col,pal(3.)*1.2,bar*hero*.8);
col=mix(col,pal(2.)*1.3,knob*hero);
col*=1.+.06*smoothstep(.0,.5,abs(q.y)-.3);
return vec4(col,body);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y;
p=rot(p,-.06);
float ar=max(u_res.x/u_res.y,1.);
vec3 g=u_c[0];
vec3 ac=pal(2.),lt=pal(u_n-1.);
vec3 col=g*(1.-.25*smoothstep(.0,2.2,length(p)));
col+=mix(ac,pal(1.),.6)*.16*exp(-length(p*vec2(.45,1.2))*1.5);
vec4 b=strip(p,1.62,-.1,2.,.0,1.9);
vec4 c=strip(p,-1.62,.13,1.,.0,1.9);
col=mix(col,b.rgb*.3,b.a*.8);col=mix(col,c.rgb*.3,c.a*.8);
vec4 a=strip(p,.0,.38,.0,.4,1.);
float lamp=exp(-length(p*vec2(.55,.9))*1.5);
col=mix(col,a.rgb*(.75+.5*lamp),a.a);
float cen=exp(-p.x*p.x*1.1);
col+=lt*.025*cen*a.a;
float tc=u_time*24.;
float tm=num(vec2(p.x+.08,p.y+.7),mod(floor(tc),1000.),.05);
col+=lt*tm*.55*cen;
float sw=pow(max(1.-abs(p.x*.8+p.y*.4-(fract(u_time*.11)*4.-2.)),0.),5.);
col+=mix(ac,vec3(1.),.5)*sw*.06*lum(col+.2);
col*=1.-.25*smoothstep(.9,2.4,length(p/vec2(ar*.8,1.)));
col+=(h(gl_FragCoord.xy+floor(u_time*24.))-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
