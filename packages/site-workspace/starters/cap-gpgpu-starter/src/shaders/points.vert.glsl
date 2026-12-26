// Render pass: each point reads its own texel of the sim textures.
attribute vec2 aRef;
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform float uSize;     // world size of a point
uniform float uPx;       // pixels per world unit at distance 1
uniform float uOpacity;
varying vec4 vVel;
varying vec2 vRef;
varying float vFade;

void main() {
  vec3 p = texture2D(tPos, aRef).xyz;
  vVel = texture2D(tVel, aRef);
  vRef = aRef;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.0, uSize * uPx / -mv.z);
  vFade = uOpacity;
}
