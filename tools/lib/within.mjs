// A time limit on one call, so no hung call holds an order for ever.

/** Runs `run(signal)`; past `ms` the signal aborts and the call throws,
 * whether or not the callee listens to the signal. */
export async function within(ms, what, run) {
  const stop = new AbortController();
  let timer;
  const late = new Promise((_, no) => {
    timer = setTimeout(() => {
      const e = new Error(`${what} timed out: no answer within ${ms} ms`);
      e.name = 'TimeoutError';
      stop.abort(e);
      no(e);
    }, ms);
  });
  try {
    return await Promise.race([run(stop.signal), late]);
  } finally {
    clearTimeout(timer);
  }
}

/** `fetch` bounded to `ms`, the reading of the answer included. */
export const limitedFetch = (f, ms, what) => (url, init = {}) =>
  within(ms, what, async (signal) => {
    const r = await f(url, { ...init, signal });
    const body = await r.arrayBuffer();
    return new Response(body.byteLength ? body : null,
      { status: r.status, headers: r.headers });
  });
