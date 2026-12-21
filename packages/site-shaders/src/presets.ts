// Three presets, written for this package: grain, mesh gradient and
// soft noise. Each is a WebGL1 fragment shader reading the same
// uniforms: u_time (s), u_res (px), u_n (colour count), u_c[6].
import { palette, type Rgb01 } from "./colour";
import { HEAD, MAX_COLOURS, VERTEX } from "./glsl";
import { MARKETING_EFFECT_BODY, type MarketingEffectName,
  type MarketingPlateName } from "./effects";

export { MAX_COLOURS, VERTEX };

type BackgroundName = "grain" | "mesh" | "noise";
export type PresetName = BackgroundName | MarketingEffectName
  | MarketingPlateName;
export const PRESET_NAMES: readonly BackgroundName[] = ["grain", "mesh",
  "noise"];
const MESH = `void main(){vec2 uv=gl_FragCoord.xy/u_res;vec3 c=u_c[0];
for(int i=1;i<${MAX_COLOURS};i++){if(float(i)<u_n){float a=float(i)*2.1
+u_time*.15;vec2 q=vec2(.5+.4*cos(a),.5+.4*sin(a*.8));
c=mix(c,u_c[i],(1.-smoothstep(.0,.7,distance(uv,q))));}}
gl_FragColor=vec4(c,1.);}`;

const NOISE = `void main(){vec2 uv=gl_FragCoord.xy/u_res*3.;
float t=u_time*.08;float v=vn(uv+t)*.6+vn(uv*2.-t)*.4;
gl_FragColor=vec4(ramp(v),1.);}`;

const GRAIN = `void main(){vec2 uv=gl_FragCoord.xy/u_res;
float v=uv.y*.7+vn(uv*2.+u_time*.05)*.3;
float g=h(gl_FragCoord.xy+floor(u_time*12.))-.5;
gl_FragColor=vec4(ramp(v)+g*.12,1.);}`;

const BODY: Record<PresetName, string> = {
  mesh: MESH, noise: NOISE, grain: GRAIN, ...MARKETING_EFFECT_BODY };

export type Preset = {
  name: PresetName;
  fragment: string;
  colours: Rgb01[];
};

export function buildPreset(name: PresetName,
  hexes: readonly string[]): Preset {
  const body = BODY[name];
  if (!body) throw new Error(`unknown preset: ${String(name)}`);
  return { name, fragment: HEAD + body, colours: palette(hexes) };
}

// Colours padded to the shader's fixed array length, flat for
// gl.uniform3fv.
export function colourUniform(cols: readonly Rgb01[]): Float32Array {
  const out = new Float32Array(MAX_COLOURS * 3);
  cols.slice(0, MAX_COLOURS).forEach((c, i) => out.set(c, i * 3));
  return out;
}
