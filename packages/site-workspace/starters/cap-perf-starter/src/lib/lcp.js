// No imports on purpose: this runs before three.js is fetched.
// Resolve after LCP (or a timeout): heavy work waits behind the poster.
export function afterLcp(timeout = 2500) {
  return new Promise((resolve) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      resolve(performance.now());
    };
    try {
      new PerformanceObserver(() => setTimeout(go, 150))
        .observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* older browsers: fall through to the timer */ }
    setTimeout(go, timeout);
  });
}
