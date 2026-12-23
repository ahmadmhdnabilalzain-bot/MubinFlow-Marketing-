// Lane shader-b: what its techniques share. A technique writes
// `vec3 look(vec2 p)`; the wrapper mirrors it for right-to-left pages
// and dithers it so that dark gradients never band.
import { piece } from "../piece";
import type { MarketingTechnique } from "../types";

export const KIT = `#define T u_a
#define BG u_b
#define A u_c[1]
#define B u_c[2]
#define C u_c[3]
#define LP (u_a/TAU)
#define PX (2./u_res.y)
float sat(float x){return clamp(x,0.,1.);}
float ink(float d){return 1.-smoothstep(-PX,PX,d);}
float soft(float d,float w){return 1.-smoothstep(-w,w,d);}
vec2 h2(vec2 s){return vec2(hs(s),hs(s+17.3));}
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;
return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,v=b-a;
return length(q-v*sat(dot(q,v)/dot(v,v)));}
float ln(vec2 p,float r){return fbm(p+lp(r));}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.,id=0.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),
o=h2(i+g);o=.5+.35*sin(T+TAU*o);float d=length(g+o-f);
if(d<a){b=a;a=d;id=hs(i+g+3.1);}else if(d<b)b=d;}
return vec3(a,b,id);}
vec3 ball(vec2 q,float r,vec3 base,vec3 key,vec3 l){
float z=sqrt(max(r*r-dot(q,q),0.))/r;
vec3 n=normalize(vec3(q/r,z));
float d=max(dot(n,l),0.);vec3 h=normalize(l+vec3(0,0,1));
float s=pow(max(dot(n,h),0.),60.),f=pow(1.-z,3.);
return base*(.18+.82*d)+key*(s*.9+f*.35);}
`;

const WRAP = `
vec3 shade(vec2 p){if(S(12)>.5)p.x=-p.x;vec3 c=look(p);
return c+(hs(gl_FragCoord.xy+7.)-.5)/160.;}`;

export type Family = "light" | "glass" | "fabric" | "water"
  | "particles";
export type Slider = [string, number, number, number];
export type OwnLook = {
  id: string; family: Family; name: string; about: string;
  use: string; avoid: string;
  /** Backdrop first, then the colours the body reads as A, B, C. */
  colours: string[]; colourLabels: string[];
  sliders: Slider[]; mood: string[]; body: string; stillAt?: number;
};

type Head = Omit<OwnLook, "colours" | "colourLabels" | "sliders"
  | "mood"> & { col: string; names: string; dials: string;
  mood: string };

/** Compact form: "#000,#fff", "Back,Ink", "Size:0.5:2:1|…". */
export const own = (h: Head): OwnLook => ({ id: h.id, family: h.family,
  name: h.name, about: h.about, use: h.use, avoid: h.avoid,
  colours: h.col.split(" "), colourLabels: h.names.split(","),
  sliders: h.dials.split("|").map((d) => {
    const [l, a, b, c] = d.split(":");
    return [l!, Number(a), Number(b), Number(c)] as Slider; }),
  mood: h.mood.split(" "), body: h.body,
  ...(h.stillAt === undefined ? {} : { stillAt: h.stillAt }) });

export const techniqueOf = (o: OwnLook): MarketingTechnique => piece({
  id: o.id, name: o.name, about: o.about,
  labels: o.sliders.map((s) => s[0]), colours: o.colours,
  colourLabels: o.colourLabels, backdrop: 0,
  fallback: o.sliders.map((s) => s[3]), stillAt: o.stillAt ?? 2,
  body: `${KIT}${o.body}${WRAP}` });
