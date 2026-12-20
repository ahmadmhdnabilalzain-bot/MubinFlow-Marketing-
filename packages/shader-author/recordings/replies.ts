// The recorded stand-in replies (4sm, 4us: no model key before
// launch): written by hand to follow the prompt's contract, so the
// live run tests our path (parse, check, compile, render, judge) and
// not a model. The lattice brief's first reply is a flat colour on
// purpose, to show the render check refusing it and the second try.
import type { Recordings } from "../src/recorded";

const dunes = `Three dune ridges, haze drifting over them.
\`\`\`glsl
// pass: dunes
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
\`\`\`
`;

const shimmer = `Two passes: creases, then a glow read from the first.
\`\`\`glsl
// pass: field
vec3 shade(vec2 p){
  vec2 q=p*(1.5+u_density);
  float n=0.;
  for(int i=0;i<4;i++){
    float fi=float(i);
    q+=vec2(sin(q.y*1.3+u_a+fi*1.7),cos(q.x*1.1-u_a+fi*2.3))*.55;
    n+=abs(sin(q.x*1.2+q.y*.9+fi));
  }
  float v=pow(1.-clamp(n*.25,0.,1.),3.)*2.2;
  return vec3(clamp(v,0.,1.));
}
\`\`\`
\`\`\`glsl
// pass: glow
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
\`\`\`
`;

const flat = `A calm lattice colour.
\`\`\`glsl
// pass: lattice
vec3 shade(vec2 p){
  return ramp(.5+0.*u_cells*u_glow);
}
\`\`\`
`;

const lattice = `Octagon cells with a light pulse running outwards.
\`\`\`glsl
// pass: lattice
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
\`\`\`
`;

export const REPLIES: Recordings = {
  "dubai-dunes-haze": [dunes],
  "gold-souk-shimmer": [shimmer],
  "mashrabiya-light": [flat, lattice],
};
