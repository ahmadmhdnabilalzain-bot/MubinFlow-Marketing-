// The GLSL every look shares (WebGL2 / GLSL ES 3.00). Uniforms: u_a
// loop angle (0..2pi over one loop; speed folded in, so whole multiples
// of it repeat with no seam), u_res px, u_s[12] the technique's sliders,
// u_n colour stops in play (1..7), u_g grain, u_e edge fade, u_m pointer
// (0..1), u_c[5] colours, u_b backdrop. `pal` runs the colours dark to
// light over the stops; `fl` is value noise that flows and closes.
/** One loop of a look, at speed 1: short enough to show in a second. */
export const LOOP_SECONDS = 8;
export const LOOK_SLOTS = 16;
export const LOOK_VERTEX = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;

const HEAD = `#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_s[${LOOK_SLOTS}];
uniform float u_n;uniform float u_g;uniform float u_e;uniform vec2 u_m;
uniform vec3 u_c[5];uniform vec3 u_b;
out vec4 o;
#define S(i) u_s[i]
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);
p=p*2.1+vec2(1.7,9.2);a*=.42;}return s/.8;}
float fl(vec2 q,vec2 d){float w=u_a/TAU;vec2 sd=vec2(S(10),S(11));
return mix(fb3(q-d*w+sd),fb3(q-d*(w-1.)+sd),w);}
float nz(float f){return clamp((f-.2)/.6,0.,1.);}
vec3 stop(int i){return i<5?u_c[i]:(i==5?u_c[3]:u_c[2]);}
vec3 pal(float t){int n=int(u_n+.5);if(n<2)return u_c[0];
float x=clamp(t,0.,1.)*float(n-1);int i=int(min(floor(x),float(n-2)));
return mix(stop(i),stop(i+1),smoothstep(0.,1.,x-float(i)));}
vec3 spl(float t,float k){return vec3(pal(t+k).r,pal(t).g,pal(t-k).b);}
float stp(float k){return mod(floor(u_a*k),floor(TAU*k));}
float rdg(float n){return 1.-abs(2.*n-1.);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
`;

const TAIL = `
void main(){vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y;
p+=(u_m-.5)*vec2(.18,-.18);
vec3 c=shade(p);
vec2 uv=gl_FragCoord.xy/u_res;
float ed=smoothstep(0.,.18,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
c=mix(c,u_b,(1.-ed)*u_e);
c+=(hs(gl_FragCoord.xy+vec2(cos(u_a),sin(u_a))*37.)-.5)*u_g*.16;
o=vec4(clamp(c,0.,1.),1.);}
`;

export const marketingLookFragment = (body: string): string =>
  HEAD + body + TAIL;
