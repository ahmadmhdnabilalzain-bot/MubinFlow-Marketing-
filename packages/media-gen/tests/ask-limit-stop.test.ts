// A stop our team declared is looked at by the paid send itself, before
// anything marks the ask as about to go out.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { limited } from "../src/ask-limit";
import { STOPPED, withStopLook } from "../../../tools/lib/stop-look.mjs";

const ask = () => ({ jobs: fs.mkdtempSync(path.join(os.tmpdir(), "stop-")),
  work: "p1:frame", url: "https://provider.test/x", body: { a: 1 } });
const go = (a: ReturnType<typeof ask>, stopped: boolean) => {
  let sent = 0;
  return withStopLook(async () => stopped, () => limited(a,
    async () => ({ ok: true, sent: (sent += 1) }),
    (why) => ({ ok: false, message: why }))).then((got) => ({ got, sent }));
};

describe("a stop at the paid send", () => {
  it("sends nothing and leaves no mark", async () => {
    const a = ask();
    expect(await go(a, true)).toEqual({ sent: 0,
      got: { ok: false, message: STOPPED } });
    expect(fs.readdirSync(a.jobs)).toEqual([]);
  });
  it("sends where nobody said stop", async () => {
    expect((await go(ask(), false)).sent).toBe(1);
  });
});
