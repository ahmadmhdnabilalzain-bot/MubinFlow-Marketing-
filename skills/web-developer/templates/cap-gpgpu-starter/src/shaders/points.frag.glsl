// Soft round point. Colour: a tone ramp (shapes) or an image (screen).
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;
uniform vec3 uHot;
uniform sampler2D tColor;
uniform float uUseImage;
varying vec4 vVel;
varying vec2 vRef;
varying float vFade;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = dot(c, c) * 4.0;
  // Image mode keeps the square: points tile into pixels.
  if (r > 1.0 && uUseImage < 0.5) discard;
  float t = vVel.w;
  vec3 ramp = t < 0.5 ? mix(uColA, uColB, t * 2.0)
    : mix(uColB, uColC, t * 2.0 - 1.0);
  float speed = clamp(length(vVel.xyz) * 0.35, 0.0, 1.0);
  vec3 col = mix(ramp, uHot, speed * 0.7);
  vec3 img = texture2D(tColor, vRef).rgb;
  col = mix(col, img, uUseImage);
  float soft = mix(1.0 - smoothstep(0.35, 1.0, r), 1.0, uUseImage);
  gl_FragColor = vec4(col, soft * vFade);
}
