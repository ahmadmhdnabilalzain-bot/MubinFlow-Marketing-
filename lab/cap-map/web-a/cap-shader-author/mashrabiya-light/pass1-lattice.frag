#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_i;
uniform vec3 u_c[5];
uniform float u_cells;uniform float u_glow;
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
float star(vec2 q){
  q=abs(q);
  return max(max(q.x,q.y),(q.x+q.y)*.7071);
}
vec3 shade(vec2 p){
  vec2 g=p*u_cells*.8;
  vec2 id=floor(g);
  vec2 f=fract(g)-.5;
  float s=star(f);
  float edge=smoothstep(.04,.0,abs(s-.34));
  float rib=smoothstep(.035,.0,min(abs(f.x),abs(f.y)));
  float pulse=.5+.5*sin(length(id)*.9-u_a);
  float lit=pulse*pulse;
  float dust=fbm(g*1.3+lp(.5))*.35;
  float t=.1+.55*(edge+.6*rib)*(.4+u_glow*lit*1.6)+dust*.4;
  vec3 col=ramp(t);
  col+=ramp(.95)*smoothstep(.3,.0,s)*lit*u_glow*.35;
  return col*u_i;
}

void main(){vec2 fc=gl_FragCoord.xy;UV=fc/u_res;
vec3 c=shade((fc*2.-u_res)/u_res.y);
c+=(hs(fc)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
