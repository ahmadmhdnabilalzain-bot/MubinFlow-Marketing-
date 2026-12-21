#version 300 es
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m;
out vec4 o;
void main(){ vec2 q=gl_FragCoord.xy/u_res;
  float w=.5+.5*sin(q.x*6.+u_t)+.25*sin(q.y*5.-u_t*2.);
  o=vec4(mix(vec3(.12,.1,.09),vec3(.79,.5,.23),clamp(w*.6,0.,1.)),1.); }
