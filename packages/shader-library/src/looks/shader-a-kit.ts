// GLSL shared by lane shader-a's looks, joined round each body. A, B and
// C are the three tones, u_b the backdrop, T the loop 0..1: movement
// uses whole turns of T or u_a, so the loop closes. A body writes
// scene(p); the tail keeps the side the words sit on calm.
export const KIT_A = `
#define A u_c[0]
#define B u_c[1]
#define C u_c[2]
#define T (u_a/TAU)
#define sat(x) clamp(x,0.,1.)
float px(){return 2./u_res.y;}
float fill(float d){return 1.-smoothstep(-px(),px(),d);}
float ln(float d,float w){return fill(abs(d)-w);}
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;
return length(max(d,0.))+min(max(d.x,d.y),0.);}
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;
return length(q-e*sat(dot(q,e)/dot(e,e)));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);
q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+19.19));}
float asp(){return u_res.x/u_res.y;}
float side(){return S(12)<.5?1.:-1.;}
vec2 stage(vec2 p){float a=asp();
if(a>1.1){p.x-=side()*a*.42;return p;}
p.y+=.34;return p*max(1.25,1.05/a);}
vec3 bgg(vec2 p){vec3 c=u_b;
vec2 a=p-vec2(-.5,.7),b=p-vec2(.9,-.6);
c+=A*.07*exp(-dot(a,a)*.9)+B*.06*exp(-dot(b,b)*1.3);
return c+(h21(gl_FragCoord.xy)-.5)/160.;}
vec3 envl(vec3 r){vec3 c=mix(u_b,u_b+.14*A,sat(r.y*.5+.5));
c+=A*smoothstep(.55,.95,dot(r,normalize(vec3(-.6,.7,.4))));
c+=B*.8*smoothstep(.7,.98,dot(r,normalize(vec3(.8,.1,.3))));
c+=C*.6*smoothstep(.6,.99,dot(r,normalize(vec3(.1,-.5,-.6))));
return c;}
vec3 lit(vec3 n,vec3 rd,vec3 base,float sh){
vec3 l=normalize(vec3(-.55,.75,.55));
float d=sat(dot(n,l)),w=.5+.5*n.y;
float s=pow(sat(dot(reflect(rd,n),l)),24.);
float rim=pow(1.-sat(-dot(n,rd)),3.);
return base*(.16+.22*w+.85*d*sh)+A*s*.55*sh+B*rim*.4;}
vec3 ray(vec2 p,vec3 ro,vec3 ta,float f){vec3 w=normalize(ta-ro);
vec3 u=normalize(cross(w,vec3(0,1,0)));vec3 v=cross(u,w);
return normalize(p.x*u+p.y*v+f*w);}
float sbox(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;
return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
float tor(vec3 p,float R,float r){
return length(vec2(length(p.xz)-R,p.y))-r;}
#define MARCH(ro,rd,t,hit,far,n) t=0.;hit=false;\\
for(int i=0;i<n;i++){float d=map(ro+rd*t);\\
if(d<.0015*(1.+t)){hit=true;break;}t+=d*.8;if(t>far)break;}
#define NRM(q,n) {vec2 e=vec2(.002,0.);n=normalize(vec3(\\
map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),\\
map(q+e.yyx)-map(q-e.yyx)));}
`;

export const TAIL_A = `
vec3 shade(vec2 p){vec3 c=scene(p);
float k=asp()>1.1?-p.x*side()/asp():p.y-.15;
float v=smoothstep(-.35,.6,k)*S(4);
return mix(c,u_b+(h21(gl_FragCoord.xy)-.5)/160.,v);}
`;
