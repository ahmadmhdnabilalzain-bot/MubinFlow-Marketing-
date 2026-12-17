// Star portal: a rounded diamond frame with a four-point star cut out
// of it. The frame is filled with a live picture of its own: tall
// light columns that rise and fall, bright seams and a drifting grid,
// split into fringes of colour, with a glow that spills over the edge
// and round the star's points. u_c[0] is the ground, u_c[1] the cool
// column colour, u_c[2] the warm light, u_c[3] the grid, u_c[4] the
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
vec3 pic(vec2 p,float cx,float T,vec2 lean){
float colh=h1(cx*1.37);
float flow=fbm(vec2(cx*.17,T*.35+colh*6.));
float vy=p.y*.9+T*(.25+.4*colh)*(colh>.5?1.:-1.);
float streak=pow(.5+.5*sin(vy*7.+colh*30.
+fbm(vec2(cx*.3,vy*.8))*5.),3.);
float body=smoothstep(.2,.7,flow+.25*streak);
vec3 cool=mix(u_c[1],u_c[3],.5);
vec3 c=mix(u_c[0]*1.2,cool*.9,smoothstep(.2,.45,flow));
c=mix(c,u_c[2]*1.7,smoothstep(.36,.6,flow*.8+streak*.5)*(.35+.65*body));
c=mix(c,u_c[1]*.6+u_c[0],step(.78,colh)*.6);
c+=u_c[4]*pow(streak*body,4.)*1.2;
vec3 iri=.5+.5*cos(6.2832*(flow*1.3+streak*.4+vec3(0.,.18,.5)));
c=mix(c,c*(.4+1.2*iri)+u_c[4]*iri.bgr*.12,.32);
float hot=fbm(p*2.+vec2(T*.12,-T*.1)+lean);
c=mix(c,u_c[2]*1.5+u_c[4]*.4,smoothstep(.6,.88,hot)*.75);
vec2 gq=p+vec2(0.,T*.12);
float gl=smoothstep(.02,.0,abs(fract(gq.x*4.+gq.y*1.6)-.5)-.48)
+smoothstep(.02,.0,abs(fract(gq.y*5.)-.5)-.48);
c+=u_c[3]*gl*.35*body;
return c;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float asp=u_res.y/u_res.x;
p=(p-vec2(0.,asp>1.2?.2:0.))*(asp>1.2?.82:.72);
float T=u_time;
float fr=sdFrame(p);
float hole=sdStar(p);
float ring=max(fr,-hole);
vec2 lean=(u_mouse-.5)*.4;
float ca=.012,cx=floor((p.x+1.)*30.);
vec3 pc=vec3(pic(p+vec2(ca,ca*1.5),cx,T,lean).r,pic(p,cx,T,lean).g,
pic(p-vec2(ca,ca*1.5),cx,T,lean).b);
pc*=.6+.7*smoothstep(-.3,.25,ring);
vec3 col=u_c[0]*.8*(1.-.25*length(p));
float inRing=smoothstep(.004,-.004,ring);
float edgeIn=smoothstep(-.1,.0,ring);
col+=u_c[2]*exp(-max(ring,0.)*6.)*.12*(1.-inRing);
col=mix(col,pc*(.8+.5*edgeIn),inRing);
col+=mix(u_c[2],u_c[4],.5)*exp(-abs(hole)*14.)*.3;
col+=u_c[4]*smoothstep(.014,.0,abs(fr))*.45;
col+=u_c[4]*smoothstep(.012,.0,abs(hole))*.6;
col=1.-exp(-col*.95);
col=pow(col,vec3(1.08,1.12,1.2));
col+=(h(gl_FragCoord.xy+T)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
