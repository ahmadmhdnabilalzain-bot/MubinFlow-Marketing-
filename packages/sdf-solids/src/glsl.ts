// The whole fragment shader of one solid: its shape and its material
// are chosen when the program is built, so each pixel runs only the
// distance function and the shading it needs.
import { ENV_GLSL, MATERIAL_GLSL } from "./materials";
import { SHAPE_GLSL, WARP_GLSL } from "./shapes";
import type { MaterialId, ShapeId } from "./types";

export const VERTEX = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(p*2.-1.,0.,1.);}`;

// Uniform names the renderer sets (one list, so a rename cannot drift).
export const UNIFORMS = ["u_res", "u_t", "u_size", "u_spin", "u_tilt",
  "u_twist", "u_bend", "u_taper", "u_light", "u_steps", "u_ior",
  "u_disp", "u_flat", "u_debug", "u_hasBack", "u_hasMatcap", "u_c",
  "u_back", "u_matcap"] as const;

const HEAD = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_t,u_size,u_spin,u_tilt,u_twist,u_bend,u_taper;
uniform float u_light,u_steps,u_ior,u_disp,u_flat,u_debug;
uniform float u_hasBack,u_hasMatcap;
uniform vec3 u_c[5];
uniform sampler2D u_back,u_matcap;
out vec4 o;
const float TAU=6.2831853,FOC=2.4,CAMZ=3.2,BACKZ=-1.4;
mat3 R;vec3 L;float LIP;
mat3 rotY(float a){float c=cos(a),s=sin(a);
return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);
return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`;

const FIELD = `float map(vec3 p){
return shp(warp(p*R/u_size))*u_size*LIP;}
vec3 nrm(vec3 p){vec2 e=vec2(1.,-1.)*.0009;
return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)
+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 backdrop(vec2 uv){
return u_hasBack>.5?texture(u_back,uv).rgb:u_c[4];}`;

const MARCH = `float march(vec3 ro,vec3 rd,out float dm,out float tc,
out int n){
float br=1.9*u_size;float t=max(CAMZ-br,.5);
float tmax=CAMZ+br;dm=1e9;tc=t;n=0;
for(int i=0;i<96;i++){
if(float(i)>=u_steps||t>tmax)break;
float d=map(ro+rd*t);n=i+1;
if(d<dm){dm=d;tc=t;}
if(d<.0008*t)return t;
t+=d*.9;}
return -1.;}`;

const MAIN = `void main(){
float m=min(u_res.x,u_res.y);
vec2 uv=gl_FragCoord.xy/u_res;
vec2 p=(gl_FragCoord.xy*2.-u_res)/m;
R=rotX(u_tilt)*rotY(u_t*u_spin);LIP=lipschitz();
L=normalize(vec3(sin(u_light)*.8,.75,cos(u_light)*.8+.4));
vec3 ro=vec3(0.,0.,CAMZ),rd=normalize(vec3(p,-FOC));
float dm,tc;int n;float t=march(ro,rd,dm,tc,n);
if(u_debug>.5){o=vec4(vec3(float(n)/u_steps),1.);return;}
float px=tc*2./(m*FOC);
float cov=t>0.?1.:1.-smoothstep(0.,px*1.5,dm);
vec3 bg=backdrop(uv);
if(cov<=0.){o=u_flat>.5?vec4(0.):vec4(bg,1.);return;}
vec3 pos=ro+rd*(t>0.?t:tc);
vec3 col=clamp(shadeMat(pos,nrm(pos),rd),0.,1.);
o=u_flat>.5?vec4(col*cov,cov):vec4(mix(bg,col,cov),1.);}`;

export function solidFragment(shape: ShapeId,
  material: MaterialId): string {
  return [HEAD, SHAPE_GLSL[shape], WARP_GLSL, FIELD, ENV_GLSL,
    MATERIAL_GLSL[material], MARCH, MAIN].join("\n");
}
