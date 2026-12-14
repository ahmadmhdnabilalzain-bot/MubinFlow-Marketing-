// Live interaction meter. Uses Event Timing: every pointer or key
// interaction reports input delay + handler + next paint.
const LIMIT = 200;

export function meter(out, worstEl) {
  const byId = new Map();
  const show = () => {
    const d = [...byId.values()].sort((a, b) => b - a);
    // INP drops the single worst per 50 interactions; <50 = worst.
    const inp = d[Math.floor(d.length / 50)] ?? 0;
    out.textContent = `${Math.round(inp)} ms`;
    out.dataset.grade = inp <= LIMIT ? 'good' : 'bad';
    worstEl.textContent = `${d.length} interactions seen`;
  };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (!e.interactionId) continue;
      byId.set(e.interactionId,
        Math.max(byId.get(e.interactionId) || 0, e.duration));
    }
    show();
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
}

// A deliberately bad handler so the meter can be seen failing.
export function block(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end) { /* hold the main thread */ }
}
