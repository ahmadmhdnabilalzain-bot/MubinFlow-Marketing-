// A talk record with no turns is the old one-way record: no store
// keeps one.
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const A = "00000000-0000-4000-8000-00000000000a";
const oneWay = { id: A, client: CLIENT, asker: "copywriter",
  to: "project-manager", askerTask: A, consultTask: A, n: 1,
  question: "Warm?", state: "answered", answer: "Warm.",
  channel: "consult", askedAt: AT, answeredAt: AT };

describe("an old one-way record", () => {
  it.each([["no turns", {}], ["empty turns", { turns: [] }]])(
    "is refused with %s", async (_name, more) => {
      const r = await m2aRig();
      const w = await r.ports.store.create(CLIENT, "consult",
        { ...oneWay, ...more } as never);
      expect(w.ok).toBe(false);
    });
});
