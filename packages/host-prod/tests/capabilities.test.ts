import { describe, expect, it } from "vitest";
import { CLIENT, consents, freshDb, host, scriptedX } from "./kit";

describe("capability rows follow the link", () => {
  it("are written when a platform is linked and removed at unlink",
    async () => {
      const x = scriptedX();
      const h = await host(await freshDb(), { http: { x: x.http },
        sleep: async () => {} });
      const rows = async () => {
        const l: any = await h.ports.store.list(CLIENT, "capability");
        return l.records.map((r: any) => r.record.platform);
      };
      expect(await rows()).toEqual([]);
      const l: any = await h.ports.connector.link(h.capabilities.link,
        CLIENT, { platform: "x", wayIn: "operator-app", credential:
          "USER-token-1234", accountLabelData: "Bakery", consents });
      expect(l.ok).toBe(true);
      const after = await rows();
      expect(after.length).toBeGreaterThan(3);
      expect(new Set(after)).toEqual(new Set(["x"]));
      const u: any = await h.ports.connector.unlink(h.capabilities.link,
        CLIENT, "x");
      expect(u.ok).toBe(true);
      expect(await rows()).toEqual([]);
      await h.close();
    });
});
