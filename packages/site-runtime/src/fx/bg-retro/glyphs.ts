// Falling glyph columns. Each column has a whole number of laps per
// loop (one to three), a trail, and a bright head. The glyphs are 5 by
// 7 dot marks mirrored about the middle, redrawn six times a loop. u_x
// is how many columns are awake; u_cell the glyph size in pixels.
import { HEAD } from "./common";

export const GLYPH_FRAGMENT = HEAD + `
void main(){
vec2 fc=gl_FragCoord.xy;
vec2 id=floor(fc/u_cell),lc=fract(fc/u_cell);
float rows=ceil(u_res.y/u_cell);
float w=u_a/TAU;
float col=id.x;
float sp=1.+floor(hs(vec2(col,3.))*3.);
float T=rows+16.;
float head=fract(hs(vec2(col,5.))+sp*w)*T;
float d=mod(head-(rows-1.-id.y),T);
float L=8.+10.*hs(vec2(col,7.));
float live=step(hs(vec2(col,9.)),.3+.65*u_x);
float tr=d<L?pow(1.-d/L,1.6):0.;
float step6=mod(floor(w*6.+hs(id)*6.),6.);
float gid=floor(hs(id+step6*vec2(7.1,3.7))*24.);
vec2 g=floor((lc-.12)/.76*vec2(5.,7.));
g.x=min(g.x,4.-g.x);
float inside=step(.12,lc.x)*step(lc.x,.88)*step(.1,lc.y)*step(lc.y,.9);
float bit=step(.5,hs(vec2(g.x+gid*5.17,g.y+gid*1.93)))*inside;
float lum=(tr*bit+tr*.06)*live*(.45+.55*u_i);
vec3 c=ramp(lum);
c=mix(c,u_c[4],step(d,1.)*bit*live*u_i);
o=vec4(c,1.);}
`;
