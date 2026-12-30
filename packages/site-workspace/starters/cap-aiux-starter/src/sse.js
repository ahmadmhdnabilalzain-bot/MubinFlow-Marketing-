// Minimal server-sent-events reader over fetch(). Yields parsed JSON
// payloads; ends on the `[DONE]` sentinel or when the body closes.
export async function* readSSE(response, signal) {
  const reader = response.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  signal?.addEventListener('abort', () => reader.cancel(), { once: true });
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buf += dec.decode(value, { stream: true });
    const frames = buf.split('\n\n');
    buf = frames.pop();
    for (const f of frames) {
      const data = f.split('\n').filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trim()).join('\n');
      if (data === '[DONE]') return;
      if (data) yield JSON.parse(data);
    }
  }
}
