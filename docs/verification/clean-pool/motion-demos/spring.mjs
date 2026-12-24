// Prints a linear() list for a spring. node spring.mjs [damping]
const z = Number(process.argv[2] ?? 0.62); // below 1 overshoots
const w = 6.9 / z; // settles within 0.1 per cent at t = 1
const wd = w * Math.sqrt(1 - z * z);
const at = (t) => 1 - Math.exp(-z * w * t)
  * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
const pts = [...Array(25)].map((_, i) => at(i / 24).toFixed(3));
pts[0] = '0'; pts[24] = '1';
console.log(pts.join(', '));
