#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_i;
uniform vec3 u_c[5];
uniform float u_drift;
out vec4 o;
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
vec2 UV;
vec3 shade(vec2 p){
  // Bean bed sways on a closed loop, scaled by the Drift slider
  vec2 q = p * 3.0 + lp(0.4) * u_drift;
  vec2 ip = floor(q);
  vec2 fp = fract(q);

  float best = -1.0;
  vec2 bd = vec2(0.0);
  float bang = 0.0;
  float bid = 0.0;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 id = ip + g;
      vec2 h = vec2(hs(id), hs(id + 17.3));
      vec2 c = g + 0.5 + (h - 0.5) * 0.45;
      float ang = hs(id + 3.1) * 6.2831;
      vec2 d = rot(ang) * (fp - c);
      d = vec2(d.x / 0.66, d.y / 0.42);
      float ins = 1.0 - dot(d, d);
      if (ins > best) {
        best = ins;
        bd = d;
        bang = ang;
        bid = hs(id + 9.0);
      }
    }
  }

  // Dome normal in bean space, rotated back to the page
  float z = sqrt(max(best, 0.0));
  vec3 n = normalize(vec3(bd * 0.9, z + 0.15));

  // Centre crease with a gentle wave
  float cr = bd.y - 0.14 * sin(bd.x * 3.0 + bid * 6.0);
  float crease = smoothstep(0.0, 0.16, abs(cr));
  n.y += (cr > 0.0 ? -1.0 : 1.0) * (1.0 - crease) * 0.35;
  n = normalize(n);
  n.xy = rot(-bang) * n.xy;

  // Warm copper light, wandering slowly on a closed loop
  vec2 lpos = vec2(-0.15, 0.25) + lp(0.55) * u_drift;
  vec3 ld = normalize(vec3(lpos - p, 0.55));
  float diff = max(dot(n, ld), 0.0);
  float spec = pow(max(dot(n, normalize(ld + vec3(0.0, 0.0, 1.0))), 0.0), 22.0);
  float pool = exp(-dot(lpos - p, lpos - p) * 0.55);

  // Roasted surface colour with small variation per bean
  float tex = fbm(q * 2.3 + bid * 10.0);
  vec3 base = mix(vec3(0.07, 0.035, 0.02), vec3(0.22, 0.11, 0.05), bid);
  base *= 0.65 + 0.7 * tex;
  base *= 0.35 + 0.65 * crease;

  float ao = smoothstep(-0.05, 0.55, best);
  vec3 copper = vec3(1.0, 0.56, 0.26);

  float breathe = 0.9 + 0.1 * sin(u_a);
  vec3 col = base * (0.18 + 1.5 * diff * pool * breathe) * copper;
  col += copper * spec * (0.35 + 0.5 * pool) * 0.55 * ao * breathe;
  col *= ao;

  // Soft copper haze drifting above the beans
  float haze = fbm(p * 1.1 + lp(0.5) * u_drift * 0.8);
  col += copper * vec3(0.5, 0.3, 0.14) * haze * pool * 0.22;

  // Vignette and gentle tone curve
  col *= 1.0 - 0.45 * dot(p * 0.55, p * 0.55);
  col = vec3(1.0) - exp(-col * 1.5 * u_i);
  return clamp(col, 0.0, 1.0);
}

void main(){vec2 fc=gl_FragCoord.xy;UV=fc/u_res;
vec3 c=shade((fc*2.-u_res)/u_res.y);
c+=(hs(fc)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
