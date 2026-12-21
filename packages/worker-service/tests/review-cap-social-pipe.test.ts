// Review of cm-ss-picture-pipe (cap-social): faults pinned by tests
// that failed before the fix.
import { describe, expect, it } from "vitest";
import { lookPort, type PicturePipe } from "../src/social-look";
import { rig, stub } from "./social-order-kit";
import type { SocialPiece } from "../src/social-order-types";

const down = async (_p: SocialPiece[]): Promise<SocialPiece[]> => {
  throw new Error("fal is down"); };

describe("a port that fails never costs the made set", () => {
  for (const port of ["people", "look"] as const) {
    it(`${port} throwing keeps the pieces and makes nothing twice`,
      async () => {
        const s = stub();
        (s.ports as { pipe?: PicturePipe }).pipe = { [port]: down };
        const r = rig(s);
        await r.tick().catch(() => undefined);
        r.hours(1);
        await r.tick().catch(() => undefined);
        expect(s.calls.make).toBe(1);
        const st = await r.state() as { pieces: unknown[] };
        expect(st.pieces).toHaveLength(3);
      });
  }
});

describe("a look that does not exist is said at once", () => {
  it("lookPort refuses a mistyped name", () => {
    const io = { read: async () => new Uint8Array(), write: async () => {} };
    expect(() => lookPort("halftone-generatr", io)).toThrow(/no look/);
  });
});
