// The five materials, each `vec3 shadeMat(p,n,rd)` for one hit point:
// position, outward normal, view ray. Colours come from the five
// palette uniforms u_c[0..4] (ink, body, second body, mark, paper).
import type { MaterialId } from "./types";

// A studio around the object: a sky ramp and two soft boxes. Metal,
// lacquer and the edge of glass reflect it.
export const ENV_GLSL = `vec3 env(vec3 d){
float y=smoothstep(-.6,.9,d.y);
vec3 c=mix(u_c[0]*.6,u_c[4],y);
c+=vec3(1.,.97,.9)*smoothstep(.55,.9,dot(d,
normalize(vec3(.5,.7,.5))))*1.1;
c+=u_c[3]*smoothstep(.7,.95,dot(d,
normalize(vec3(-.8,.2,.4))))*.6;
return c;}
float occlusion(vec3 p,vec3 n){
float s=0.,w=1.;
for(int i=1;i<=3;i++){float h=.06*float(i);
s+=w*(h-map(p+n*h));w*=.6;}
return clamp(1.-1.6*s,0.,1.);}
float rimOf(vec3 n,vec3 rd){return 1.-clamp(dot(n,-rd),0.,1.);}`;

// Where a ray that leaves the glass lands on the page behind it, and
// what the page shows there (the unrefracted page is the same lookup).
const PAGE_GLSL = `vec3 pageAt(vec3 pe,vec3 dir){
float k=(BACKZ-pe.z)/min(dir.z,-.05);
vec3 pb=pe+dir*k;
vec2 pp=FOC*pb.xy/(CAMZ-pb.z);
return backdrop(pp*min(u_res.x,u_res.y)/u_res*.5+.5);}`;

export const MATERIAL_GLSL: Record<MaterialId, string> = {
  clay: `vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
float dif=clamp(dot(n,L)*.55+.45,0.,1.);dif*=dif;
vec3 base=mix(u_c[1],u_c[2],.3);
vec3 sky=mix(vec3(.4),u_c[4],.5+.5*n.y);
vec3 c=base*(.18*sky+.82*dif)*ao;
return c+u_c[3]*pow(rimOf(n,rd),3.)*.07;}`,

  lacquer: `vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
float dif=clamp(dot(n,L)*.5+.5,0.,1.);
float fr=.04+.96*pow(rimOf(n,rd),5.);
float sp=pow(max(dot(reflect(-L,n),-rd),0.),90.);
vec3 body=u_c[1]*(.15+.85*dif)*ao*(1.-fr);
return body+env(reflect(rd,n))*fr*.9+vec3(1.)*sp*1.1;}`,

  metal: `vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
float ao=occlusion(p,n);
vec3 tint=mix(u_c[2],u_c[3],.35);
float fr=pow(rimOf(n,rd),4.);
return tint*env(reflect(rd,n))*(.85+.4*fr)*(.6+.4*ao);}`,

  glass: `${PAGE_GLSL}
vec3 inside(vec3 p,vec3 n,vec3 rd,out vec3 pe,out vec3 ne){
vec3 ri=refract(rd,n,1./u_ior);
vec3 q=p-n*.004;float s=.01;
for(int i=0;i<28;i++){float d=-map(q+ri*s);
if(d<.0015)break;s+=max(d,.012);}
pe=q+ri*s;ne=nrm(pe);return ri;}
vec3 leave(vec3 pe,vec3 ne,vec3 ri,float ior){
vec3 ro=refract(ri,-ne,ior);
if(dot(ro,ro)<.01)return env(reflect(ri,-ne))*.8;
return pageAt(pe,ro);}
vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
vec3 pe,ne;vec3 ri=inside(p,n,rd,pe,ne);
vec3 c=vec3(leave(pe,ne,ri,u_ior*(1.-u_disp)).r,
leave(pe,ne,ri,u_ior).g,leave(pe,ne,ri,u_ior*(1.+u_disp)).b);
c*=mix(vec3(1.),u_c[2],.3);
float fr=.04+.96*pow(rimOf(n,rd),5.);
float sp=pow(max(dot(reflect(-L,n),-rd),0.),120.);
return mix(c,env(reflect(rd,n)),fr)+vec3(1.)*sp*.9;}`,

  matcap: `vec3 ramp(float x){x=clamp(x,0.,1.)*4.;
vec3 a=mix(u_c[0],u_c[1],clamp(x,0.,1.));
a=mix(a,u_c[2],clamp(x-1.,0.,1.));
a=mix(a,u_c[3],clamp(x-2.,0.,1.));
return mix(a,u_c[4],clamp(x-3.,0.,1.));}
vec3 shadeMat(vec3 p,vec3 n,vec3 rd){
if(u_hasMatcap>.5)return texture(u_matcap,n.xy*.5+.5).rgb;
float h=pow(max(dot(n,normalize(vec3(-.35,.55,.75))),0.),28.);
vec3 c=ramp(.15+.55*(.5+.5*n.y)-.1*n.x);
c=mix(c,u_c[4],h*.85);
return c+u_c[3]*pow(1.-clamp(n.z,0.,1.),2.)*.35;}`,
};
