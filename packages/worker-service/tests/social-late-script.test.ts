// A video held until the wish judge passed it: its script is shown to
// the client only then, and it waits for their word as any script does.
import { describe, expect, it } from "vitest";
import { rig, stub } from "./social-order-kit";

const script = { en: "Voice: Fresh.", ar: "Voice: Fresh." };

describe("a script that comes with the senior's pass", () => {
  it("is filed as a script waiting for the client", async () => {
    const s = stub({}, { count: 1 });
    s.ports.senior = async (_c, _o, p) => ({ ok: true,
      piece: { ...p, form: "motion", files: [], script } }) as never;
    const r = rig(s);
    await r.tick();
    const p = (await r.state())!.pieces[0]!;
    expect([p.check, p.scripting?.status]).toEqual(["script", "open"]);
    expect((await r.keys()).some((k) => k.includes("script"))).toBe(true);
  });
});
