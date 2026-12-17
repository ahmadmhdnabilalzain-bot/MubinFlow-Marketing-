// Two ray-marched spheres: a soft 3D blob in brushed metal and a glass
// sphere with chromatic refraction. Both light themselves from the
// brand colours (a studio of bands and soft boxes built from them).
// u_c[0] is the ground; the rest light and tint the surface.

/** The studio picture (u_tex) as light: a mirrored panorama to reflect
 * and a soft backdrop. Used when the page gives a picture. */
export const ENVPIC = `vec3 pic(vec3 d){
float az=atan(d.x,d.z)/6.28318+u_time*.015;
float u=abs(fract(az)*2.-1.);
vec2 uv=vec2(u*.98+.01,clamp(.5-d.y*.5,.01,.99));
vec3 c=texture2D(u_tex,uv).rgb*.4;
c+=texture2D(u_tex,uv+vec2(.0025,0.)).rgb*.15;
c+=texture2D(u_tex,uv-vec2(.0025,0.)).rgb*.15;
c+=texture2D(u_tex,uv+vec2(0.,.005)).rgb*.15;
c+=texture2D(u_tex,uv-vec2(0.,.005)).rgb*.15;
return pow(c,vec3(2.2))*3.;}
vec3 backdrop(vec2 p){
vec2 uv=vec2(.5+p.x*.2+(u_mouse.x-.5)*.04,.52-p.y*.22);
vec3 c=vec3(0.);
for(int i=0;i<5;i++){for(int j=0;j<5;j++){
c+=texture2D(u_tex,uv+vec2(float(i)-2.,float(j)-2.)*vec2(.016,.02)).rgb;}}
c=pow(c/25.,vec3(2.2))*1.3;
return c*smoothstep(1.9,.2,length(p));}
`;

const MARCH = `${ENVPIC}
float sd(vec3 p,float k){
float t=u_time*.5;
float d=length(p)-1.;
float an=atan(p.z,p.x);
float pm=smoothstep(.0,.4,length(p.xz));
d+=k*sin(an*3.+p.y*2.4+t*1.2)*smoothstep(1.4,.2,abs(p.y))*pm;
d+=k*.5*sin(p.x*1.6+t)*sin(p.y*1.5-t*.8);
d+=k*.25*sin(p.y*4.+an*2.-t*1.5)*pm;
return d*.6;}
vec3 nrm(vec3 p,float k){vec2 e=vec2(.004,-.004);
return normalize(e.xyy*sd(p+e.xyy,k)+e.yyx*sd(p+e.yyx,k)
+e.yxy*sd(p+e.yxy,k)+e.xxx*sd(p+e.xxx,k));}
float strip(float az,float at,float w){
float d=abs(mod(az-at+3.14159,6.28318)-3.14159);
return smoothstep(w,w*.4,d);}
vec3 env(vec3 d){
if(u_hasTex>.5)return pic(d);
float a=u_time*.4;
float az=atan(d.x,d.z);
float vert=smoothstep(-.35,-.1,d.y)*smoothstep(.95,.55,d.y);
vec3 s=mix(pal(1.)*.12,pal(1.)*.5+pal(2.)*.25,smoothstep(-.2,.9,d.y));
s+=pal(1.)*.7*smoothstep(.12,.0,abs(d.y+.02));
s+=mix(pal(3.),vec3(1.),.3)*strip(az,a,.34)*vert*2.6;
s+=vec3(1.)*strip(az,a+2.1,.14)*vert*2.4;
s+=mix(pal(2.),vec3(1.),.25)*strip(az,a+4.2,.3)*vert*2.2;
s+=pal(4.)*smoothstep(.5,.0,length(d.xz))*smoothstep(.2,.95,d.y)*1.6;
return s;}
vec3 ray(vec2 p,out float cov,out vec3 rdo,float k){
vec3 ro=vec3(0.,0.,3.7),rd=normalize(vec3(p,-2.3));
float ay=(u_mouse.x-.5)*.9+u_time*.12,ax=(u_mouse.y-.5)*.5;
mat2 ry=mat2(cos(ay),-sin(ay),sin(ay),cos(ay));
mat2 rx=mat2(cos(ax),-sin(ax),sin(ax),cos(ax));
ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;
float tt=0.,md=9.;vec3 qm=ro;cov=0.;
for(int i=0;i<44;i++){vec3 q=ro+rd*tt;float d=sd(q,k);
if(d<md){md=d;qm=q;}
if(d<.0015){cov=1.;qm=q;break;}tt+=d;if(tt>8.)break;}
if(cov<.5)cov=smoothstep(.02,.0,md);
rdo=rd;return qm;}
`;

