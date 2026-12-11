// Chromatic and lens distortion. Both filter a picture: the one passed
// as `source`, or the built-in test picture when there is none.
import { defineShader } from "./types";

export const chromatic = defineShader({
  id: "chromatic", title: "Chromatic aberration", kind: "filter",
  pointer: true, stillTime: 0,
  fallback: { stops: ["#14284f", "#e9774a"], angle: 180 },
  uniforms: {
    amount: { type: "float", value: [0.012], min: 0, max: 0.05,
      note: "channel split" },
    radial: { type: "float", value: [1.0], min: 0, max: 1,
      note: "1 splits outward from the centre, 0 along one line" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 c=mix(vec2(.5),uPointer,.5);
vec2 d=mix(vec2(1.,0.),uv-c,uRadial);
vec2 o=d*uAmount*uMotion*(.4+length(uv-c));
float r=source(uv+o).r,g=source(uv).g,b=source(uv-o).b;
return vec4(r,g,b,1.);}`,
});

export const lens = defineShader({
  id: "lens", title: "Lens distortion", kind: "filter",
  pointer: true, stillTime: 0,
  fallback: { stops: ["#10213f", "#3b6fd4", "#f4a261"], angle: 150 },
  uniforms: {
    strength: { type: "float", value: [0.35], min: -1, max: 1,
      note: "positive bulges, negative pinches" },
    radius: { type: "float", value: [0.32], min: 0.05, max: 0.8,
      note: "size of the lens" },
  },
  glsl: `
vec4 shade(vec2 uv){
vec2 k=vec2(uRes.x/uRes.y,1.);
vec2 c=mix(vec2(.5),uPointer,uMotion);
vec2 d=(uv-c)*k;float l=length(d)/uRadius;
float f=1.-uStrength*(1.-smoothstep(0.,1.,l))*uMotion;
if(l>=1.)f=1.;
vec2 q=c+d/k*f;
float rim=smoothstep(.9,1.,l)*(1.-smoothstep(1.,1.04,l));
return source(q)+vec4(vec3(rim*.12),0.);}`,
});
