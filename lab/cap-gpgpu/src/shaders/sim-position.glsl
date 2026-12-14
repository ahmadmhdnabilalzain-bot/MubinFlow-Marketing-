// Position pass: integrate velocity. w is free (unused).
uniform float uDt;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 p = texture2D(texturePosition, uv);
  vec4 v = texture2D(textureVelocity, uv);
  gl_FragColor = vec4(p.xyz + v.xyz * uDt, p.w);
}
