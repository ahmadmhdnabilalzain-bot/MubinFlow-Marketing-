// The site address a client typed: only a public https name is called.
import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

const ask = async (baseUrl: string) => {
  const seen: string[] = [];
  const r = await rig({ opts: { allowLoopback: false,
    site: () => ({ baseUrl, user: "editor", tokenRef: "x" }),
    http: async (q) => { seen.push(q.url); throw new Error("no"); } } });
  const a: any = await r.wp.siteCheck(CLIENT);
  return { a, seen };
};

describe("a site address", () => {
  it.each(["https://127.0.0.1", "https://10.0.0.5", "https://[::1]",
    "https://169.254.169.254", "https://192.168.1.4",
    "https://localhost", "https://intranet", "https://box.internal",
    "https://nas.local:8443", "https://2130706433"])(
    "refuses %s before anything is sent", async (url) => {
      const { a, seen } = await ask(url);
      expect(a).toMatchObject({ ok: false, code: "not-connected" });
      expect(a.message).toContain("address");
      expect(seen).toHaveLength(0);
    });
});
