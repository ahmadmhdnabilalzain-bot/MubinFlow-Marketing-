// Last stage of every demo: vignette-free grain + dither, display space.
// Interleaved gradient noise (Jimenez 2014): cheap, no texture, no
// visible tiling at 1:1 pixels.
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

// Triangular-PDF dither: +-1 LSB, removes 8-bit banding in smooth ramps.
vec3 dither(vec3 c, vec2 fragCoord, float seed) {
  float a = ign(fragCoord + seed * 5.588238);
  float b = ign(fragCoord.yx + 17.0 + seed * 3.1);
  return c + (a + b - 1.0) / 255.0;
}

// Film grain: luminance-weighted so shadows stay clean, highlights breathe.
vec3 grain(vec3 c, vec2 fragCoord, float t, float amount) {
  float g = ign(fragCoord + floor(t * 24.0) * 61.7) - 0.5;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  return c + g * amount * (0.35 + 0.65 * sqrt(clamp(l, 0.0, 1.0)));
}
