// Three presets, written for this package: grain, mesh gradient and
// soft noise. Each is a WebGL1 fragment shader reading the same
// uniforms: u_time (s), u_res (px), u_n (colour count), u_c[6].
import { palette, type Rgb01 } from "./colour";

export type PresetName = "grain" | "mesh" | "noise";
export const PRESET_NAMES: readonly PresetName[] = ["grain", "mesh",
  "noise"];
export const MAX_COLOURS = 6;

export const VERTEX = `attribute vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;

const HEAD = `precision mediump float;
uniform float u_time;uniform vec2 u_res;uniform float u_n;
uniform vec3 u_c[${MAX_COLOURS}];
float h(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),
mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 ramp(float t){float x=clamp(t,0.,1.)*(u_n-1.);vec3 a=u_c[0];
for(int i=1;i<${MAX_COLOURS};i++){if(float(i)<u_n){
a=mix(a,u_c[i],clamp(x-float(i-1),0.,1.));}}return a;}
`;

const MESH = `void main(){vec2 uv=gl_FragCoord.xy/u_res;vec3 c=u_c[0];
for(int i=1;i<${MAX_COLOURS};i++){if(float(i)<u_n){float a=float(i)*2.1
+u_time*.15;vec2 q=vec2(.5+.4*cos(a),.5+.4*sin(a*.8));
c=mix(c,u_c[i],smoothstep(.7,.0,distance(uv,q)));}}
gl_FragColor=vec4(c,1.);}`;

const NOISE = `void main(){vec2 uv=gl_FragCoord.xy/u_res*3.;
float t=u_time*.08;float v=vn(uv+t)*.6+vn(uv*2.-t)*.4;
gl_FragColor=vec4(ramp(v),1.);}`;

const GRAIN = `void main(){vec2 uv=gl_FragCoord.xy/u_res;
float v=uv.y*.7+vn(uv*2.+u_time*.05)*.3;
float g=h(gl_FragCoord.xy+floor(u_time*12.))-.5;
gl_FragColor=vec4(ramp(v)+g*.12,1.);}`;

const BODY: Record<PresetName, string> = {
  mesh: MESH, noise: NOISE, grain: GRAIN };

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
