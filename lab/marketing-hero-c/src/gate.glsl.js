// Fullscreen pass: glass gate refraction, bloom from the mip chain,
// vignette and dither. Scene colours are drawn in display space.
export const gateFrag = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uAsp, uGate, uDir, uPortrait, uTime, uPulse, uGlow, uStamp;
uniform float uScroll, uIntro, uFlare, uSlab;
varying vec2 vUv;

vec2 toFlow(vec2 p) {
  return mix(vec2(p.x * uDir, p.y), vec2(-p.y, p.x), uPortrait);
}
float box(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
float gate(vec2 q) {
  vec2 d = q - vec2(uGate, 0.);
  float a = .05;
  d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
  return box(d, vec2(.115, uSlab), .1);
}
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.));
}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 p = (vUv - .5) * vec2(uAsp, 1.) * 2.;
  vec2 q = toFlow(p);
  float d = gate(q);
  float e = .004;
  vec2 n = normalize(vec2(
    gate(q + vec2(e, 0.)) - gate(q - vec2(e, 0.)),
    gate(q + vec2(0., e)) - gate(q - vec2(0., e))) + 1e-6);
  vec2 nw = mix(vec2(n.x * uDir, n.y), vec2(n.y, -n.x), uPortrait);
  float gin = smoothstep(.3, .85, uIntro);
  float inside = (1. - smoothstep(-.004, .004, d)) * gin;
  float depth = clamp(-d / .115, 0., 1.);
  float k = pow(1. - depth, 2.) * .11 * inside;
  vec2 off = -nw * k / vec2(uAsp * 2., 2.);
  vec3 c;
  c.r = texture2D(tScene, vUv + off * 1.06).r;
  c.g = texture2D(tScene, vUv + off).g;
  c.b = texture2D(tScene, vUv + off * .94).b;
  vec3 fr = textureLod(tScene, vUv + off * 1.1, 2.4).rgb;
  c = mix(c, fr, smoothstep(.55, 0., depth) * inside * .55);

  vec3 bl = vec3(0.);
  vec2 px = 14. / uRes;
  bl += textureLod(tScene, vUv, 4.).rgb * .5;
  bl += textureLod(tScene, vUv + px, 3.).rgb * .15;
  bl += textureLod(tScene, vUv - px, 3.).rgb * .15;
  bl += textureLod(tScene, vUv + vec2(px.x, -px.y), 3.).rgb * .15;
  bl += textureLod(tScene, vUv - vec2(px.x, -px.y), 3.).rgb * .15;
  bl += textureLod(tScene, vUv, 6.).rgb * .6;
  c += bl * (.42 + .4 * uGlow + .5 * uPulse + 1.9 * uFlare);

  vec3 mint = vec3(.31, .75, .64), paper = vec3(.957, .965, .973);
  float rim = pow(1. - depth, 3.) * inside;
  vec2 g = q - vec2(uGate, 0.);
  float sweep = sin(uTime * .35) * .18 + uScroll * .35 - .1;
  float band = exp(-pow((dot(g, vec2(.78, .62)) - sweep) / .045, 2.));
  c = mix(c, c * .86 + vec3(.012, .04, .034), inside);
  float ol = smoothstep(.008, .0, abs(d + .004)) * gin;
  c += paper * rim * (.4 + 1.2 * uFlare);
  c += paper * band * .2 * inside + paper * ol * .4;
  float halo = .05 + .08 * uGlow + .1 * uPulse + .5 * uFlare;
  c += mint * exp(-max(d, 0.) * 11.) * halo * gin;
  float rg = length(g) - (1. - uFlare) * 1.6;
  c += mint * exp(-pow(rg / .06, 2.)) * uFlare * .7;

  vec2 ctr = mix(vec2(uGate * uDir, 0.), vec2(0., -uGate), uPortrait);
  vec2 s = (p - ctr) * 11.;
  float tk = min(seg(s, vec2(-.9, .05), vec2(-.3, -.6)),
    seg(s, vec2(-.3, -.6), vec2(1., .85)));
  c += mint * smoothstep(.11, .04, tk) * uStamp * inside * 1.15;
  c += mint * exp(-tk * 7.) * uStamp * inside * .25;

  vec3 bg = vec3(.063, .082, .11);
  bg += mint * exp(-length(q - vec2(uGate, 0.)) * 1.7) * .035;
  float vig = smoothstep(1.7, .3, length(p * vec2(.75, 1.)));
  vec3 col = bg + (1. - exp(-c * 1.35)) * (.55 + .45 * vig);
  col += (hash(vUv * uRes + fract(uTime)) - .5) * .018;
  gl_FragColor = vec4(col, 1.);
}`;
