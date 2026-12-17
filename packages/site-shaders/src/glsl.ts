// The GLSL every preset and effect shares (written for this package):
// precision, the uniforms, hashes, noise and the brand-colour helpers.
// Uniforms: u_time (s), u_res (px), u_n (colour count), u_c[6] (brand
// colours), u_mouse (0..1, y up), u_scroll (a page-scroll or drag
// offset, in whole cards).
export const MAX_COLOURS = 6;

export const VERTEX = `attribute vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;

export const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float u_time;uniform vec2 u_res;uniform float u_n;
uniform vec2 u_mouse;uniform float u_scroll;
uniform sampler2D u_tex;uniform float u_hasTex;
uniform vec3 u_c[${MAX_COLOURS}];
float h(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float h1(float x){return fract(sin(x*127.1+311.7)*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),
mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec3 ramp(float t){float x=clamp(t,0.,1.)*(u_n-1.);vec3 a=u_c[0];
for(int i=1;i<${MAX_COLOURS};i++){if(float(i)<u_n){
a=mix(a,u_c[i],clamp(x-float(i-1),0.,1.));}}return a;}
vec3 pal(float k){float m=mod(floor(k),u_n);vec3 a=u_c[0];
for(int i=1;i<${MAX_COLOURS};i++){if(float(i)==m)a=u_c[i];}return a;}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
`;
