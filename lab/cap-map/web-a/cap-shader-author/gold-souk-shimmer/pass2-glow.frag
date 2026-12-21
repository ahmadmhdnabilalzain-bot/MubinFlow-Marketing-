#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_i;
uniform vec3 u_c[5];
uniform float u_density;uniform float u_glow;
out vec4 o;
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
vec2 UV;
uniform highp sampler2D u_prev;
vec3 prev(vec2 q){return texture(u_prev,q).rgb;}
vec3 shade(vec2 p){
  float core=prev(UV).r;
  float g=0.;
  float r=.004+.02*u_glow;
  for(int i=0;i<8;i++){
    float an=float(i)*.7853982;
    vec2 d=vec2(cos(an)*u_res.y/u_res.x,sin(an))*r;
    g+=prev(UV+d).r+prev(UV-d*.5).r;
  }
  g/=16.;
  vec3 col=ramp(clamp(.12+core*.7+g*(.5+u_glow),0.,1.));
  col+=ramp(1.)*pow(core,4.)*.35*u_i;
  return col;
}

void main(){vec2 fc=gl_FragCoord.xy;UV=fc/u_res;
vec3 c=shade((fc*2.-u_res)/u_res.y);
c+=(hs(fc)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
