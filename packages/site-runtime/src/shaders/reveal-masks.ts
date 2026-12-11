// Dissolve and reveal masks. Output is premultiplied, so a canvas laid
// over the page shows the picture where the mask is open and the page
// where it is closed. `progress` runs 0 (closed) to 1 (open); the page
// script drives it from scroll or from a click.
import { defineShader } from "./types";

export const dissolve = defineShader({
  id: "dissolve", title: "Noise dissolve", kind: "mask",
  pointer: false, stillTime: 0,
  fallback: { stops: ["#1b2a4a", "#f0a060"], angle: 180 },
  uniforms: {
    progress: { type: "float", value: [0.5], min: 0, max: 1,
      note: "0 closed, 1 open" },
    edge: { type: "float", value: [0.06], min: 0.005, max: 0.3,
      note: "width of the glowing rim" },
    scale: { type: "float", value: [5], min: 1, max: 20,
      note: "size of the noise blobs" },
    glow: { type: "vec3", value: [1.0, 0.62, 0.22], note: "rim colour" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 p=uv*vec2(uRes.x/uRes.y,1.)*uScale;
float n=fbm(p);
float t=uProgress*(1.+uEdge*2.)-uEdge;
float m=smoothstep(t,t+.01,n+.0);m=1.-m;
float rim=smoothstep(t-uEdge,t,n)*(1.-smoothstep(t,t+uEdge,n));
vec3 c=source(uv).rgb+uGlow*rim*1.2;
float a=clamp(m+rim,0.,1.);
return vec4(c*a,a);}`,
});

export const wipe = defineShader({
  id: "wipe", title: "Directional reveal", kind: "mask",
  pointer: false, stillTime: 0,
  fallback: { stops: ["#101a33", "#c9d6ff"], angle: 90 },
  uniforms: {
    progress: { type: "float", value: [0.5], min: 0, max: 1,
      note: "0 closed, 1 open" },
    angle: { type: "float", value: [0.2], min: -1.57, max: 1.57,
      note: "tilt of the edge in radians" },
    soft: { type: "float", value: [0.12], min: 0.001, max: 0.5,
      note: "softness of the edge" },
    rough: { type: "float", value: [0.08], min: 0, max: 0.3,
      note: "noise in the edge" },
  },
  glsl: `
vec4 shade(vec2 uv){
float x=mix(uv.x,1.-uv.x,uRtl);
float ca=cos(uAngle),sa=sin(uAngle);
float d=(x-.5)*ca+(uv.y-.5)*sa+.5;
d+=(fbm(uv*6.)-.4)*uRough;
float t=uProgress*(1.+uSoft*2.)-uSoft;
float a=1.-smoothstep(t,t+uSoft,d);
return vec4(source(uv).rgb*a,a);}`,
});
