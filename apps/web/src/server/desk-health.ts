// Whether the chat desk can move talks, one for the whole process: the
// ticker says when a tick ends and how, and the health address reads it.
// Kept apart so that asking loads nothing of the desk.
type Desk = { down: boolean; ended: number };
const slot = globalThis as unknown as { __mubinDeskHealth?: Desk };

export const TICK_MS = 5_000;
/** Ticks overlap, so one long turn holds no other: where none has ended
 * for this many rounds, the desk hangs. */
export const HUNG_ROUNDS = 12;

/** A tick ended, or the ticker started; `down` where it failed. */
export const noteDesk = (down: boolean) => {
  slot.__mubinDeskHealth = { down, ended: Date.now() };
};

export const deskIsDown = () => {
  const d = slot.__mubinDeskHealth;
  return d !== undefined
    && (d.down || Date.now() - d.ended > HUNG_ROUNDS * TICK_MS);
};
