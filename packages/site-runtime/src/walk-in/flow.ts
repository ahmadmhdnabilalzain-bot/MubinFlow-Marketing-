// Every way in and out. The address is the only source of truth: a
// press writes the address, and the address moves the camera, so the
// back button, Escape, a shared link and a press all agree.

export interface FlowPort {
  /** Writes a new address ("#/id" or "#") into history. */
  go(hash: string): void;
  back(): void;
  enter(leaf: number, instant: boolean): void;
  leave(leaf: number): void;
  face(leaf: number): void;
}

export interface Flow {
  route(id: string | null, instant?: boolean): void;
  press(leaf: number): void;
  close(): void;
  turn(step: number): void;
  show(leaf: number): void;
  scrolled(progress: number): void;
  inside(): number | null;
  facing(): number;
}

export const slugOfHash = (hash: string): string | null =>
  /^#\/([a-z0-9-]+)$/.exec(hash)?.[1] ?? null;

export function createFlow(ids: string[], port: FlowPort): Flow {
  let inside: number | null = null, facing = 0;
  // true only when this visit walked in itself, so going back is safe
  let pushed = false;
  const show = (leaf: number): void => {
    const next = Math.max(0, Math.min(ids.length - 1, leaf));
    if (next === facing || inside !== null) return;
    facing = next;
    port.face(next);
  };
  return {
    route(id, instant = false) {
      const next = id === null ? -1 : ids.indexOf(id);
      if (next === -1) {
        if (inside === null) return;
        const was = inside;
        inside = null; pushed = false;
        port.leave(was);
      } else if (next !== inside) {
        inside = next; facing = next;
        port.enter(next, instant);
      }
    },
    press(leaf) {
      const id = ids[leaf];
      if (id === undefined || inside !== null) return;
      pushed = true;
      port.go(`#/${id}`);
    },
    close() {
      if (inside === null) return;
      if (pushed) port.back(); else port.go("#");
    },
    turn: (step) => show(facing + step),
    show,
    scrolled: (p) => show(Math.round(p * (ids.length - 1))),
    inside: () => inside,
    facing: () => facing,
  };
}
