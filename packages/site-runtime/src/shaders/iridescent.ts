// Iridescent and holographic surfaces. They read the view angle (vN,
// vV), so on a mesh they shimmer as it turns; drawn flat they use a
// fake sphere and the pointer as the tilt.
import { defineShader } from "./types";

export const iridescent = defineShader({
  id: "iridescent", title: "Iridescent film", kind: "material",
  pointer: true, stillTime: 0,
  fallback: { stops: ["#7a5cff", "#35d0ba", "#ffb3d9", "#f6e27a"],
    angle: 125 },
  uniforms: {
    base: { type: "vec3", value: [0.06, 0.06, 0.1], note: "body colour" },
    shift: { type: "float", value: [1.3], min: 0, max: 4,
      note: "how fast hue turns with angle" },
    power: { type: "float", value: [1.8], min: 0.5, max: 5,
      note: "edge sharpness" },
    swirl: { type: "float", value: [0.35], min: 0, max: 1,
      note: "noise in the film thickness" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec3 n=normalize(vN+vec3((uPointer-.5)*.5*uMotion,0.));
float f=1.-clamp(dot(n,normalize(vV)),0.,1.);
float th=f*uShift+fbm(uv*3.+uTime*.05*uMotion)*uSwirl;
vec3 film=.5+.5*cos(6.28318*(th+vec3(0.,.33,.67)));
film=mix(vec3(dot(film,vec3(.33))),film,.55);
float k=pow(f,uPower);
vec3 c=mix(uBase,film,.12+.88*k);
c+=film*pow(f,uPower*2.)*.5;
return vec4(c,1.);}`,
});

export const holographic = defineShader({
  id: "holographic", title: "Holographic foil", kind: "material",
  pointer: true, stillTime: 0,
  fallback: { stops: ["#0f1030", "#7f5bff", "#4fe3d6", "#ff7fc8"],
    angle: 120 },
  uniforms: {
    tint: { type: "vec3", value: [0.1, 0.12, 0.2], note: "foil base" },
    bands: { type: "float", value: [9], min: 2, max: 30,
      note: "rainbow stripes" },
    scan: { type: "float", value: [0.18], min: 0, max: 0.6,
      note: "scan-line strength" },
    glitch: { type: "float", value: [0.4], min: 0, max: 1,
      note: "stripe jitter" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 tilt=(uPointer-.5)*uMotion;
float g=step(.985,hash(vec2(floor(uv.y*40.),floor(uTime*6.*uMotion))));
float x=uv.x+g*uGlitch*.08;
float ph=(x+uv.y)*uBands*.2+tilt.x*3.+tilt.y*2.+vN.x*1.5;
vec3 rb=.5+.5*cos(6.28318*(ph+vec3(0.,.33,.67)));
rb=mix(vec3(dot(rb,vec3(.33))),rb,.6);
float sc=1.-uScan*(.5+.5*sin(uv.y*uRes.y*1.2));
float fr=pow(1.-clamp(dot(normalize(vN),normalize(vV)),0.,1.),2.);
vec3 c=mix(uTint,rb,.3+.5*fr)*sc;
c+=vec3(.9)*smoothstep(.96,1.,sin(ph*2.))*.25;
return vec4(c,1.);}`,
});
