#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_i;
uniform vec3 u_c[5];
uniform float u_drift;uniform float u_haze;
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
float dune(float x,float k,float ph,float amp){
  return amp*sin(x*k+ph)+.35*amp*sin(x*k*2.3+ph*1.7);
}
vec3 shade(vec2 p){
  vec2 w=lp(.6*u_drift);
  float x=p.x*.9;
  vec3 col=ramp(.62+.3*smoothstep(-.2,1.,p.y));
  col+=ramp(.95)*exp(-5.*length(p-vec2(.45,.28)))*.5;
  for(int k=0;k<3;k++){
    float fk=float(k);
    float h=-.15-.28*fk+dune(x+w.x*.3*(fk+1.),1.6+fk*.7,fk*2.1,.12);
    h+=.05*fbm(vec2(x*2.+fk*3.,fk)+w);
    float m=smoothstep(.012,-.012,p.y-h);
    float lit=clamp((h-p.y)*5.,0.,1.);
    col=mix(col,ramp(.18+.2*fk+.25*lit),m);
  }
  float haze=fbm(p*vec2(1.4,2.6)+lp(.8*u_drift));
  col=mix(col,ramp(.85),u_haze*haze*smoothstep(.6,-.8,p.y)*.6);
  return col*u_i;
}

void main(){vec2 fc=gl_FragCoord.xy;UV=fc/u_res;
vec3 c=shade((fc*2.-u_res)/u_res.y);
c+=(hs(fc)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
