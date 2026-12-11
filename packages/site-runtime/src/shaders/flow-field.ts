// Flow-field noise: domain-warped fractal noise that drifts like ink
// in water. Four noise layers feed one another; phone tier drops two
// octaves, which keeps the look and halves the cost.
import { defineShader } from "./types";

export const flowField = defineShader({
  id: "flow-field", title: "Flow-field noise", kind: "surface",
  pointer: false, stillTime: 4.0,
  fallback: { stops: ["#0b1d3a", "#2a5bd7", "#f08a4b"], angle: 160 },
  uniforms: {
    scale: { type: "float", value: [2.2], min: 0.5, max: 6, note: "zoom" },
    speed: { type: "float", value: [0.12], min: 0, max: 1, note: "drift" },
    warp: { type: "float", value: [1.4], min: 0, max: 3, note: "bend" },
    lines: { type: "float", value: [0.25], min: 0, max: 1, note: "ridges" },
    a: { type: "vec3", value: [0.04, 0.11, 0.23], note: "deep colour" },
    b: { type: "vec3", value: [0.16, 0.36, 0.84], note: "mid colour" },
    c: { type: "vec3", value: [0.94, 0.54, 0.29], note: "light colour" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*uScale;
float t=uTime*uSpeed*uMotion;
vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
vec2 r=vec2(fbm(p+uWarp*q+vec2(1.7,9.2)+.4*t),
fbm(p+uWarp*q+vec2(8.3,2.8)-.3*t));
float f=fbm(p+uWarp*r);
vec3 c=mix(uA,uB,clamp(f*1.7,0.,1.));
c=mix(c,uC,clamp(length(q)*.9,0.,1.)*.6);
c+=uLines*smoothstep(.96,1.,abs(sin(f*18.)))*(1.-f);
return vec4(c,1.);}`,
});
