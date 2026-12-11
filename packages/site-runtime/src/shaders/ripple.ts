// Ripple on pointer: a ring spreads from the last press (uPulse holds
// x, y and the time it started). With reduced motion the ring has no
// amplitude, so the picture stays still.
import { defineShader } from "./types";

export const ripple = defineShader({
  id: "ripple", title: "Pointer ripple", kind: "filter",
  pointer: true, stillTime: 0,
  fallback: { stops: ["#0c2a4d", "#2fa4c9", "#d9f2f0"], angle: 170 },
  uniforms: {
    amp: { type: "float", value: [0.018], min: 0, max: 0.08,
      note: "height of the wave" },
    freq: { type: "float", value: [38], min: 5, max: 90,
      note: "waves per screen" },
    speed: { type: "float", value: [0.9], min: 0.2, max: 3,
      note: "how fast the ring spreads" },
    decay: { type: "float", value: [2.6], min: 0.5, max: 8,
      note: "how fast it fades with distance and time" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 k=vec2(uRes.x/uRes.y,1.);
vec2 d=(uv-uPulse.xy)*k;float r=length(d);
float age=max(uTime-uPulse.z,0.);
float front=age*uSpeed;
float env=exp(-abs(r-front)*uFreq*.12)*exp(-age*uDecay*.5);
float w=sin((r-front)*uFreq)*env*uAmp*uMotion*step(0.,uPulse.z);
vec2 o=normalize(d+1e-5)*w/k;
vec4 s=source(uv+o);
s.rgb+=w*4.;
return vec4(s.rgb,1.);}`,
});
