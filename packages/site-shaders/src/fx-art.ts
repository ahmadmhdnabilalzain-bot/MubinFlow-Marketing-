// The card faces: small lit scenes drawn in the shader in the brand
// colours, so a gallery needs no image files: dunes, a dusk skyline,
// glossy orbs, an inlaid rosette, silk ribbons and a UI panel. Each
// has a light, a shadow and a grain, so the cards read as finished
// pictures. (A client site swaps in its own photographs.)
export const ART = `float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;
return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 dunes(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(b*1.15,a*.8,smoothstep(-.5,.5,q.y));
float sd=length((q-vec2(.12*sin(id),.18))*vec2(1.,1.));
col=mix(col,vec3(1.,.96,.88),(1.-smoothstep(.13,.14,sd)));
col+=mix(c,vec3(1.),.4)*exp(-sd*4.)*.55;
for(int i=0;i<3;i++){float k=float(i);
float x=q.x*2.2+id*3.+k*5.;
float y=-.05-k*.17+.07*sin(x*1.3+k)+.06*sin(x*2.9+k*2.)
+.05*vn(vec2(x*2.,k));
float sl=cos(x*1.3+k)*.09+cos(x*2.9+k*2.)*.17;
vec3 lit=mix(c,vec3(1.),.35*(1.-k*.3));
vec3 dk=mix(a*.35,c*.5,.3+.2*k);
vec3 dc=mix(dk,lit,smoothstep(-.2,.35,-sl*(1.+k)));
dc=mix(dc,b,.18*(2.-k));
col=mix(col,dc,(1.-smoothstep(-.004,.006,q.y-y)));}
return col;}
vec3 skyline(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(b*1.2,a*.55,smoothstep(-.1,.55,q.y));
col+=c*exp(-abs(q.y+.05)*5.)*.5;
float refl=step(q.y,-.12);
vec2 p=vec2(q.x,refl>.5?-.24-q.y+.0:q.y);
if(refl>.5)p.x+=.006*sin(q.y*40.+u_time*.5);
float bx=floor((p.x+1.)*9.);float hh=.1+.5*h1(bx+id*7.)*h1(bx*1.7+2.);
float inb=step(abs(fract((p.x+1.)*9.)-.5),.42)*step(p.y,-.12+hh)
*step(-.12,p.y);
vec3 bc=mix(a*.25,b*.35,h1(bx))+c*.05;
vec2 w=vec2(fract((p.x+1.)*9.*3.),fract((p.y+.12)*26.));
float win=step(.55,h1(floor(p.x*27.+9.)+floor((p.y+.12)*26.)*3.7+id))
*step(.2,w.x)*step(w.x,.7)*step(.25,w.y)*step(w.y,.7);
bc+=mix(c,vec3(1.,.9,.6),.5)*win*.9;
col=mix(col,bc,inb);
col=mix(col,mix(col,a*.3,.55),refl*(1.-inb*0.));
if(refl>.5)col=mix(col,bc*.55+mix(a,b,.4)*.2,inb*.5);
return col;}
vec3 orbs(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a*.5,b,smoothstep(-.5,.6,q.y)*.8);
col=mix(col,a*.35,(1.-smoothstep(-.4,.0,q.y))*.6);
vec3 L=normalize(vec3(-.5,.7,.6));
for(int i=0;i<3;i++){float k=float(i);
vec2 cn=vec2(-.2+.2*k+.08*sin(id+k),-.12+.16*h1(id+k*3.)-.08*k);
float r=.17+.06*h1(id*2.+k)-(k>1.5?.05:0.);
float sh=exp(-length((q-cn-vec2(.06,-.2))*vec2(1.,3.4))/r*1.2);
col*=1.-.4*sh*step(q.y,cn.y-r*.6);
vec2 d=(q-cn)/r;float z2=1.-dot(d,d);
if(z2>0.){vec3 n=vec3(d,sqrt(z2));
vec3 oc=mix(c,mix(a,b,k*.5),k*.4);
float df=max(dot(n,L),0.);
vec3 m=oc*(.25+.85*df)+vec3(1.)*pow(max(dot(reflect(-L,n),
vec3(0.,0.,1.)),0.),30.)*.8+b*pow(1.-n.z,2.)*.6;
col=mix(col,m,smoothstep(.0,.04,z2));}}
return col;}
vec3 rosette(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
float d=length(q),an=atan(q.y,q.x);
float f=abs(cos(an*4.+id))*.5+.5;
float star=d-(.12+.2*f);
vec3 col=mix(a*.5,b*.8,(1.-smoothstep(.0,.6,d)));
float ring=abs(d-.32)-.012;
col=mix(col,c,(1.-smoothstep(.0,.01,ring)));
col=mix(col,mix(c,vec3(1.),.12)*.95,(1.-smoothstep(.0,.008,star))*.8
*smoothstep(.0,.02,-star+.2));
float hole=abs(star)-.008;col=mix(col,a*.3,(1.-smoothstep(.0,.006,hole))*.7);
col+=c*.2*exp(-abs(star)*30.);
float g=(1.-smoothstep(.0,.02,abs(fract(d*10.)-.5)-.46))*.18;
col+=g*mix(c,vec3(1.),.5);
return col;}
vec3 ribbons(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a*.4,b*.7,(1.-smoothstep(-.5,.5,q.y)));
for(int i=0;i<4;i++){float k=float(i);
float y=-.25+.17*k+.12*sin(q.x*5.+id+k*1.3+u_time*.2);
float t=(q.y-y)/.085;
if(abs(t)<1.){float n=sqrt(1.-t*t);
vec3 rc=mix(mix(b,c,k*.35),vec3(1.),.12);
vec3 m=rc*(.35+.75*n)+vec3(1.)*pow(n,14.)*.5*(.4+.6*h1(k+id));
col=mix(col,m,(1.-smoothstep(.93,1.,abs(t))));}}
return col;}
vec3 panel(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a,b,smoothstep(-.5,.5,q.x+q.y*.6));
float sh=(1.-smoothstep(.0,.12,rb(q-vec2(.0,-.03),vec2(.27,.38),.05)))*.35;
col*=1.-sh;
float pn=rb(q,vec2(.26,.38),.05);
vec3 pc=mix(vec3(.97),c*.2+.8,.1);
col=mix(col,pc,(1.-smoothstep(-.004,.004,pn)));
float ring=abs(length(q-vec2(.0,.12))-.12)-.025;
float an=atan(q.y-.12,q.x);
float arc=step(an,-3.14159+6.28*(.35+.5*h1(id)));
col=mix(col,mix(b,a,.3),(1.-smoothstep(-.004,.004,ring))*smoothstep(-.4,.4,pn));
col=mix(col,b,(1.-smoothstep(-.004,.004,ring))*arc*step(pn,0.));
float t1=rb(q-vec2(-.05,.32),vec2(.13,.012),.01);
col=mix(col,vec3(.12),(1.-smoothstep(-.003,.003,t1))*step(pn,-.04));
for(int i=0;i<3;i++){float k=float(i);
float bw=.08+.15*h1(id+k*3.);
float bar=rb(q-vec2(-.2+bw*.5,-.1-.07*k),vec2(bw*.5,.018),.016);
col=mix(col,mix(a,c,k*.4),(1.-smoothstep(-.003,.003,bar))*step(pn,-.04));}
return col;}
vec3 art(vec2 uv,float id){
vec2 q=(uv-.5)*vec2(.7,1.);
float k=mod(floor(id),6.);
vec3 col=k<.5?dunes(q,id):k<1.5?skyline(q,id):k<2.5?orbs(q,id)
:k<3.5?rosette(q,id):k<4.5?ribbons(q,id):panel(q,id);
col*=.9+.2*uv.y;
col*=1.-.35*smoothstep(.3,.75,length(uv-.5));
col+=(h(uv*97.+id)-.5)*.03;
return col;}
vec3 face(vec2 uv,float id){
if(u_hasTex>.5){float k=mod(floor(id),12.);
vec2 c=vec2(mod(k,4.),floor(k/4.));
vec2 w=clamp(uv,.006,.994);
return texture2D(u_tex,vec2((c.x+w.x)/4.,(c.y+1.-w.y)/3.)).rgb;}
return art(uv,id);}`;

/** One card face alone (u_scroll is its id): used to render the plates
 * of the demo atlas. */
export const PLATE = `${ART}
void main(){
gl_FragColor=vec4(art(gl_FragCoord.xy/u_res,u_scroll),1.);}`;
