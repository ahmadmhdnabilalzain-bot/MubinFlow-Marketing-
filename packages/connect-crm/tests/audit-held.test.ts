// A held lead stays held until it is really written, and a cursor we
// hand out is one we take back.
import { describe, expect, it } from "vitest";
import { memoryHeld, memoryLedger } from "../src";
import { CLIENT, json, lead, rig, type Route } from "./kit";

const none: Route = () => json(500, { message: "down" });
const flagged = () => lead({
  person: { email: "x.person@mailinator.com", lastName: "Khan" } });

describe("releasing a held lead", () => {
  it("keeps it when the ledger cannot be written", async () => {
    const good = memoryLedger();
    const r = await rig(none, { ledger: { ...good,
      put: async () => { throw new Error("disk full"); } } });
    const a: any = await r.crm.writeLead(r.cap, CLIENT, flagged());
    await r.crm.releaseLead(r.cap, CLIENT, a.id).catch(() => undefined);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toHaveLength(1);
  });
  it("keeps it when the stored write no longer fits", async () => {
    const held = memoryHeld();
    await held.add({ id: "old1", client: CLIENT, write: { provider: "x" },
      lead: { email: "a@b.example", at: 0 },
      verdict: { held: true, score: 90, reasons: ["old"] } as never });
    const r = await rig(none, { held });
    const b: any = await r.crm.releaseLead(r.cap, CLIENT, "old1");
    expect(b.ok).toBe(false);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toHaveLength(1);
  });
});

describe("a provider cursor with + and /", () => {
  it("is taken back and sent as it came", async () => {
    const r = await rig(() => json(200, { data: [], links: {} }));
    const a: any = await r.crm.readContacts(CLIENT,
      { provider: "hubspot", cursor: "bmV4dDo6+aWQ/OjpX==" });
    expect(a.ok).toBe(true);
    expect(new URL(r.seen[0]!.url).searchParams.get("after"))
      .toBe("bmV4dDo6+aWQ/OjpX==");
  });
});
