// Replays turn events with realistic token timing. Seeded, so shots
// repeat. First-token latency, per-word jitter and punctuation pauses.
export const TIMING = { first: 520, base: 24, jitter: 26, pause: 150,
  card: 380 };

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function tokens(str) {
  return str.match(/\S+\s*/g) || [];
}

export function delayFor(tok, r, t = TIMING) {
  const gap = t.base + r() * t.jitter;
  return /[.,;:!?،؛؟]\s*$/.test(tok) ? gap + t.pause : gap;
}

const sleep = (ms, signal) => new Promise((res, rej) => {
  const id = setTimeout(res, ms);
  signal?.addEventListener('abort', () => {
    clearTimeout(id);
    rej(new DOMException('Aborted', 'AbortError'));
  }, { once: true });
});

// Async generator: yields each event after its natural delay.
export async function* replay(events, { signal, speed = 1, seed = 7 } = {}) {
  const r = rng(seed);
  let first = true;
  for (const ev of events) {
    if (ev.type === 'text-delta') {
      if (first) { await sleep(TIMING.first / speed, signal); first = false; }
      for (const tok of tokens(ev.delta)) {
        await sleep(delayFor(tok, r) / speed, signal);
        yield { ...ev, delta: tok };
      }
      continue;
    }
    if (ev.type.startsWith('data-')) await sleep(TIMING.card / speed, signal);
    yield ev;
  }
}
