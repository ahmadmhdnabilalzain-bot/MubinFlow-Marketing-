// The cursors of the other visitors, as pure state the tests drive.
// A peer is dropped after `ttl` ms without news (a closed tab sends no
// goodbye), and only the `max` newest peers are kept. Positions ease
// toward their target with a damped step, not a straight line.
import { isGone, type Message } from "./protocol";

export interface Peer { x: number; y: number; tx: number; ty: number;
  seen: number }
export interface Peers {
  apply: (m: Message, now: number) => void;
  /** Drops the stale and eases the rest by `dt` ms. */
  step: (now: number, dt: number) => Map<string, Peer>;
  size: () => number;
  clear: () => void;
}

/** How far a damped step moves: 1 - e^(-dt/tau), tau about 90 ms. */
export const ease = (dt: number, tau = 90) => 1 - Math.exp(-dt / tau);

export function makePeers(own: string, max = 8, ttl = 6000): Peers {
  const map = new Map<string, Peer>();
  return {
    apply(m, now) {
      if (m.id === own) return;
      if (isGone(m)) { map.delete(m.id); return; }
      const p = map.get(m.id);
      if (p) { p.tx = m.x; p.ty = m.y; p.seen = now; return; }
      if (map.size >= max) {
        const oldest = [...map].sort((a, b) => a[1].seen - b[1].seen)[0];
        if (oldest) map.delete(oldest[0]);
      }
      map.set(m.id, { x: m.x, y: m.y, tx: m.x, ty: m.y, seen: now });
    },
    step(now, dt) {
      const k = ease(dt);
      for (const [id, p] of map) {
        if (now - p.seen > ttl) { map.delete(id); continue; }
        p.x += (p.tx - p.x) * k;
        p.y += (p.ty - p.y) * k;
      }
      return map;
    },
    size: () => map.size,
    clear: () => map.clear(),
  };
}

export interface Sender {
  send: (x: number, y: number, now: number, busy?: boolean) =>
    Message | null;
  flush: (now: number) => Message | null;
  pending: () => boolean;
  drop: () => void;
}

/** Sends at most one move every `gap` ms, and only when it has moved
 * by `min` of the mount. A move the gap (or a message still on the
 * road, `busy`) holds back is kept, and `flush` hands it over once the
 * gap has passed, so the place a pointer comes to rest is always
 * sent. */
export function makeSender(id: string, gap = 50, min = 0.002):
  Sender {
  let last = -Infinity, lx = -1, ly = -1;
  let held: { x: number; y: number } | null = null;
  const take = (x: number, y: number, now: number): Message => {
    last = now; lx = x; ly = y; held = null;
    return { id, x, y };
  };
  return {
    send(x, y, now, busy = false) {
      if (Math.hypot(x - lx, y - ly) < min) { held = null; return null; }
      if (busy || now - last < gap) { held = { x, y }; return null; }
      return take(x, y, now);
    },
    flush(now) {
      return held && now - last >= gap ? take(held.x, held.y, now) : null;
    },
    pending: () => held !== null,
    drop() { held = null; },
  };
}
