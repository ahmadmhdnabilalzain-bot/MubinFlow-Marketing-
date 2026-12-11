// Klaviyo: lists and flows read; nothing is written.
import { describe, expect, it } from "vitest";
import { CLIENT, json, rig, type Route } from "./kit";

const ok = (a: any) => {
  expect(a.ok, JSON.stringify(a)).toBe(true); return a;
};
const kl: Route = (r, u) => {
  if (u.origin !== "https://a.klaviyo.com") return undefined;
  if (u.pathname === "/api/lists") {
    return u.searchParams.get("page[cursor]") === "c2"
      ? json(200, { data: [{ type: "list", id: "B2", attributes: {
        name: "VIP", opt_in_process: "single_opt_in" } }], links: {} })
      : json(200, { data: [{ type: "list", id: "A1", attributes: {
        name: "Newsletter", opt_in_process: "double_opt_in",
        created: "2026-01-01T00:00:00+00:00" } }], links: { next:
        "https://a.klaviyo.com/api/lists?page%5Bcursor%5D=c2" } });
  }
  if (u.pathname === "/api/flows") {
    return json(200, { data: [{ type: "flow", id: "F1", attributes: {
      name: "Welcome", status: "live", archived: false,
      trigger_type: "Added to List" } }], links: { next:
      "https://evil.example/api/flows?page%5Bcursor%5D=zz" } });
  }
  return undefined;
};

describe("Klaviyo reads", () => {
  it("reads lists with the revision header and follows the cursor",
    async () => {
      const r = await rig(kl);
      const a = ok(await r.crm.readLists(CLIENT, {}));
      expect(a.items.map((l: any) => l.name)).toEqual(["Newsletter",
        "VIP"]);
      expect(a.items[0].optIn).toBe("double_opt_in");
      const h = r.seen[0]!.headers;
      expect(h["revision"]).toBe("2026-10-15");
      expect(h["authorization"]).toBe(`Klaviyo-API-Key ${r.keys["klaviyo"]}`);
      expect(r.seen.every((q) => q.method === "GET")).toBe(true);
    });

  it("reads flows and ignores a next link off Klaviyo's host",
    async () => {
      const r = await rig(kl);
      const a = ok(await r.crm.readFlows(CLIENT, {}));
      expect(a.items[0]).toMatchObject({ name: "Welcome", status: "live",
        triggerType: "Added to List", archived: false });
      expect(a.partial).toBe(false);
      expect(r.seen).toHaveLength(1);
    });
});
