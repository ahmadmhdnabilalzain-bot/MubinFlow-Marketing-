// Fluid-like gradient: four soft colour blobs that orbit and, when
// asked, lean toward the pointer. Cheap: no noise loop, so the phone
// tier needs no change beyond a smaller canvas.
import { defineShader } from "./types";

export const fluidGradient = defineShader({
  id: "fluid-gradient", title: "Fluid gradient", kind: "surface",
  pointer: true, stillTime: 2.0,
  fallback: { stops: ["#12306b", "#6a3df0", "#f2557f", "#ffb86b"],
    angle: 135 },
  uniforms: {
    a: { type: "vec3", value: [0.07, 0.19, 0.42], note: "blob one" },
    b: { type: "vec3", value: [0.42, 0.24, 0.94], note: "blob two" },
    c: { type: "vec3", value: [0.95, 0.33, 0.50], note: "blob three" },
    d: { type: "vec3", value: [1.0, 0.72, 0.42], note: "blob four" },
    speed: { type: "float", value: [0.35], min: 0, max: 2, note: "orbit" },
    soft: { type: "float", value: [2.4], min: 0.5, max: 6, note: "falloff" },
    pull: { type: "float", value: [0.25], min: 0, max: 1, note: "pointer" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 k=vec2(uRes.x/uRes.y,1.);vec2 p=uv*k;
float t=uTime*uSpeed*uMotion;
vec2 m=uPointer*k;
vec2 b1=vec2(.5+.3*sin(t),.5+.3*cos(t*1.3))*k;
vec2 b2=vec2(.5+.35*cos(t*.8+2.),.5+.3*sin(t*1.1+1.))*k;
vec2 b3=vec2(.5+.3*sin(t*1.2+4.),.5+.35*cos(t*.7+3.))*k;
vec2 b4=mix(vec2(.5+.25*cos(t*.9+5.),.5+.3*sin(t*1.4+2.))*k,m,uPull);
float w1=exp(-distance(p,b1)*uSoft),w2=exp(-distance(p,b2)*uSoft);
float w3=exp(-distance(p,b3)*uSoft),w4=exp(-distance(p,b4)*uSoft);
vec3 c=(uA*w1+uB*w2+uC*w3+uD*w4)/(w1+w2+w3+w4+1e-4);
c+=(hash(gl_FragCoord.xy)-.5)*.02;
return vec4(c,1.);}`,
});
