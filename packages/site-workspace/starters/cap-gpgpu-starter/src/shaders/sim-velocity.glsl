// Velocity pass: spring to a morphing target, curl noise, pointer push.
// .w carries the particle tone (0..1) so the render pass needs no
// second lookup. tFrom/tTo hold rgb = position, a = tone.
uniform sampler2D tFrom;
uniform sampler2D tTo;
uniform sampler2D tSeed;
uniform float uMix;     // morph progress 0..1, staggered per particle
uniform float uTime;
uniform float uDt;
uniform float uSpring;  // pull towards the target
uniform float uDrag;    // exponential damping
uniform float uNoise;   // curl force while holding a shape
uniform float uTravel;  // extra curl force mid-morph
uniform float uFreq;
uniform vec3 uScale;    // fits targets to the camera
uniform vec3 uOffset;   // and moves them clear of the copy
uniform vec3 uPointer;
uniform float uPush;
uniform float uRadius;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 p = texture2D(texturePosition, uv).xyz;
  vec4 v = texture2D(textureVelocity, uv);
  float seed = texture2D(tSeed, uv).x;
  float m = smoothstep(seed * 0.45, seed * 0.45 + 0.55, uMix);
  vec4 a = texture2D(tFrom, uv);
  vec4 b = texture2D(tTo, uv);
  vec3 target = mix(a.xyz, b.xyz, m) * uScale + uOffset;
  float travel = 4.0 * m * (1.0 - m);
  vec3 f = (target - p) * uSpring;
  f += curl(p * uFreq + vec3(0.0, 0.0, uTime * 0.12))
    * (uNoise + uTravel * travel);
  vec3 d = p - uPointer;
  f += d * uPush * exp(-dot(d, d) / (uRadius * uRadius));
  vec3 vel = (v.xyz + f * uDt) * exp(-uDrag * uDt);
  gl_FragColor = vec4(vel, mix(a.w, b.w, m));
}
