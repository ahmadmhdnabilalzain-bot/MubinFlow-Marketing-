/* Shaders: dark space, state rings, the brand core. Colours are the
   brand's: ink, slates, paper, one yellow accent. */
export const BG_VERT = `varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export const BG_FRAG = `precision highp float;
varying vec2 vUv;uniform vec2 uRes;uniform float uShift;uniform float uTime;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float rad(vec2 p,vec2 c,float r){return
smoothstep(r,0.,length((p-c)*vec2(uRes.x/uRes.y,1.)));}
void main(){
  vec2 p=vUv;
  vec3 col=vec3(.031,.031,.039);
  col+=vec3(.063,.082,.11)*rad(p,vec2(.5+uShift,.55),1.15)*1.3;
  col+=vec3(.137,.169,.212)*rad(p,vec2(.5+uShift,.5),.55)*.5;
  col+=vec3(.26,.30,.35)*rad(p,vec2(.82+uShift*.4,.04),.55)*.16;
  col+=vec3(.97,.79,.28)*rad(p,vec2(.5+uShift,-.06),.75)*.16;
  col+=vec3(.97,.79,.28)*rad(p,vec2(.5+uShift,-.02),.28)*.10;
  float g=.0035*sin(uTime*.05+p.x*3.);
  col+=(h(gl_FragCoord.xy+uTime)-.5)/128.+g;
  gl_FragColor=vec4(col,1.);
}`;

export const RING_VERT = `varying vec3 vN;varying vec3 vV;varying float vA;
void main(){
  vA=atan(position.y,position.x)/6.2831853+.5;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;}`;

export const RING_FRAG = `precision highp float;
varying vec3 vN;varying vec3 vV;varying float vA;
uniform float uTime;uniform float uSeg;uniform float uLit[8];
uniform float uDim;uniform float uGlow;uniform float uInv;
const vec3 SL=vec3(.263,.298,.349),SM=vec3(.357,.392,.443),
  SH=vec3(.682,.718,.769),PA=vec3(.957,.965,.973),AC=vec3(.969,.788,.282);
void main(){
  float f=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.);
  float seg=floor(vA*uSeg),local=fract(vA*uSeg);
  float lit=0.;
  for(int i=0;i<8;i++){if(float(i)==seg){lit=uLit[i];}}
  float on=step(local,lit);
  if(uInv>.5)on=step(lit,local);
  float band=smoothstep(.08,0.,abs(fract(vA-uTime*.035)-.5)-.40);
  float glide=smoothstep(.05,0.,abs(fract(vA*1.-uTime*.06)-.5));
  vec3 base=mix(SL,SM,f);
  vec3 irid=mix(SH,PA,f)*(.55+.45*glide);
  vec3 col=mix(base,irid,.35+.4*glide);
  col=mix(col,AC,on*.9);
  col+=AC*f*.25*on+PA*glide*.25*(1.-on*.6);
  float a=(.55+.45*on)*uDim;
  gl_FragColor=vec4(col*(.7+.5*uGlow),a);}`;

export const GLOW_FRAG = `precision highp float;
varying vec3 vN;varying vec3 vV;varying float vA;
uniform float uSeg;uniform float uLit[8];uniform float uDim;uniform float uInv;
void main(){
  float f=pow(max(dot(normalize(vN),normalize(vV)),0.),3.);
  float seg=floor(vA*uSeg),local=fract(vA*uSeg),lit=0.;
  for(int i=0;i<8;i++){if(float(i)==seg){lit=uLit[i];}}
  float on=step(local,lit);if(uInv>.5)on=step(lit,local);
  gl_FragColor=vec4(vec3(.969,.788,.282),f*on*.22*uDim);}`;

export const CORE_VERT = `varying vec3 vN;varying vec3 vV;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;}`;

export const CORE_FRAG = `precision highp float;
varying vec3 vN;varying vec3 vV;uniform float uTime;
void main(){
  vec3 n=normalize(vN),v=normalize(vV);
  float f=pow(1.-max(dot(n,v),0.),3.);
  vec3 L=normalize(vec3(sin(uTime*.12),.8,.6));
  float s=pow(max(dot(reflect(-v,n),L),0.),24.);
  vec3 col=vec3(.063,.082,.11)+vec3(.137,.169,.212)*f*1.2;
  col+=vec3(.957,.965,.973)*s*.55;
  col+=vec3(.969,.788,.282)*pow(f,2.)*.55;
  gl_FragColor=vec4(col,1.);}`;
