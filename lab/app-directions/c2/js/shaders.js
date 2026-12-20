/* Shaders: dark space and five flat data rings. Colours are the
   brand's: ink, slates, paper, one yellow accent. */
export const BG_VERT = `varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export const BG_FRAG = `precision highp float;
varying vec2 vUv;
uniform vec2 uRes;uniform vec2 uC;uniform float uTime;uniform float uZoom;
uniform float uOuter;uniform float uShift;uniform float uDpr;
uniform float uF[5];uniform float uGrow[5];uniform float uDim[5];
uniform float uSeg[5];uniform float uInv[5];uniform float uLit[40];
const vec3 SL=vec3(.263,.298,.349),SH=vec3(.682,.718,.769),
  PA=vec3(.957,.965,.973),AC=vec3(.969,.788,.282);
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float rad(vec2 p,vec2 c,float r){
  return smoothstep(r,0.,length((p-c)*vec2(uRes.x/uRes.y,1.)));}
void main(){
  vec2 p=vUv;
  vec3 col=vec3(.031,.031,.039);
  vec2 cu=vec2(uC.x*uDpr/uRes.x,1.-uC.y*uDpr/uRes.y);
  col+=vec3(.063,.082,.11)*rad(p,cu,1.15)*1.3;
  col+=vec3(.137,.169,.212)*rad(p,cu,.55)*.5;
  col+=vec3(.26,.30,.35)*rad(p,vec2(.85,.02),.55)*.14;
  col+=vec3(.97,.79,.28)*rad(p,vec2(cu.x,-.06),.75)*.14;
  vec2 q=(vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y)/uDpr-uC)/uZoom;
  for(int i=0;i<5;i++){
    float R=uOuter*uF[i]*uGrow[i];
    vec2 r=vec2(R,R*.5);
    float e=length(q/r);
    float g=length(vec2(q.x/(r.x*r.x),q.y/(r.y*r.y)))/max(e,.001);
    float d=(e-1.)/max(g,.0001)*uZoom;
    if(abs(d)>22.||uDim[i]<.01)continue;
    float a=fract(atan(q.y/r.y,q.x/r.x)/6.2831853+.5);
    float seg=floor(a*uSeg[i]),loc=fract(a*uSeg[i]),lit=0.;
    for(int k=0;k<8;k++){if(float(k)==seg){lit=uLit[i*8+k];}}
    float on=step(loc,lit);
    if(uInv[i]>.5)on=step(lit,loc);
    float glide=smoothstep(.06,0.,abs(fract(a-uTime*.035*(1.+float(i)*.2))-.5));
    float w=mix(.7,1.4,on)/max(uDpr,1.);
    float line=smoothstep(w+.8,w*.4,abs(d));
    float halo=exp(-abs(d)/7.)*on*.2;
    vec3 base=mix(SL,mix(SH,PA,.5),glide*.9);
    vec3 c=mix(base,AC,on*.92);
    col+=(c*line*(.55+.45*on)+AC*halo)*uDim[i];
  }
  col+=(h(gl_FragCoord.xy+uTime)-.5)/128.;
  gl_FragColor=vec4(col,1.);
}`;
