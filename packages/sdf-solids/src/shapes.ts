// The seven signed-distance shapes, each `float shp(vec3 p)` about the
// origin and inside a sphere of radius about 1. Every one returns a
// distance that never overstates (the march steps by it), so the
// shapes that stretch space scale it down.
import type { ShapeId } from "./types";

export const SHAPE_GLSL: Record<ShapeId, string> = {
  sphere: `float shp(vec3 p){return length(p)-.85;}`,

  torus: `float shp(vec3 p){
return length(vec2(length(p.xz)-.62,p.y))-.27;}`,

  // An octahedron with a flat table cut off the top and the girdle
  // corners chamfered: flat facets that catch light and bend rays.
  gem: `float shp(vec3 p){
vec3 a=abs(p);
float oct=(a.x+a.y+a.z-1.05)*.57735;
float table=p.y-.42;
float girdle=(a.x+a.z)*.7071-.78;
return max(max(oct,table),girdle);}`,

  // Four spheres on slow orbits, melted together.
  blob: `float smin(float a,float b,float k){
float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float shp(vec3 p){float t=u_t*.8;
vec3 o1=vec3(.36*sin(t),.3*cos(t*1.3),.2*sin(t*.7));
vec3 o2=vec3(-.34*cos(t*.9),-.28*sin(t),.24*cos(t*1.1));
vec3 o3=vec3(.12*sin(t*1.7),.42*cos(t*.6),-.3*sin(t*.8));
float d=length(p-o1)-.5;
d=smin(d,length(p-o2)-.46,.5);
d=smin(d,length(p-o3)-.4,.5);
return smin(d,length(p)-.42,.5);}`,

  // A five-point star, folded into one fifth of a turn, then given
  // thickness and a rounded edge.
  star: `float star2(vec2 p,float R,float r){
float sec=TAU/5.;
float a=atan(p.x,p.y);
a=mod(a+sec*.5,sec)-sec*.5;
vec2 q=length(p)*vec2(sin(abs(a)),cos(a));
vec2 tip=vec2(0.,R);
vec2 e=r*vec2(sin(sec*.5),cos(sec*.5))-tip;
vec2 w=q-tip;
float h=clamp(dot(w,e)/dot(e,e),0.,1.);
return length(w-e*h)*sign(e.x*w.y-e.y*w.x);}
float shp(vec3 p){
float d=star2(p.xy,.88,.4);
vec2 w=vec2(d,abs(p.z)-.14);
return min(max(w.x,w.y),0.)+length(max(w,0.))-.06;}`,

  // One chain link: a stadium ring, its tube round.
  link: `float shp(vec3 p){
vec2 q=vec2(max(abs(p.y)-.36,0.),p.x);
return length(vec2(length(q)-.42,p.z))-.16;}`,

  // A flat band, twisted along its length and gently waved.
  ribbon: `float shp(vec3 p){
p.z+=.1*sin(p.x*2.6);
float a=p.x*1.9+.4;float c=cos(a),s=sin(a);
p.yz=mat2(c,-s,s,c)*p.yz;
vec3 d=abs(p)-vec3(1.,.32,.02);
float b=length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);
return (b-.015)*.55;}`,
};

// The three bends of space, applied to the point before the shape sees
// it: twist about the up axis, bend about the front axis, taper along
// the up axis (a negative taper narrows the top).
export const WARP_GLSL = `vec3 warp(vec3 q){
float c=cos(u_twist*q.y),s=sin(u_twist*q.y);
q.xz=mat2(c,-s,s,c)*q.xz;
c=cos(u_bend*q.x);s=sin(u_bend*q.x);
q.xy=mat2(c,-s,s,c)*q.xy;
q.xz/=max(1.+u_taper*q.y,.25);
return q;}
float lipschitz(){
return 1./(1.+.8*abs(u_twist)+.6*abs(u_bend)+.8*abs(u_taper));}`;
