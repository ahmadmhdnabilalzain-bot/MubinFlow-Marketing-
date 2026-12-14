// GLSL for the strand ribbons and the glass gate pass.
export const strandVert = /* glsl */ `
uniform float uTime, uGate, uEnergy, uHalf, uAcross, uDir, uPortrait;
uniform float uWidth, uSnap, uSpan;
uniform vec2 uPtr, uRes;
attribute vec2 aUS;
attribute vec4 aA, aB, aC;
varying float vU, vSide, vW, vPh, vSp, vZ, vF;

vec3 flow(float x) {
  float s = aC.x;
  float yo = (s - .5) * .95;
  float yc = (s - .5) * 1.1 + uEnergy * (1. - uSnap) * (
    aA.x * sin(aA.y * x + aA.z + uTime * aA.w)
    + aB.x * sin(aB.y * x + aB.z + uTime * aB.w));
  float w = smoothstep(uGate - .45, uGate + .02, x);
  vec2 d = vec2(x, yc) - uPtr;
  yc += (1. - w) * .2 * exp(-dot(d, d) * 6.) * sign(d.y + 1e-4);
  return vec3(x, mix(yc, yo, w) * uAcross, aC.y * (1. - w) * .9);
}

vec4 clip(float x) {
  vec3 f = flow(x);
  vec3 a = vec3(f.x * uDir, f.y, f.z);
  vec3 b = vec3(f.y, -f.x, f.z);
  return projectionMatrix * viewMatrix * vec4(mix(a, b, uPortrait), 1.);
}

void main() {
  float x = mix(-uHalf * 1.14, uHalf * 1.14, aUS.x);
  vec4 c0 = clip(x);
  vec4 c1 = clip(x + .01);
  vec2 s0 = c0.xy / c0.w * uRes, s1 = c1.xy / c1.w * uRes;
  vec2 dir = normalize(s1 - s0 + vec2(1e-5));
  vec2 nrm = vec2(-dir.y, dir.x);
  gl_Position = c0 + vec4(nrm * aUS.y * uWidth / uRes * c0.w, 0., 0.);
  vU = aUS.x; vSide = aUS.y; vPh = aC.w; vSp = aC.z;
  vW = smoothstep(uGate - .45, uGate + .02, x);
  vZ = flow(x).z;
  vF = smoothstep(uGate - uSpan, uGate - uSpan + .6, x);
}`;

export const strandFrag = /* glsl */ `
precision highp float;
uniform float uTime, uPulse, uIntro;
varying float vU, vSide, vW, vPh, vSp, vZ, vF;

void main() {
  float edge = 1. - smoothstep(.4, 1., abs(vSide));
  float ph = fract(vU * 2.4 - uTime * (.05 + .07 * vSp) + vPh * 7.);
  float pk = exp(-ph * 13.) * smoothstep(0., .02, ph);
  float p2 = fract(vU * 1.3 - uTime * .085);
  float wave = exp(-p2 * 9.) * smoothstep(0., .02, p2);
  float b = mix(.27, .5, vW) + pk * mix(1., .45, vW)
    + vW * (wave * 1.15 + uPulse * .9);
  b *= 1. - .5 * smoothstep(0., .7, -vZ);
  b *= 1. - smoothstep(uIntro - .14, uIntro, vU * .92);
  float hot = clamp(pk * .6 + vW * .3 + wave * .6 + uPulse * vW, 0., 1.);
  vec3 col = mix(vec3(.31, .75, .64), vec3(.957, .965, .973), hot);
  gl_FragColor = vec4(col * b * edge * vF, 1.);
}`;

export const quadVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
