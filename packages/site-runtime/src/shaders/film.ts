// Grain and halftone: the print and film textures. Both are filters.
import { defineShader } from "./types";

export const grain = defineShader({
  id: "grain", title: "Film grain", kind: "filter",
  pointer: false, stillTime: 1,
  fallback: { stops: ["#1b1b22", "#c9a77c"], angle: 170 },
  uniforms: {
    amount: { type: "float", value: [0.09], min: 0, max: 0.4,
      note: "strength" },
    size: { type: "float", value: [1.6], min: 1, max: 4,
      note: "grain size in pixels" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec4 s=source(uv);
vec2 g=floor(gl_FragCoord.xy/uSize);
float n=hash(g+floor(uTime*24.*uMotion)*7.13)-.5;
float lum=dot(s.rgb,vec3(.299,.587,.114));
float k=uAmount*(1.-abs(lum-.5)*1.2);
return vec4(s.rgb+n*k*2.,1.);}`,
});

export const halftone = defineShader({
  id: "halftone", title: "Halftone", kind: "filter",
  pointer: false, stillTime: 0,
  fallback: { stops: ["#f3ece0", "#1a1a1a"], angle: 90 },
  uniforms: {
    cells: { type: "float", value: [70], min: 20, max: 200,
      note: "dots across the width" },
    angle: { type: "float", value: [0.45], min: 0, max: 1.57,
      note: "screen angle in radians" },
    ink: { type: "vec3", value: [0.1, 0.1, 0.14], note: "dot colour" },
    paper: { type: "vec3", value: [0.96, 0.93, 0.87], note: "paper" },
    colour: { type: "float", value: [0.0], min: 0, max: 1,
      note: "0 one ink, 1 keeps the picture colour" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 k=vec2(uRes.x/uRes.y,1.);
float ca=cos(uAngle),sa=sin(uAngle);
vec2 p=(uv*k)*uCells;p=mat2(ca,-sa,sa,ca)*p;
vec2 cell=floor(p)+.5;
vec2 back=mat2(ca,sa,-sa,ca)*(cell/uCells)/k;
vec4 s=source(clamp(back,0.,1.));
float lum=dot(s.rgb,vec3(.299,.587,.114));
float r=sqrt(1.-lum)*.72;
float d=length(fract(p)-.5);
float m=1.-smoothstep(r-.05,r+.05,d);
vec3 ink=mix(uInk,s.rgb*.8,uColour);
return vec4(mix(uPaper,ink,m),1.);}`,
});
