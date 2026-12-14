uniform sampler2D uDye;
uniform vec2 uTexel;
uniform float uTime, uGrain;
uniform vec3 uInk, uDeep, uSand;
varying vec2 vUv;

float lum(vec2 o) {
  return dot(texture2D(uDye, vUv + uTexel * o).rgb, vec3(0.30, 0.55, 0.15));
}

void main() {
  vec3 d = texture2D(uDye, vUv).rgb;
  // Dye as a thin glassy film: luminance is its height.
  float k = 5.0;
  vec3 n = normalize(vec3((lum(vec2(-1, 0)) - lum(vec2(1, 0))) * k,
                          (lum(vec2(0, -1)) - lum(vec2(0, 1))) * k, 1.0));
  vec3 L = normalize(vec3(-0.5, 0.6, 0.7));
  float spec = pow(max(dot(reflect(-L, n), vec3(0, 0, 1)), 0.0), 18.0);
  float rim = 1.0 - n.z;

  vec3 bg = mix(uInk, uDeep * 0.55, smoothstep(1.0, 0.0, vUv.y) * 0.8);
  float vig = smoothstep(1.25, 0.25, length(vUv - 0.5) * 1.4);
  bg *= 0.6 + 0.4 * vig;
  vec3 film = 1.0 - exp(-d * 2.1);
  float lit = min(1.0, lum(vec2(0)) * 3.0);
  vec3 c = bg + film + uSand * (spec * 0.35 + rim * 0.5) * lit;
  c = grain(c, gl_FragCoord.xy, uTime, uGrain);
  gl_FragColor = vec4(dither(c, gl_FragCoord.xy, uTime), 1.0);
}
