// Fragment shader for one image slot: crop to cover with a focal point,
// levels, two-colour ramp, optional halftone and plate shift, grain.
export const VERT = `attribute vec2 p;varying vec2 v;
void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;

export const FRAG = `precision mediump float;
varying vec2 v;uniform sampler2D tex;
uniform vec2 res,img,focus;uniform float lo,hi,gamma,dot_,grain,reg,seed;
uniform vec3 dark,light;
float h(vec2 p){return fract(sin(dot(p+seed,vec2(127.1,311.7)))*43758.5);}
vec2 cover(vec2 uv){float a=res.x/res.y,b=img.x/img.y;vec2 s=a>b?
vec2(1.,b/a):vec2(a/b,1.);return (uv-focus)*s+focus;}
float L(vec2 uv,float off){vec2 c=cover(uv)+vec2(off,0.)/res;
vec3 t=texture2D(tex,vec2(c.x,1.-c.y)).rgb;
return dot(t,vec3(.2126,.7152,.0722));}
void main(){
// Two plates, shifted apart, averaged: the ghosted edge of a riso print.
float l=reg>0.?.5*(L(v,reg)+L(v,-reg)):L(v,0.);
l=pow(clamp((l-lo)/(hi-lo),0.,1.),gamma);
if(dot_>0.){vec2 g=gl_FragCoord.xy;float a=.45;
vec2 u=vec2(g.x*cos(a)+g.y*sin(a),-g.x*sin(a)+g.y*cos(a))/dot_;
float d=length(u-floor(u+.5));l=step(d,sqrt(1.-l)*.62)>.5?0.:1.;}
vec3 c=mix(dark,light,l);
c+=(h(gl_FragCoord.xy)-.5)*grain;
gl_FragColor=vec4(c,1.);}`;
