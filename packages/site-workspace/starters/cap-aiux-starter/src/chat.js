// Conversation store: messages as parts, one active stream, abort.
// Rendering is injected through `view`, so this file has no DOM.
export function createChat({ adapter, view, getLocale, onBusy }) {
  const messages = [];
  let ac = null;
  let epoch = 0;

  async function run() {
    const ctl = new AbortController();
    ac = ctl;
    const mine = epoch;
    onBusy?.(true);
    const msg = { role: 'assistant', parts: [] };
    const h = view.beginAssistant(msg);
    let state;
    try {
      const wire = messages.map(toWire);
      for await (const ev of adapter.stream({ messages: wire,
        locale: getLocale(), signal: ctl.signal })) apply(msg, ev, h);
      // A cancelled reader ends the stream quietly: report it as stopped.
      if (ctl.signal.aborted) state = 'stopped';
    } catch (err) {
      state = err.name === 'AbortError' ? 'stopped' : 'error';
    }
    if (mine !== epoch) return; // reset while streaming: drop silently
    view.endAssistant(h, msg, state);
    ac = null;
    onBusy?.(false);
    messages.push(msg);
  }

  function apply(msg, ev, h) {
    if (ev.type === 'text-start') msg.parts.push({ type: 'text', text: '' });
    else if (ev.type === 'text-delta') {
      const p = msg.parts.at(-1);
      p.text += ev.delta;
      view.text(h, p, ev.delta);
    } else if (ev.type.startsWith('data-')) {
      const part = { type: ev.type, data: ev.data, id: ev.id };
      msg.parts.push(part);
      view.card(h, part);
    }
  }

  return {
    messages,
    get busy() { return ac !== null; },
    start: () => run(),
    stop: () => ac?.abort(),
    send(text, value) {
      if (ac) return Promise.resolve();
      const m = { role: 'user', text, value };
      messages.push(m);
      view.user(m);
      return run();
    },
    reset() { epoch += 1; ac?.abort(); messages.length = 0; },
  };
}

// Carries both `text` (mock) and UIMessage `parts` (a real AI SDK route).
function toWire(m) {
  const text = m.role === 'user' ? m.text : m.parts
    .filter((p) => p.type === 'text').map((p) => p.text).join('');
  return { role: m.role, text, value: m.value,
    parts: [{ type: 'text', text }] };
}
