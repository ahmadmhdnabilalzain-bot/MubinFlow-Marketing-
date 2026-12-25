// Adapter interface. Any backend that implements `stream` plugs in:
//   stream({ messages, locale, signal }) -> AsyncIterable<UIEvent>
// UIEvent follows the AI SDK UI message stream parts:
//   start, text-start, text-delta, text-end, data-*, finish.
import { readSSE } from './sse.js';
import { turn } from './mock/turn.js';
import { replay } from './mock/stream.js';

const speedParam = () =>
  Number(new URLSearchParams(location.search).get('speed')) || 1;

// Talks to a server route that answers with text/event-stream.
export function sseAdapter(url = '/api/chat') {
  return {
    kind: 'sse',
    async *stream({ messages, locale, signal }) {
      const res = await fetch(url, {
        method: 'POST', signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages, locale, speed: speedParam() }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('text/event-stream')) {
        throw new Error('no-sse');
      }
      yield* readSSE(res, signal);
    },
  };
}

// In-browser replay of the same script, for static hosting and tests.
export function localMockAdapter() {
  return {
    kind: 'local-mock',
    async *stream({ messages, locale, signal }) {
      yield* replay(turn(messages, locale), { signal, speed: speedParam() });
    },
  };
}

// SSE first; if the route is missing, fall back and say so once.
export function createAdapter() {
  const sse = sseAdapter();
  const local = localMockAdapter();
  let current = sse;
  return {
    get kind() { return current.kind; },
    async *stream(args) {
      if (current === local) return yield* local.stream(args);
      let started = false;
      try {
        for await (const ev of sse.stream(args)) {
          started = true;
          yield ev;
        }
      } catch (err) {
        if (started || err.name === 'AbortError') throw err;
        current = local;
        yield* local.stream(args);
      }
    },
  };
}
