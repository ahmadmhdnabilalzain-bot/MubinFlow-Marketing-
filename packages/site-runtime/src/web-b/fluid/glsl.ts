// The shader sources for the stable-fluids steps (Stam, 1999): advect,
// splat, divergence, pressure (Jacobi), gradient subtract and a display
// pass. Each is a full-screen pass over a half-float target. Velocity
// is in grid cells per second; `uTexel` is one cell in uv units.
export const VERT = `varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

// Move a field along the velocity (semi-Lagrangian, so it cannot blow
// up) and let it fade a little.
export const ADVECT = `precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity,uSource;
uniform vec2 uTexel;uniform float uDt,uFade;
void main(){
vec2 v=texture2D(uVelocity,vUv).xy;
vec2 back=clamp(vUv-uDt*v*uTexel,vec2(0.),vec2(1.));
gl_FragColor=texture2D(uSource,back)/(1.+uFade*uDt);}`;

// Add a soft round push (velocity) or ink (dye) at a point.
export const SPLAT = `precision highp float;
varying vec2 vUv;
uniform sampler2D uBase;
uniform vec2 uPoint;uniform vec3 uValue;uniform float uAspect,uRadius;
void main(){
vec2 p=vUv-uPoint;p.x*=uAspect;
float w=exp(-dot(p,p)/uRadius);
gl_FragColor=vec4(texture2D(uBase,vUv).xyz+uValue*w,1.);}`;

// How much the flow spreads out of or into each cell. A wall reflects.
export const DIVERGENCE = `precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;uniform vec2 uTexel;
void main(){
vec2 c=texture2D(uVelocity,vUv).xy;
float l=texture2D(uVelocity,vUv-vec2(uTexel.x,0.)).x;
float r=texture2D(uVelocity,vUv+vec2(uTexel.x,0.)).x;
float b=texture2D(uVelocity,vUv-vec2(0.,uTexel.y)).y;
float t=texture2D(uVelocity,vUv+vec2(0.,uTexel.y)).y;
if(vUv.x-uTexel.x<0.)l=-c.x;
if(vUv.x+uTexel.x>1.)r=-c.x;
if(vUv.y-uTexel.y<0.)b=-c.y;
if(vUv.y+uTexel.y>1.)t=-c.y;
gl_FragColor=vec4(.5*(r-l+t-b),0.,0.,1.);}`;

// One Jacobi sweep toward the pressure that cancels the divergence.
export const PRESSURE = `precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure,uDivergence;uniform vec2 uTexel;
void main(){
float l=texture2D(uPressure,clamp(vUv-vec2(uTexel.x,0.),0.,1.)).x;
float r=texture2D(uPressure,clamp(vUv+vec2(uTexel.x,0.),0.,1.)).x;
float b=texture2D(uPressure,clamp(vUv-vec2(0.,uTexel.y),0.,1.)).x;
float t=texture2D(uPressure,clamp(vUv+vec2(0.,uTexel.y),0.,1.)).x;
float d=texture2D(uDivergence,vUv).x;
gl_FragColor=vec4((l+r+b+t-d)*.25,0.,0.,1.);}`;

// Take the pressure's slope out of the velocity: the flow now keeps
// its volume (it swirls instead of piling up).
export const PROJECT = `precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure,uVelocity;uniform vec2 uTexel;
void main(){
float l=texture2D(uPressure,clamp(vUv-vec2(uTexel.x,0.),0.,1.)).x;
float r=texture2D(uPressure,clamp(vUv+vec2(uTexel.x,0.),0.,1.)).x;
float b=texture2D(uPressure,clamp(vUv-vec2(0.,uTexel.y),0.,1.)).x;
float t=texture2D(uPressure,clamp(vUv+vec2(0.,uTexel.y),0.,1.)).x;
vec2 v=texture2D(uVelocity,vUv).xy-.5*vec2(r-l,t-b);
gl_FragColor=vec4(v,0.,1.);}`;

// Show the ink over a colour. `uInk` is the ink colour, `uBase` the
// section's own background, `uGain` how fast ink saturates.
export const DISPLAY = `precision highp float;
varying vec2 vUv;
uniform sampler2D uDye;uniform vec3 uInk,uBase;uniform float uGain;
void main(){
float k=1.-exp(-uGain*texture2D(uDye,vUv).x);
vec3 c=mix(uBase,uInk,k);
gl_FragColor=vec4(c,1.);}`;

// The order of one frame; a test reads it to prove no step is missing.
export const STEPS = ["advect-velocity", "splat", "divergence",
  "pressure", "project", "advect-dye"] as const;
export type StepName = typeof STEPS[number];
