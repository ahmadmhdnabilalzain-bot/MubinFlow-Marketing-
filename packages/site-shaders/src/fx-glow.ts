// Four glass panes in a cross, lit by light that wanders over them: a
// soft spot slides across each pane in turn, its colour splits at the
// pane's edge, a thin rim catches it and a bloom leaks into the gaps
// and the dark around. u_c[0] is the ground, u_c[1] the cool glass tint,
// u_c[2] the warm light, u_c[3] the cool fringe, u_c[4] the white core.
// The pointer pulls the light toward it.
export const GLOW = `float pane(vec2 l,vec2 hs){
float rr=(l.x>0.&&l.y>0.)?.27:((l.x<0.&&l.y<0.)?.012:.085);
vec2 d=abs(l)-hs+rr;
return length(max(d,0.))+min(max(d.x,d.y),0.)-rr;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p*=1.18;
vec2 m=(u_mouse-.5)*.5;
float S=.62,g=.05;
vec2 hs=vec2((S-g*.5)*.5);
vec2 cc=vec2(g*.5+hs.x);
vec3 warm=mix(u_c[2],u_c[4],.35);
vec3 col=u_c[0]*.42;
vec3 halo=vec3(0.);
for(int i=0;i<4;i++){
float fi=float(i);
vec2 sg=vec2(mod(fi,2.)>.5?1.:-1.,fi>1.5?1.:-1.);
vec2 q=p*sg;
float sdf=pane(q-cc,hs);
float ph=fi*1.7+.4;float T=u_time*.8;
vec2 lp=cc+hs*.8*vec2(sin(T+ph),cos(T*.77+ph*1.3))+m*sg*.35;
float act=.06+.94*pow(.5+.5*sin(T*.9+ph*2.),4.);
vec2 d0=(q-lp)*vec2(1.,1.35);
float r2=dot(d0,d0);
float s1=exp(-r2*7.),s2=exp(-r2*1.8);
vec2 bd=normalize(vec2(cos(T*.5+ph),sin(T*.43+ph*1.4)));
float wedge=smoothstep(.06,.0,abs(dot(q-lp,vec2(-bd.y,bd.x))
-.1*sin(T+ph)))*smoothstep(.9,.0,dot(q-lp,bd)+.2);
float out2=max(sdf,0.);
halo+=warm*exp(-out2*14.)*s2*act*.55+u_c[1]*exp(-out2*8.)*.12;
if(sdf<.004){
float inside=smoothstep(.004,-.004,sdf);
vec3 glass=u_c[1]*.07*(.6+.4*(1.-abs(q.y)))+u_c[3]*.025+u_c[0]*.1;
glass+=warm*wedge*act*1.5+warm*s1*act*2.2;
glass+=u_c[4]*pow(s1,3.)*act*1.6+warm*s2*act*.28;
float ca=.05*act;
vec2 e1=d0-vec2(ca,0.),e2=d0+vec2(ca,0.);
glass.r+=exp(-dot(e1,e1)*7.)*.2*act;
glass.b+=exp(-dot(e2,e2)*7.)*.35*act;
col=mix(col,glass,inside);}
float rim=exp(-abs(sdf)*190.);
vec3 rc=mix(u_c[3],u_c[4],clamp(s2*act*2.,0.,1.));
col+=mix(rc,u_c[3],.5+.5*sin(q.x*9.+ph))*rim*(.1+1.6*s2*act);
}
col+=halo;
col+=warm*exp(-length(p)*3.)*.06;
col+=u_c[1]*.2*exp(-length(p)*2.2)
+u_c[2]*.12*exp(-length(p-vec2(.4,-.3))*2.4);
col=1.-exp(-col*1.25);
col+=(h(gl_FragCoord.xy+u_time)-.5)*.012;
gl_FragColor=vec4(col,1.);}`;
