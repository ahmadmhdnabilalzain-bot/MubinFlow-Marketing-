// A client whose folder is strict (4ki): every intake row still gets
// written, naming the order's job where one is filed.
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, ready, talk } from "./intake-gate-kit";

const AT = "2026-12-07T09:00:00.000Z";

async function strict() {
  const c = await gateChat();
  await c.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0042", strict: true, createdAt: AT });
  return c;
}
const rows = async (c: Awaited<ReturnType<typeof strict>>, word: string) =>
  (await marketingAsks(c.store, CLIENT))
    .filter((a) => a.words.includes(word));

describe("a strict client with no job filed yet", () => {
  it("raises the permit question's row", async () => {
    const c = await strict();
    const r = await c.say("Permit: none.", { ...talk("Noted."),
      floor: [{ field: "permits", value: "none" }] });
    expect(r.ok ? "" : r.message).toBe("");
    expect(await rows(c, "no permit number")).toHaveLength(1);
  });
  it("keeps words after paying, and tells the team", async () => {
    const c = await strict();
    await c.say("Permit 88. Licence DED 4432.",
      ready({ licence: "DED 4432" }));
    await c.h.chat.approve(CLIENT);
    await c.store.create(CLIENT, "signup-order", { id: "o-1",
      client: CLIENT, period: { start: "2026-12-01", end: "2026-12-31",
        days: 31 }, lines: [{ kind: "service", description: "Site",
        quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
      grossFils: 100, state: "paid", notices: [],
      createdAt: AT } as never);
    const r = await c.say("Please add our Saturday hours.");
    expect(r.ok ? "" : r.message).toBe("");
    expect(await rows(c, "after paying")).toHaveLength(1);
  });
});
