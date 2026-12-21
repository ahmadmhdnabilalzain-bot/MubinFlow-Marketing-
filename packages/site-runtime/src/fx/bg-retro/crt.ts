// A phosphor screen: barrel glass, scanlines, an RGB dot mask, a bar
// that rolls once a loop, a slight shake and a three-beat flicker. u_x
// bends the glass; u_cell is the scanline pitch in pixels.
import { HEAD } from "./common";

export const CRT_FRAGMENT = HEAD + `
void main(){
vec2 c=(gl_FragCoord.xy/u_res)*2.-1.;
c*=1.+(.04+.16*u_x)*vec2(c.y*c.y,c.x*c.x);
float edge=step(abs(c.x),1.)*step(abs(c.y),1.);
vec2 q=c*.5+.5;
float w=u_a/TAU;
float bar=exp(-fract(q.y+w)*9.);
q.x+=.0025*sin(q.y*40.+2.*u_a)*(.4+bar);
float f=.5+.2*sin(q.x*6.+u_a)+.2*sin(q.y*4.-2.*u_a+q.x*3.)
+.1*sin((q.x+q.y)*9.+3.*u_a);
float g=max(step(.965,fract(q.x*12.)),step(.965,fract(q.y*7.)));
float scan=.72+.28*cos(gl_FragCoord.y/u_cell*TAU);
float t=floor(mod(gl_FragCoord.x/(u_cell/3.),3.));
vec3 mask=.7+.3*vec3(step(abs(t),.5),step(abs(t-1.),.5),step(abs(t-2.),.5));
float flick=.96+.04*sin(3.*u_a);
float vig=1.-.28*dot(c,c);
float lum=(f*.55+g*.3+bar*.25)*(.35+.65*u_i);
o=vec4(ramp(lum)*scan*mask*flick*vig*edge,1.);}
`;
