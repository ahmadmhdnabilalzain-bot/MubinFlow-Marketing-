// A short history of pointer positions with ages, for trails.
export type Mark = { x: number; y: number; t: number };

export class MarketingHistory {
  readonly marks: Mark[] = [];
  constructor(private max: number) {}
  push(x: number, y: number, t: number): void {
    this.marks.push({ x, y, t });
    if (this.marks.length > this.max) this.marks.shift();
  }
  /** Drops marks older than `age` seconds. */
  prune(t: number, age: number): void {
    while (this.marks.length && t - this.marks[0]!.t > age)
      this.marks.shift();
  }
  get last(): Mark | undefined { return this.marks[this.marks.length - 1]; }
}

/** A fixed-length trail: once per 1/60 s the head spot goes in at the
 * front and the oldest drops off the end. A head that stands still
 * fills the trail with its own spot, so the tail folds into it. */
export function trailPush(pts: { x: number; y: number }[],
  c: { acc: number; hx: number; hy: number }, dt: number,
  step = 1 / 60): void {
  c.acc += dt;
  for (let n = 0; c.acc >= step && n < 8; n++) {
    c.acc -= step;
    for (let i = pts.length - 1; i > 0; i--) {
      pts[i]!.x = pts[i - 1]!.x; pts[i]!.y = pts[i - 1]!.y;
    }
    pts[0]!.x = c.hx; pts[0]!.y = c.hy;
  }
  if (c.acc > step) c.acc = 0;
}
