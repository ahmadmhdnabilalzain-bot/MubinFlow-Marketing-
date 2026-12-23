// A push address is looked at again when the push is sent: nothing
// goes to this machine or a private network.
import { createECDH, randomBytes } from "node:crypto";
import { lookup as dnsLookup } from "node:dns";
import { describe, expect, it, vi } from "vitest";
import webpush from "web-push";
import { webPushPort, type WebSub } from "../src";
import { publicLookup } from "../src/port";

const names: Record<string, string> = {
  "inside.example.net": "10.0.0.5", "loop.example.net": "127.0.0.1",
  "six.example.net": "fd00::1", "out.example.net": "93.184.216.34" };
vi.mock("node:dns/promises", () => ({ lookup: async (h: string) =>
  [{ address: names[h] ?? "93.184.216.34" }] }));
vi.mock("node:dns", () => ({ lookup: vi.fn() }));

const e = createECDH("prime256v1"); e.generateKeys();
const sub = (endpoint: string): WebSub => ({ id: "s", client: "a",
  user: "u", lang: "en", createdAt: "2026-12-20T08:00:00Z", kind: "web",
  endpoint, keys: { p256dh: e.getPublicKey().toString("base64url"),
    auth: randomBytes(16).toString("base64url") } });
const vapid = { subject: "https://example.test",
  ...webpush.generateVAPIDKeys() };
const payload = { title: "t", body: "b", url: "/", tag: "t",
  kind: "site-live" as const, lang: "en" as const };

describe("where a push goes", () => {
  it("never to a private or local machine", async () => {
    const sent = vi.spyOn(webpush, "sendNotification")
      .mockResolvedValue({} as never);
    const port = webPushPort(vapid);
    for (const h of ["inside", "loop", "six"]) {
      expect(await port.send(sub(`https://${h}.example.net/p`), payload))
        .toBe("failed");
    }
    expect(await port.send(sub("https://127.0.0.1/p"), payload))
      .toBe("failed");
    expect(sent).not.toHaveBeenCalled();
    expect(await port.send(sub("https://out.example.net/p"), payload))
      .toBe("sent");
    expect(sent).toHaveBeenCalledTimes(1);
    sent.mockRestore();
  });
  it("judges the address the connection is made to", async () => {
    vi.mocked(dnsLookup).mockImplementation(((_h: string, _o: unknown,
      cb: (err: null, a: object[]) => void) =>
      cb(null, [{ address: "192.168.1.9", family: 4 }])) as never);
    const err = await new Promise((done) => publicLookup(
      "moved.example.net", { all: false } as never, done as never));
    expect(String(err)).toContain("private");
  });
});
