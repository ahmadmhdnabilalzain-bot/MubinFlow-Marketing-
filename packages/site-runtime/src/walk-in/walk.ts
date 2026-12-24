// The moves of the opening: which leaf faces the visitor, walking in
// to a product's page, and coming back to the same panel.

export interface WalkPort {
  /** Travels in; settles when the screen is where the page draws it. */
  enter(leaf: number): Promise<void>;
  leave(leaf: number): void;
  face(leaf: number): void;
  /** Goes to the product's own page. */
  open(leaf: number): void;
}

export interface Walk {
  press(leaf: number): void;
  /** Turns round on the way in. */
  cancel(): void;
  /** Returned from the product's page. */
  back(leaf: number): void;
  turn(step: number): void;
  show(leaf: number): void;
  scrolled(progress: number): void;
  walking(): number | null;
  facing(): number;
}

export function createWalk(count: number, port: WalkPort): Walk {
  let walking: number | null = null, facing = 0, turn = 0;
  const show = (leaf: number): void => {
    const next = Math.max(0, Math.min(count - 1, leaf));
    if (next === facing || walking !== null) return;
    facing = next;
    port.face(next);
  };
  return {
    press(leaf) {
      if (leaf < 0 || leaf >= count || walking !== null) return;
      const mine = ++turn;
      walking = facing = leaf;
      void port.enter(leaf).then(() => {
        if (mine === turn) port.open(leaf);
      });
    },
    cancel() {
      if (walking === null) return;
      const was = walking;
      turn++;
      walking = null;
      port.leave(was);
    },
    back(leaf) {
      turn++;
      walking = null;
      facing = leaf;
      port.face(leaf);
      port.leave(leaf);
    },
    turn: (step) => show(facing + step),
    show,
    scrolled: (p) => show(Math.round(p * (count - 1))),
    walking: () => walking,
    facing: () => facing,
  };
}
