import type { ExtraShaderDef } from "../types";
import { NIGHT } from "../palette";

// Slanted panels, each its own shade, that swap through the palette
// and blend softly into the next one.
export const COLOUR_PANELS: ExtraShaderDef = {
  id: "slide-colour-panels", name: "Slide colour panels",
  family: "colour-panels",
  about: "Slanted bands of colour that slide and trade shades.",
  colours: NIGHT, stillAt: 2,
  extra: { key: "panels", label: "Panels", min: 3, max: 9, step: 1,
    default: 6 },
  body: `vec3 shade(vec2 p){vec2 q=rot(.5)*p;
float x=q.x*u_x*.45+.8*sin(u_a);
float id=floor(x);float f=fract(x);
float yy=q.y*.8;
float a=.5+.5*sin(id*2.1+u_a+yy);
float b=.5+.5*sin((id+1.)*2.1+u_a+yy);
float v=mix(a,b,smoothstep(.82,1.,f));
v+=(vn(p*38.)-.5)*.05;
vec3 c=ramp(.04+.9*v*(.4+.6*u_i));
c+=u_c[4]*(1.-smoothstep(0.,.04,f))*.14*u_i;
return c*(1.-.35*smoothstep(.7,1.8,length(p)));}`,
};
