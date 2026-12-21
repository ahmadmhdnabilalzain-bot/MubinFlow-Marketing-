// A radar scope: range rings, spokes, a sweep that turns once a loop
// and blips that light as it passes then fade. u_p is the centre and
// u_x the number of contacts (three to nine).
import { HEAD, TAU, clamp } from "./common";

const MAX_BLIPS = 9;
const rand = (i: number, k: number): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// The contacts are fixed, so their spots are worked out here once and
// sent as a uniform: x, y and the sweep angle that lights each one.
export function blipData(): Float32Array {
  const out = new Float32Array(MAX_BLIPS * 3);
  for (let i = 0; i < MAX_BLIPS; i++) {
    const a = rand(i, 1) * Math.PI * 2 - Math.PI, r = 0.12 + 0.5 * rand(i, 2);
    out.set([r * Math.cos(a), r * Math.sin(a), a], i * 3);
  }
  return out;
}
export const RADAR_UNIFORMS = { u_bl: blipData() };

export const blipCount = (x: number): number =>
  3 + Math.round(clamp(x, 0, 1) * (MAX_BLIPS - 3));

// How lit each contact is at a loop angle: 1 as the sweep passes it,
// fading after. Worked out once a frame here, not once a pixel there.
export function blipLit(phase: number, x: number): Float32Array {
  const d = blipData(), out = new Float32Array(MAX_BLIPS);
  for (let i = 0; i < blipCount(x); i++) {
    const since = (((phase - d[i * 3 + 2]!) % TAU) + TAU) % TAU;
    out[i] = Math.exp(-since * 1.1);
  }
  return out;
}

const BLIP_CODE = Array.from({ length: MAX_BLIPS }, (_, i) =>
  `{vec2 q=p-u_bl[${i}].xy;float dd=dot(q,q);\n` +
  `if(dd<.0144){float dist=sqrt(dd);\n` +
  `blip+=u_lit[${i}]*(1.-smoothstep(.007,.015,dist));\n` +
  `halo+=u_lit[${i}]*exp(-dist*45.);}}`).join("\n");

// A short polynomial atan2 (error under 0.0002 rad): the built-in is
// slow on software rasterisers and this is the only angle we need.
const AT2 = `float at2(float y,float x){
float ax=abs(x),ay=abs(y);
float m=min(ax,ay)/max(max(ax,ay),1e-6),s=m*m;
float r=((-.0464964749*s+.15931422)*s-.327622764)*s*m+m;
if(ay>ax)r=1.57079637-r;
if(x<0.)r=3.14159274-r;
return y<0.?-r:r;}
`;

const DECLARE = `uniform vec3 u_bl[${MAX_BLIPS}];
uniform float u_lit[${MAX_BLIPS}];
`;

export const RADAR_FRAGMENT = HEAD + DECLARE + AT2 + `
void main(){
vec2 p=(gl_FragCoord.xy-u_p*u_res)/min(u_res.x,u_res.y);
float r=length(p),ang=at2(p.y,p.x);
float rd=abs(fract(r/.1+.5)-.5)*.1;
float ring=1.-smoothstep(0.,.0035,rd);
float sd=abs(fract(ang/TAU*24.+.5)-.5)*r*TAU/24.;
float spoke=(1.-smoothstep(0.,.003,sd))*step(.05,r);
float d=mod(u_a-ang,TAU);
float disc=1.-smoothstep(.6,1.1,r);
float trail=exp(-d*1.8)*disc;
float line=exp(-d*70.)*disc;
float blip=0.,halo=0.;
`+BLIP_CODE+`
float lum=(ring*.2+spoke*.1)*(1.-smoothstep(.7,1.2,r))+trail*.5+line*.8;
vec3 col=ramp(lum*(.4+.6*u_i))+u_c[4]*(blip+halo*.3)*u_i;
o=vec4(col,1.);}
`;
