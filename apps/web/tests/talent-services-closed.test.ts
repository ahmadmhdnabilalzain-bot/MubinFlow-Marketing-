// LEDGER 4wc: the services that talent does (UGC, photography,
// videography) stay closed to clients: no chat, no launch, not open.
import { describe, expect, it } from "vitest";
import { SERVICE_CHATS, serviceChat } from "../src/lib/service-chats";

describe("services of outside talent stay closed to clients", () => {
  for (const id of ["ugc", "photography", "videography"]) {
    it(`${id} is not open, not launched, and has no chat`, () => {
      const s = serviceChat(id);
      expect(s).not.toBeNull();
      expect(s).toMatchObject({ open: false, launch: false,
        route: null, intake: null });
    });
  }
  it("no open service is a talent service", () => {
    const open = SERVICE_CHATS.filter((s) => s.open).map((s) => s.id);
    for (const id of ["ugc", "photography", "videography", "influencer"]) {
      expect(open).not.toContain(id);
    }
  });
});
