// Displacement pass: integrate the spring velocity.
uniform float uDt;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 d = texture2D(textureDisp, uv).xyz;
  vec3 v = texture2D(textureVel, uv).xyz;
  gl_FragColor = vec4(d + v * uDt, 1.0);
}
