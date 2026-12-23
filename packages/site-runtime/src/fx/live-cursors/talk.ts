// When a pointer's place goes out: one message on the road at a time, so
// none overtakes another, and the place where it comes to rest is always
// sent. State only; the tests drive the clock and the road.
import type { Message } from "./protocol";
import type { Sender } from "./peers";

export interface Road {
  now: () => number;
  later: (f: () => void, ms: number) => number;
  cancel: (id: number) => void;
  send: (m: Message) => Promise<unknown>;
}
export interface Talker { move: (x: number, y: number) => void;
  start: () => void; stop: () => void }

export function makeTalker(sender: Sender, road: Road): Talker {
  let busy = false, timer = 0, on = true;
  const go = (m: Message) => {
    busy = true;
    const free = () => { busy = false; arm(); };
    road.send(m).then(free, free);
  };
  /** Looks again soon while a place still waits to be sent. */
  const arm = () => {
    if (on && !busy && !timer && sender.pending()) {
      timer = road.later(rest, 60);
    }
  };
  const rest = () => {
    timer = 0;
    const m = busy ? null : sender.flush(road.now());
    if (m) go(m); else arm();
  };
  return {
    move(x, y) {
      if (!on) return;
      const m = sender.send(x, y, road.now(), busy);
      if (m) go(m); else arm();
    },
    start() { on = true; },
    stop() {
      on = false;
      road.cancel(timer); timer = 0;
      sender.drop();
    },
  };
}
