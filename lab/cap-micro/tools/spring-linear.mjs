// Prints a CSS linear() easing for a damped spring (mass 1).
// Usage: node tools/spring-linear.mjs <stiffness> <damping> [points]
const [k, c, n = 36] = process.argv.slice(2).map(Number);

// Position of a unit-step spring response at time t (seconds).
function at(t) {
  const w0 = Math.sqrt(k);
  const z = c / (2 * w0);
  if (z >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - z * z);
  const decay = Math.exp(-z * w0 * t);
  return 1 - decay * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
}

// Settle time: last moment the response is more than 0.1% off target.
function settle() {
  let t = 0;
  for (let i = 0; i < 4000; i += 1) {
    if (Math.abs(1 - at(i / 500)) > 0.001) t = i / 500;
  }
  return t + 0.002;
}

const total = settle();
const pts = [];
for (let i = 0; i <= n; i += 1) {
  const v = i === n ? 1 : at((total * i) / n);
  pts.push(+v.toFixed(3));
}
console.log(`duration: ${Math.round(total * 1000)}ms`);
console.log(`linear(${pts.join(', ')})`);