export const BLOB = `${MARCH}
vec3 studio(vec3 d){
if(u_hasTex>.5)return pic(d);
float y=d.y*.5+.5;
vec3 s=mix(pal(1.)*.12,pal(1.)*.6,smoothstep(.2,.5,y));
s=mix(s,mix(pal(2.),vec3(1.),.5),smoothstep(.62,.95,y));
s+=vec3(1.)*smoothstep(.2,.0,length(d.xy-vec2(-.55,.5)))*1.2;
s+=mix(pal(3.),vec3(1.),.4)*smoothstep(.3,.0,length(d.xy-vec2(.7,.1)));
return s;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float hit;vec3 v;vec3 q=ray(p,hit,v,.23);
vec3 bg=mix(u_c[0],u_c[0]*.45,length(p)*.7);
if(u_hasTex>.5)bg+=backdrop(p);
vec3 n=nrm(q,.23);
vec3 L=normalize(vec3(-.5,.7,.6));
float nv=max(dot(-v,n),0.);
float df=(dot(n,L)+.55)/1.55;df=clamp(df,0.,1.);
vec3 base=pal(1.);
vec3 col=base*(.12+1.25*df*df)+mix(base,vec3(1.),.55)*pow(1.-nv,3.)*.45;
col+=pal(2.)*smoothstep(.2,.9,dot(n,normalize(vec3(.7,.2,-.5))))*.18;
float fres=.05+.95*pow(1.-nv,5.);
col+=studio(reflect(v,n))*(.1+.4*step(.5,u_hasTex)+fres*1.1);
col+=vec3(1.)*pow(max(dot(reflect(v,n),L),0.),70.)*.9;
col=1.-exp(-col*1.5);
float sh=exp(-length((p+vec2(.0,.95))*vec2(.8,2.))*1.4)*.3;
vec3 o=mix(bg-bg*sh,col,hit);
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.02,1.);}`;

export const GLASS = `${MARCH}
vec3 glassAt(vec3 q,vec3 v,float ior){
vec3 n=nrm(q,.03);
vec3 a=refract(v,n,1./ior);
float tt=-2.*dot(q,a);vec3 e=q+a*tt;
vec3 ne=-normalize(e);
vec3 b=refract(a,ne,ior);
vec3 rr=reflect(a,ne);
return env(mix(b,rr,smoothstep(.2,.0,dot(b,b))));}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float hit;vec3 v;vec3 q=ray(p,hit,v,.03);
vec3 bg=mix(u_c[0],pal(1.)*.3,smoothstep(1.5,-.2,length(p)))*.8;
vec2 cp=(p+vec2(.0,1.05))*vec2(.62,2.6);
float caus=exp(-dot(cp,cp)*1.6)*(.5+.5*sin(cp.x*14.+u_time));
bg+=mix(pal(3.),pal(2.),.5+.5*sin(u_time*.5))*caus*.55;
bg*=1.-.4*exp(-dot(cp*vec2(1.,1.4),cp)*3.);
if(u_hasTex>.5)bg+=backdrop(p);
vec3 n=nrm(q,.03);
float sp=mix(.14,.045,step(.5,u_hasTex));
vec3 c=vec3(glassAt(q,v,1.5-sp).r,glassAt(q,v,1.5).g,glassAt(q,v,1.5+sp).b);
float nv=max(dot(-v,n),0.);
float f=pow(1.-nv,4.);
vec3 rf=env(reflect(v,n));
vec3 col=mix(c*.95,rf,.08+.6*f);
col+=vec3(1.)*smoothstep(.07,.0,abs(nv-.12))*.45;
col+=mix(pal(3.),pal(2.),.5+.5*sin(u_time*.5))*pow(1.-nv,6.)*.5;
col+=vec3(1.)*pow(max(dot(reflect(v,n),
normalize(vec3(-.4,.7,.6))),0.),90.)*.9;
col=1.-exp(-col*(1.15+.6*step(.5,u_hasTex)));
vec3 o=mix(bg,col,hit);
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.02,1.);}`;
