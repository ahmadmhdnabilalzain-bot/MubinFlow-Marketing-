// Live plasma / energy orb: a domain-warped energy field turning inside
// a glass sphere, bright filaments that crawl over it, a crisp glass
// rim, a soft core glow and a halo. u_c[0] is the ground, the rest are
// the energy ramp, the last is the filament colour. The pointer tilts
// the sphere.
export const ORB = `void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p-=(u_mouse-.5)*vec2(.18,.18);
float R=.7,r=length(p),t=u_time*.3;
vec3 g=u_c[0];
float z=sqrt(max(1.-(r*r)/(R*R),0.));
vec3 n=normalize(vec3(p/R,z));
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
float fil=.7*pow(v,7.)+.6*pow(v,18.)+.5*pow(v3,10.);
vec3 hot=pal(u_n-1.);
vec3 base=ramp(clamp(e*1.35-.1,0.,1.));
float fr=pow(1.-z,2.6);
vec3 core=mix(g*.25,base*.6,.3+.7*smoothstep(.0,.8,z));
core*=1.-.6*fr;
core+=hot*fil*(.6+1.1*z);
core+=mix(base,hot,.6)*exp(-pow(r/R*1.8,2.))*.55;
core+=mix(pal(1.),hot,.5)*pow(fr,1.6)*1.25;
float rim=smoothstep(.06,.0,abs(r-R*.995));
core+=vec3(1.)*rim*.55*(.5+.5*smoothstep(-.6,.8,n.y+n.x*.4));
core+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.45,.6,.65))),0.),40.)*.4;
float edge=smoothstep(R,R-.008,r);
float halo=exp(-max(r-R,0.)*4.2)*(1.-edge);
vec3 hc=mix(pal(1.),hot,.45);
float wob=.85+.15*sin(t*3.+atan(p.y,p.x)*3.+fbm(p*3.+t)*5.);
float an=atan(p.y,p.x);
float rays=pow(vn(vec2(cos(an),sin(an))*2.6+t*1.4),2.)
*exp(-max(r-R,0.)*2.6)*(1.-edge);
vec3 col=g*(.8+.2*(1.-length(p)*.4))+hc*halo*.75*wob+hot*rays*.3;
col=mix(col,core,edge);
col=1.-exp(-col*1.1);
col=pow(col,vec3(1.12));
col+=(h(gl_FragCoord.xy+t)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
