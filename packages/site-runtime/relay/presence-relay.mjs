// The live-cursors relay: one small `fetch` handler, no dependency, no
// database. Visitors of a page listen with GET (server-sent events) and
// speak with POST; the relay passes each position to the others in the
// same room and forgets it. It keeps nothing on disk, writes no log,
// reads no address and sets no cookie. It must run as ONE long-lived
// process (Node, Deno, Bun, a small free virtual machine): a host that
// starts a fresh isolate per request cannot hold the listeners.
//
//   const relay = createRelay({ path: '/mf-presence' });
//   relay.handle(request) -> Promise<Response>
const ID = /^[a-z0-9]{8,16}$/;
const ROOM = /^[a-z0-9/_-]{1,64}$/;
const MAX_BYTES = 128;

const round = (n) => Math.round(n * 1000) / 1000;
const share = (n) => typeof n === 'number' && Number.isFinite(n)
  ? round(Math.min(1, Math.max(0, n))) : null;

/** The text of a message to pass on, or null; only id and position
 * (or id and gone) ever leave the relay. */
export function clean(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES) return null;
  let r;
  try { r = JSON.parse(text); } catch { return null; }
  if (!r || typeof r !== 'object' || !ID.test(r.id ?? '')) return null;
  if (r.gone === true) return JSON.stringify({ id: r.id, gone: true });
  const x = share(r.x), y = share(r.y);
  return x === null || y === null ? null
    : JSON.stringify({ id: r.id, x, y });
}

const head = { 'cache-control': 'no-store', 'x-content-type-options':
  'nosniff' };
const say = (status, body = null) => new Response(body, { status,
  headers: head });

/** The text of a body, or '' as soon as it passes the limit: the
 * rest of a long message is never held in memory. */
async function short(req) {
  let text = '', size = 0;
  const dec = new TextDecoder();
  for await (const part of req.body ?? []) {
    size += part.byteLength;
    if (size > MAX_BYTES) return '';
    text += dec.decode(part, { stream: true });
  }
  return text + dec.decode();
}

export function createRelay(o = {}) {
  const path = o.path ?? '/mf-presence';
  const maxRoom = o.maxPerRoom ?? 64, maxRooms = o.maxRooms ?? 256;
  const perSecond = o.perSecond ?? 40, beat = o.heartbeatMs ?? 25000;
  const hosts = o.allowHosts ?? null;
  const rooms = new Map();
  const rate = new Map();
  const enc = new TextEncoder();
  const sweep = setInterval(() => rate.clear(), 1000);
  sweep.unref?.();

  const fresh = (id) => {
    const n = (rate.get(id) ?? 0) + 1;
    rate.set(id, n);
    return n <= perSecond;
  };
  const sameSite = (req) => {
    const origin = req.headers.get('origin');
    if (!origin) return true;
    let host;
    try { host = new URL(origin).host; } catch { return false; }
    return hosts ? hosts.includes(host) : host === req.headers.get('host');
  };
  const fan = (room, text, from) => {
    for (const [id, send] of rooms.get(room) ?? []) {
      if (id !== from) send(enc.encode(`data: ${text}\n\n`));
    }
  };
  function listen(room, id) {
    let set = rooms.get(room);
    if (!set && rooms.size >= maxRooms) return say(503);
    if (set && set.size >= maxRoom) return say(503);
    if (!set) rooms.set(room, set = new Map());
    let timer, mine;
    const body = new ReadableStream({
      start(c) {
        mine = (b) => { try { c.enqueue(b); } catch { /* closed */ } };
        set.set(id, mine);
        c.enqueue(enc.encode('retry: 4000\n\n'));
        timer = setInterval(() => c.enqueue(enc.encode(': \n\n')), beat);
        timer.unref?.();
      },
      cancel() {
        clearInterval(timer);
        // a newer stream under this id has taken its place
        if (set.get(id) !== mine) return;
        set.delete(id);
        if (!set.size) rooms.delete(room);
        else fan(room, JSON.stringify({ id, gone: true }), id);
      },
    });
    return new Response(body, { headers: { ...head,
      'content-type': 'text/event-stream' } });
  }
  async function speak(req, room) {
    const text = clean(await short(req));
    if (!text) return say(400);
    const m = JSON.parse(text);
    if (!fresh(m.id)) return say(429);
    fan(room, text, m.id);
    return say(204);
  }
  return {
    async handle(req) {
      const u = new URL(req.url);
      if (u.pathname !== path) return say(404);
      const room = u.searchParams.get('room') ?? '';
      if (!ROOM.test(room)) return say(400);
      if (!sameSite(req)) return say(403);
      if (req.method === 'GET') {
        const id = u.searchParams.get('id') ?? '';
        return ID.test(id) ? listen(room, id) : say(400);
      }
      return req.method === 'POST' ? speak(req, room) : say(405);
    },
    /** Counts only; nothing that names a visitor. */
    stats: () => ({ rooms: rooms.size,
      listeners: [...rooms.values()].reduce((n, s) => n + s.size, 0) }),
    close() { clearInterval(sweep); rooms.clear(); },
  };
}
