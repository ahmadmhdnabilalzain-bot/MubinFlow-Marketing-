// Sample a CSS easing (cubic-bezier or linear()) into 0..1 points.
function bezier(a, b, c, d) {
  const cx = 3 * a, bx = 3 * (c - a) - cx, ax = 1 - cx - bx;
  const cy = 3 * b, by = 3 * (d - b) - cy, ay = 1 - cy - by;
  const x = (t) => ((ax * t + bx) * t + cx) * t;
  const y = (t) => ((ay * t + by) * t + cy) * t;
  return (p) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i += 1) {
      const m = (lo + hi) / 2;
      if (x(m) < p) lo = m; else hi = m;
    }
    return y((lo + hi) / 2);
  };
}

// Linear interpolation across evenly spaced linear() stops.
function lerp(nums, p) {
  const x = p * (nums.length - 1);
  const i = Math.min(Math.floor(x), nums.length - 2);
  return nums[i] + (nums[i + 1] - nums[i]) * (x - i);
}

export function sample(css, n = 48) {
  const nums = css.match(/-?\d*\.?\d+/g).map(Number);
  let f;
  if (css.startsWith('cubic-bezier')) f = bezier(...nums);
  else f = (p) => lerp(nums, p);
  return Array.from({ length: n + 1 }, (_, i) => f(i / n));
}

// Path for a 120 x 64 svg; overshoot above 1 is kept visible.
export function path(css) {
  const pts = sample(css);
  return pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * 120;
    const y = 52 - v * 40;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
}
