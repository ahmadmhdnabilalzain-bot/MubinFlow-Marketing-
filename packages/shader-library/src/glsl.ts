// The GLSL every shader in the library shares (written for this
// package): WebGL2 / GLSL ES 3.00, the uniforms, noise, the colour ramp.
// Uniforms: u_a loop angle (0..2pi over LOOP_SECONDS, so anything built
// from whole multiples of it repeats with no seam), u_res (px),
// u_c[5] colours, u_speed folded into u_a, u_scale, u_i intensity,
// u_x the shader's own slider, u_p the pointer (xy in the shader's own
// space, z the strength; z is 0 unless a block asked for a pointer, and
// then the picture is the same as before).
export const LOOP_SECONDS = 12;
export const COLOUR_COUNT = 5;

export const VERTEX = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;

const HEAD = `#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_scale;
uniform float u_i;uniform float u_x;uniform vec3 u_c[${COLOUR_COUNT}];
uniform vec3 u_p;
out vec4 o;
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float hp(vec2 i,float P){return hs(vec2(mod(i.x,P),i.y));}
float vp(vec2 s,float P){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hp(i,P),hp(i+vec2(1,0),P),f.x),
mix(hp(i+vec2(0,1),P),hp(i+vec2(1,1),P),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
float fl(vec2 q,vec2 d){float w=u_a/TAU;
return mix(fbm(q-d*w),fbm(q-d*(w-1.)),w);}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
`;

const TAIL = `
void main(){vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y/u_scale;
vec2 d=p-u_p.xy;float f=u_p.z*exp(-dot(d,d)*1.8);
p+=d*f*.3;
vec3 c=shade(p);
c+=f*.08*u_i*(c+.15);
c+=(hs(gl_FragCoord.xy)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
`;

export const marketingFragment = (body: string): string =>
  HEAD + body + TAIL;
