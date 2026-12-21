// A slab of glass cut as an eight-pointed star, floating over a dark
// field of sliding light bars. The bevel bends the bars as it passes
// over them, splits them into colour at its edge and catches a thin
// highlight; a second ridge inside it holds a line of light. u_c[0] is
// the ground, u_c[1] the glass tint, u_c[2] the warm bar, u_c[3] the
// cool bar, u_c[4] the white core. The pointer turns the star. With a
// picture (u_tex) the bars sit over the picture and bend it too.
import { ENVPIC } from "./fx-sphere";

export const GLASS = `${ENVPIC}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec2 p,float b){vec2 d=abs(p)-b;
return length(max(d,0.))+min(max(d.x,d.y),0.);}
float smin(float a,float b,float k){
float x=clamp(.5+.5*(b-a)/k,0.,1.);
return mix(b,a,x)-k*x*(1.-x);}
float star(vec2 p){
float a=u_time*.16+(u_mouse.x-.5)*1.2;
vec2 q=rot(a)*p*(1.+.03*sin(u_time*.7));
return smin(box(q,.6),box(rot(.7854)*q,.6),.09)-.02;}
float bars(vec2 p,float k,float sp,float w,float ph){
float x=p.x*k+u_time*sp+ph;
float f=abs(fract(x)-.5);
return (1.-smoothstep(w*.3,w,f));}
vec3 field(vec2 p){
vec3 warm=mix(u_c[2],u_c[4],.12);
float t=u_time*.12;
vec3 s=u_c[0]*.2;
s+=warm*.2*(1.-smoothstep(.0,1.2,length(p-vec2(-.7+.3*sin(t),.35))));
s+=u_c[3]*.14*(1.-smoothstep(.0,1.2,length(p-vec2(.75,-.45+.2*cos(t*1.3)))));
float sw=p.x*.9+p.y*.35-1.1*sin(t*.9);
s+=mix(warm,u_c[3],clamp(.5+.5*p.x,0.,1.))*.22
*(1.-smoothstep(.0,1.1,length(p)));
s+=mix(warm,u_c[4],.3)*(1.-smoothstep(.02,.1,abs(sw)))*2.4;
s+=u_c[3]*(1.-smoothstep(.0,.03,abs(sw+.3)))*1.4;
s+=u_c[4]*(1.-smoothstep(.0,.012,abs(sw-.22)))*1.4;
if(u_hasTex>.5)s+=backdrop(p)*.8;
return s;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p*=1.32;
float px=2.4/min(u_res.x,u_res.y)*1.32;
float d=star(p);
vec2 e=vec2(.012,0.);
vec2 g=normalize(vec2(star(p+e)-star(p-e),
star(p+e.yx)-star(p-e.yx))+1e-5);
float depth=-d;
float inside=(1.-smoothstep(-px,px,d));
float b1=1.-smoothstep(.0,.1,depth);
float b2=0.;
float slope=b1*b1*1.4;
vec2 off=-g*slope*.12-p*.04*inside;
float ca=.09;
vec3 c=vec3(field(p+off*(1.-ca)).r,field(p+off).g,
field(p+off*(1.+ca)).b);
c*=mix(vec3(1.),u_c[3]*1.1,.3*inside)*mix(1.,.62,inside*(1.-b1));
float gl=abs(p.x*.6+p.y-.15*sin(u_time*.3));
c+=mix(u_c[3],u_c[4],.5)*(1.-smoothstep(.0,.1,gl))*.22*inside*(1.-b1);
vec3 wc=mix(u_c[2],u_c[4],.1)*.14;
float gx=clamp(.5+.8*(p.x+p.y*.4),0.,1.);
c+=mix(wc,u_c[3]*.1,gx)*inside*(1.-b1);
float eng=(1.-smoothstep(0.,px*1.6,abs(depth-.24)));
c+=u_c[4]*eng*.42*inside*smoothstep(.1,.18,depth);
vec3 L=normalize(vec3(-.6,.7,.4));
vec3 n3=normalize(vec3(g*slope*.8,1.));
float spc=pow(max(dot(n3,normalize(L+vec3(0.,0.,1.))),0.),30.);
float rim=exp(-abs(d)*110.);
vec3 hi=mix(u_c[2],u_c[4],.6);
c+=hi*spc*b1*2.2;
c+=mix(u_c[3],u_c[4],.4)*b2*.28;
c+=u_c[4]*rim*(.18+.55*max(dot(g,normalize(L.xy)),0.));
c+=u_c[3]*.04*b1;
vec3 bg=field(p);
vec3 col=mix(bg,c,inside);
col+=hi*exp(-max(d,0.)*9.)*.05*(1.-inside);
col=1.-exp(-col*1.5);
col*=1.-.4*smoothstep(.7,2.,length(p));
gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.012,1.);}`;
