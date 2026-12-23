// A message that may have gone is never sent again; hours hold through
// a batch; a resumed send still reports everyone it reached.
import { describe, expect, it } from "vitest";
import {
  campaign, CLIENT, json, person, rig, START,
} from "./kit";

const two = () => ({ recipients: [person("amal"), person("bader")] });

describe("an answer that leaves the send unknown", () => {
  for (const [name, answer] of [
    ["a server error", json(502, { message: "bad gateway" })],
    ["a body that is not JSON", { status: 200, headers: {},
      body: new TextEncoder().encode("<html>") }],
  ] as const) {
    it(`is reported as unknown after ${name}`, async () => {
      const r = await rig({ post: () => answer });
      const a: any = await r.email.send(r.cap, CLIENT,
        campaign({ recipients: [person("amal")] }));
      expect(a.unknown).toEqual(["amal"]);
      expect(a.refused).toEqual([]);
    });
  }
});

describe("hours", () => {
  it("hold for each message of a batch", async () => {
    let now = "2026-12-07T13:54:00.000Z"; // 17:54 Gulf time
    const r = await rig({ post: () => {
      now = "2026-12-07T14:05:00.000Z"; return undefined;
    } }, { clock: { now: async () => ({ ok: true, instant: now }) }
    } as never, START);
    const a: any = await r.email.send(r.cap, CLIENT, campaign(two()));
    expect(a.code).toBe("outside-hours");
    expect(r.posts()).toHaveLength(1);
  });
  it("refuse a window too short for Mailgun to deliver in", async () => {
    const r = await rig({}, {}, "2026-12-07T13:58:00.000Z");
    const a: any = await r.email.send(r.cap, CLIENT, campaign(two()));
    expect(a.code).toBe("outside-hours");
    expect(r.posts()).toHaveLength(0);
  });
});

describe("a resumed send", () => {
  it("still lists those reached before the stop", async () => {
    let limited = true, now = START;
    const r = await rig({ post: (to) => limited && to.startsWith("bader")
      ? json(429, { message: "slow down" }) : undefined }, { waitMs: 1,
      clock: { now: async () => ({ ok: true, instant: now }) } } as never);
    const c = campaign({ ...two(), weeklyCap: 1 });
    expect((await r.email.send(r.cap, CLIENT, c) as any).code)
      .toBe("rate-limited");
    limited = false;
    now = "2026-12-07T07:01:00.000Z";
    const b: any = await r.email.send(r.cap, CLIENT, c);
    expect(b.sent.map((x: any) => x.id)).toEqual(["amal", "bader"]);
    expect(b.leftOut).toEqual([]);
  });
});

describe("a long suppression list", () => {
  it("is read past twenty pages", async () => {
    let page = 0;
    const r = await rig({ lists: { bounces: [{ address: "x@y.example",
      created_at: "Mon, 07 Dec 2026 01:00:00 UTC" }] } });
    r.world.paging = { get next() {
      return ++page < 30 ? "https://api.mailgun.net/v3/"
        + `mail.demobakery.example/bounces?p=${page}` : undefined;
    } };
    const a: any = await r.email.readSuppressions(CLIENT,
      { domain: "mail.demobakery.example" });
    expect(a.ok).toBe(true);
  });
});
