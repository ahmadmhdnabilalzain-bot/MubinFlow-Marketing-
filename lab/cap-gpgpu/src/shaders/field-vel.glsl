// Velocity pass: damped spring back to rest + pointer push and swipe.
// Underdamped on purpose: the field overshoots once, like a real spring.
uniform float uDt;
uniform float uK;        // spring stiffness
uniform float uC;        // damping
uniform vec2 uHalf;      // field half extents (local units)
uniform vec3 uPointer;   // local space
uniform vec3 uPointerVel;
uniform float uRadius;
uniform float uPush;
uniform float uLift;
uniform float uSwipe;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 d = texture2D(textureDisp, uv).xyz;
  vec3 v = texture2D(textureVel, uv).xyz;
  vec2 rest = (uv - 0.5) * 2.0 * uHalf;
  vec2 away = rest - uPointer.xy;
  float fall = exp(-dot(away, away) / (uRadius * uRadius));
  vec3 f = -uK * d - uC * v;
  f.xy += normalize(away + 1e-4) * uPush * fall;
  f.z += uLift * fall;
  f.xy += uPointerVel.xy * uSwipe * fall;
  gl_FragColor = vec4(v + f * uDt, 1.0);
}
