// Background beams, written for this package: thin light beams fall
// from the top and slant across a dark ground, each with a pulse that
// travels down it and lands in a glow on a floor line. The pointer
// leans them. u_c[0] is the ground; the rest colour the beams.
export const BEAMS = `void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p.x+=(u_mouse.x-.5)*.25*p.y;
vec3 col=u_c[0]*(.9+.3*(1.-smoothstep(0.,1.4,length(p-vec2(0.,.2)))));
float fl=-.68;
float live=smoothstep(fl-.01,fl+.01,p.y);
for(int i=0;i<20;i++){float k=float(i);
float x0=(h1(k)*2.-1.)*2.2;
float sl=(h1(k+9.)-.5)*1.3;
float bx=x0+sl*(1.-p.y)*.9;
float d=abs(p.x-bx);
float ph=fract(u_time*(.07+.09*h1(k+3.))+h1(k+5.)+u_scroll*.1);
float py=1.-2.*ph*1.4+.2;
float pulse=exp(-pow((p.y-py)*2.4,2.));
float core=exp(-d*d*2600.)*(.18+1.5*pulse);
float halo=exp(-d*d*120.)*(.03+.22*pulse);
col+=pal(k+1.)*(core+halo)*live;}
col+=pal(1.)*exp(-abs(p.y-fl)*16.)*.45;
col+=mix(pal(2.),vec3(1.),.5)*exp(-abs(p.y-fl)*70.)*.7;
col*=1.-.5*smoothstep(.9,2.2,length(p));
col=1.-exp(-col*1.3);
col+=(h(gl_FragCoord.xy)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;
