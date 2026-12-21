import type { ExtraShaderDef } from "../types";
import { COOL } from "../palette";

// A rounded frame whose edge glows, with rings that travel outward from
// it and one bright spot running round the perimeter.
export const PULSING_BORDER: ExtraShaderDef = {
  id: "frame-pulsing-border", name: "Frame pulsing border",
  family: "pulsing-border",
  about: "A glowing frame sending rings outward, a spark circling it.",
  colours: COOL, stillAt: 2,
  extra: { key: "rings", label: "Rings", min: 1, max: 6, step: 1,
    default: 3 },
  body: `float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;
return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 shade(vec2 p){vec2 b=vec2(u_res.x/u_res.y,1.)/u_scale-.22;
float d=rbox(p,b,.14);
float line=exp(-abs(d)*38.);
float w=.5+.5*cos(d*u_x*5.-u_a);
float halo=exp(-max(d,0.)*3.5)*exp(-max(-d,0.)*7.);
float a=atan(p.y,p.x);
float spot=pow(.5+.5*cos(a-u_a),7.)*exp(-abs(d)*22.);
vec3 c=u_c[0]*(1.-.25*length(p));
c+=ramp(.3+.5*w)*halo*w*.55*u_i;
c+=u_c[3]*line*.9*u_i;
c+=u_c[4]*spot*1.1*u_i;
return c;}`,
};
