// The browser's own control channel, on the machine only. One socket to
// the page in front; a new tab a site opens takes over from the old one.
const LIST = 'http://127.0.0.1:9222/json/list';

/** A socket that answers `send` with the result of that call. */
export function wire(ws, onEvent = () => {}) {
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method) return onEvent(m.method, m.params, send);
    const w = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) w?.no(new Error(m.error.message));
    else w?.yes(m.result);
  };
  ws.onclose = () => {
    for (const w of waiting.values()) w.no(new Error('the page closed'));
    waiting.clear();
  };
  function send(method, params = {}) {
    return new Promise((yes, no) => {
      waiting.set(++id, { yes, no });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  return send;
}

function opened(ws) {
  return new Promise((yes, no) => {
    ws.onopen = yes;
    ws.onerror = () => no(new Error('no page to talk to'));
  });
}

/** `send` and `evaluate` on the page in front. `setup` runs on every
 * newly taken page, so a phone stays a phone in a new tab. */
export function pageChannel({ setup, onEvent, fetchFn = fetch,
  Socket = WebSocket }) {
  let current = null;
  async function channel() {
    const all = await (await fetchFn(LIST)).json();
    const page = all.find((t) => t.type === 'page');
    if (!page) throw new Error('the browser shows no page');
    if (current?.id === page.id) return current.send;
    current?.ws.close();
    const ws = new Socket(page.webSocketDebuggerUrl);
    await opened(ws);
    current = { id: page.id, ws, send: wire(ws, onEvent) };
    await setup(current.send);
    return current.send;
  }
  const send = async (method, params) =>
    (await channel())(method, params);
  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression,
      returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('the page script failed');
    return r.result.value;
  }
  return { send, evaluate };
}
