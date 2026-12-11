// The GLSL that every shader in the library shares: a header, noise,
// a source picture, and the two vertex stages. One fragment text works
// on a full-screen pass and on a Three.js mesh, because both give it
// the same varyings (vUv, vN, vV).
import { TIERS, uniformName, type ShaderSpec, type ShaderTier,
  type UniformDef } from "./types";

export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);
return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;
for(int i=0;i<OCT;i++){s+=a*vnoise(p);p=p*2.03+17.1;a*=.5;}return s;}
`;

// When no picture is given, filters work on this one, so a demo or a
// test needs no image file.
export const SOURCE = `
vec4 source(vec2 uv){
if(uHasTex>.5)return texture2D(uTex,uv);
vec3 a=vec3(.08,.12,.30),b=vec3(.96,.56,.28);
float s=smoothstep(.15,.85,uv.y+.12*sin(uv.x*6.));
float g=step(.5,fract(uv.x*8.))*step(.5,fract(uv.y*8.))*.1;
return vec4(mix(a,b,s)+g,1.);}
`;

const decl = (key: string, d: UniformDef): string =>
  `uniform ${d.type} ${uniformName(key)};`;

export function header(spec: ShaderSpec, tier: ShaderTier): string {
  const own = Object.entries(spec.uniforms)
    .map(([k, d]) => decl(k, d as UniformDef)).join("\n");
  return `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define OCT ${TIERS[tier].octaves}
uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;
uniform float uMotion;uniform float uRtl;uniform vec3 uPulse;
uniform sampler2D uTex;uniform float uHasTex;
varying vec2 vUv;varying vec3 vN;varying vec3 vV;
${own}`;
}

export const buildFragment = (spec: ShaderSpec, tier: ShaderTier): string =>
  [header(spec, tier), NOISE, SOURCE, spec.glsl,
    "void main(){gl_FragColor=shade(vUv);}"].join("\n");

// Full-screen pass: one big triangle. N is a fake sphere so that
// material shaders still look right when drawn flat.
export const VERTEX_PASS = `attribute vec2 p;
varying vec2 vUv;varying vec3 vN;varying vec3 vV;
void main(){vUv=p*.5+.5;
vN=normalize(vec3(p*.8,sqrt(max(0.,1.-dot(p,p)*.64))));
vV=vec3(0.,0.,1.);gl_Position=vec4(p,0.,1.);}`;

// Mesh: for a THREE.RawShaderMaterial.
export const VERTEX_MATERIAL = `precision highp float;
attribute vec3 position;attribute vec3 normal;attribute vec2 uv;
uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
varying vec2 vUv;varying vec3 vN;varying vec3 vV;
void main(){vUv=uv;vN=normalize(normalMatrix*normal);
vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);
gl_Position=projectionMatrix*mv;}`;
