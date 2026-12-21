// Satin sculpture: a banded, lobed sphere ray-marched in soft studio
// light: wrapped diffuse, a warm bounce under the belly, a cool rim, a
// clear-coat sheen that travels across the bands and a soft floor
// shadow. Light and colour come from the brand: u_c[0] is the ground,
// u_c[1] the body, u_c[2] its lit side, u_c[3] the rim, u_c[4] the
// sheen. The lobes breathe; the pointer turns the piece.
export const SCULPT = `float sd(vec3 p){
float t=u_time*.4;
p.xy=mat2(.92,-.39,.39,.92)*p.xy;
float an=atan(p.z,p.x);
vec2 q=vec2(length(p.xz)-.98,p.y);
float a=an*2.+t*1.3+.7*sin(t*.8);
q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
float d=(length(q/vec2(.5,.19))-1.)*.19;
return d*.55;}
vec3 nrm(vec3 p){vec2 e=vec2(.003,-.003);
return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)
+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
float shadow(vec3 ro,vec3 rd){float r=1.,tt=.05;
for(int i=0;i<16;i++){float d=sd(ro+rd*tt);
r=min(r,6.*d/tt);tt+=clamp(d,.04,.3);if(tt>3.)break;}
return clamp(r,0.,1.);}
vec3 envS(vec3 d){
float y=d.y;float az=atan(d.x,d.z);
vec3 s=mix(u_c[3]*.35,vec3(.01),smoothstep(-.9,.1,y));
s=mix(s,u_c[3]*.12,smoothstep(.1,.9,y));
float b1=(1.-smoothstep(.0,.3,abs(sin(az*1.5+u_time*.25))))
*smoothstep(-.05,.25,y)*(1.-smoothstep(.5,.85,y));
s+=mix(vec3(1.),u_c[2],.35)*b1*2.4;
s+=vec3(1.)*(1.-smoothstep(.0,.12,abs(y+.45)))*.9;
s+=mix(u_c[2],vec3(1.),.5)*smoothstep(.78,.95,y)*3.;
return s;}
vec3 px(vec2 fc){
vec2 p=(fc*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,.15,4.3),rd=normalize(vec3(p,-2.5));
float ay=(u_mouse.x-.5)*1.3+u_time*.2,ax=-.2+(u_mouse.y-.5)*.5;
mat2 ry=mat2(cos(ay),-sin(ay),sin(ay),cos(ay));
mat2 rx=mat2(cos(ax),-sin(ax),sin(ax),cos(ax));
ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;
float tt=0.,md=9.,hit=0.;vec3 q=ro,qm=ro;
for(int i=0;i<96;i++){q=ro+rd*tt;float d=sd(q);if(d<md){md=d;qm=q;}
if(d<.0015){hit=1.;break;}tt+=d;if(tt>9.)break;}
float cov=hit>.5?1.:(1.-smoothstep(.0,.012,md));
if(cov>.0&&hit<.5)q=qm;
hit=cov>.01?1.:0.;
vec3 g0=u_c[0];
float vg=length(p*vec2(.62,.8));
vec3 bg=mix(g0*.42+u_c[1]*.02,g0*.12,smoothstep(.0,1.7,vg));
bg+=u_c[3]*.05*exp(-vg*vg*1.1);
vec2 fp=p-vec2(0.,-.92);
bg*=1.-.55*exp(-dot(fp*vec2(.85,2.7),fp*vec2(.85,2.7))*1.6);
vec3 col=bg;
if(hit>.5){
vec3 n=nrm(q);vec3 v=-rd;
vec3 RIM=normalize(vec3(.6,.25,-.65));
RIM.xz=ry*RIM.xz;RIM.yz=rx*RIM.yz;
vec3 L=normalize(vec3(-.55,.75,.5));
L.xz=ry*L.xz;L.yz=rx*L.yz;
float nl=dot(n,L);
float wrap=clamp((nl+.55)/1.55,0.,1.);
float sh=shadow(q+n*.02,L);
float dif=wrap*wrap*(.35+.65*sh);
vec3 body=u_c[1];vec3 lit=u_c[2];
vec3 dark=body*.07;
vec3 c=mix(dark,body,smoothstep(.12,.8,dif));
c=mix(c,lit,smoothstep(.45,1.,dif)*.75);
float bn=clamp(.5-.5*n.y,0.,1.);
c+=body*bn*bn*.3;
float nv=max(dot(n,v),0.);
float fr=pow(1.-nv,2.6);
c+=u_c[3]*fr*(.15+.7*smoothstep(-.3,.8,dot(n,RIM)));
float band=sin(q.y*9.+atan(q.z,q.x)*2.+u_time*.5);
float cc=pow(max(dot(reflect(-v,n),L),0.),60.)*1.1
+pow(max(dot(reflect(-v,n),RIM),0.),24.)*.25;
c+=mix(u_c[4],vec3(1.),.5)*cc*(.6+.4*band)*(.4+.6*sh);
c=mix(c*.12,envS(reflect(-v,n))*mix(body,lit,.22)*1.6,.78);
float sss=pow(clamp(1.-nl,0.,1.),2.)*(1.-fr)*.18;
c+=lit*sss*(1.-sh*.5);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
col=mix(bg,c,cov);
}else{
}
return col;}
void main(){
vec2 fc=gl_FragCoord.xy;
vec3 col=(px(fc+vec2(.375,.125))+px(fc-vec2(.375,.125))
+px(fc+vec2(-.125,.375))+px(fc+vec2(.125,-.375))
+px(fc+vec2(.0,.0))*2.)*.1667;
col=pow(col,vec3(.94));
col+=(h(fc+u_time)-.5)*.018;
gl_FragColor=vec4(col,1.);}`;
