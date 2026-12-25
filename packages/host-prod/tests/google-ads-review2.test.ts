// A second review of the Google Ads path: names of their own, ending a
// dead link, a choice that survives, figures of our campaigns only, the
// account's currency and accounts that could not be read.
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import {
  chosen, connection, of, script, seen, signIn, world,
} from "./threads-google-kit";

const unlink = (h: any) => h.ports.connector.unlink(h.capabilities.link,
  CLIENT, "google-ads");
const view = (h: any) => of(h, "google-ads").accounts!(CLIENT);
const pick = (h: any, id: string) =>
  of(h, "google-ads").choose!(h.capabilities.link, CLIENT, id);
const running = async () => {
  const g = await chosen();
  const made = await g.build();
  await g.held(made);
  await g.start(made);
  return g;
};

describe("a second build", () => {
  it("has names of its own after a change of budget or day", async () => {
    const g = await chosen();
    expect(await g.build()).toMatchObject({ ok: true });
    expect(await g.build("2026-12-09")).toMatchObject({ ok: true });
    expect(script.names.size).toBe(4);
  });
  it("is made in the account chosen on the build day", async () => {
    const g = await chosen();
    expect(await g.build()).toMatchObject({ ok: true });
    await g.pick("1111111111");
    seen.length = 0;
    // the machine plans anew when the choice changes
    expect(await g.build("2026-12-08", undefined, "1111111111"))
      .toMatchObject({ ok: true });
    expect(seen.some((x) => x.url.includes("/1111111111/")
      && x.url.endsWith(":mutate"))).toBe(true);
  });
  it("is refused when its days are over", async () => {
    const g = await chosen();
    g.time.add(60 * 86_400_000);
    seen.length = 0;
    expect(await g.build()).toMatchObject({ ok: false, mend: "ended" });
    expect(seen.filter((x) => x.url.endsWith(":mutate"))).toEqual([]);
  });
});

describe("disconnecting", () => {
  it("counts a campaign removed in Google as stopped", async () => {
    const g = await running();
    script.pauseDown = true;
    script.status = "REMOVED";
    expect(await unlink(g.h)).toMatchObject({ ok: true });
  });
  it.each(["revoked at Google", "lapsed here"])(
    "is allowed with a dead sign-in (%s), and says so", async (how) => {
      const g = await running();
      script.token = "invalid_grant";
      if (how === "lapsed here") await g.renew();
      expect(await unlink(g.h)).toMatchObject({ ok: true });
      expect((await connection(g.h, "google-ads"))!.state).toBe("revoked");
      const rec = pgRecords(g.h.db, g.h.time.iso);
      const all = async (c: string) => (await rec.list<any>(c, ""))
        .map((x) => JSON.stringify(x.value)).join();
      expect(await all("senior-queue")).toContain("may still run");
      expect(await all("client-message")).toContain("press Pause");
    });
  it("stays linked while Google is only not answering", async () => {
    const g = await running();
    script.pauseDown = true;
    script.token = "down";
    expect(await unlink(g.h)).toMatchObject({ ok: false });
    expect((await connection(g.h, "google-ads"))!.state).toBe("linked");
  });
});

describe("connecting again", () => {
  it.each(["linked", "lapsed"])("keeps the chosen account when the old "
    + "link was %s", async (state) => {
    const g = await chosen();
    if (state === "lapsed") {
      script.token = "invalid_grant";
      await g.renew();
      script.token = "ok";
    }
    await (await signIn(g.h, "google-ads")).done();
    expect(await view(g.h)).toMatchObject({ customer: "2222222222" });
  });
});

describe("the accounts of a sign-in", () => {
  it("chooses none when one could not be read, and says so", async () => {
    const { h } = await world();
    script.unreadable = "2222222222";
    await (await signIn(h, "google-ads")).done();
    const v = await view(h);
    expect(v).toMatchObject({ unread: 1 });
    expect(v.customer).toBeUndefined();
  });
  it("refuses an account that is not in dirhams", async () => {
    const { h } = await world();
    script.currency = "USD";
    await (await signIn(h, "google-ads")).done();
    expect(await pick(h, "2222222222")).toMatchObject({ ok: false,
      message: expect.stringContaining("dirhams") });
  });
});

describe("the figures", () => {
  it("count this order's campaigns only, and no reach", async () => {
    const g = await running();
    const t = await g.doors.ports.run.totals(CLIENT, "o1", "google",
      "2026-12-08", "2027-01-06");
    expect(t).toEqual({ spendAed: 25, clicks: 12, results: 2 });
  });
  it("give the whole account for the time before we started",
    async () => {
      const g = await running();
      const t = await g.doors.ports.run.totals(CLIENT, "o1", "google",
        "2026-11-08", "2026-12-07");
      expect(t).toMatchObject({ spendAed: 50, clicks: 24 });
    });
});

describe("two renewals at once", () => {
  it("leave one link standing", async () => {
    const g = await chosen();
    const both = await Promise.all([g.renew(), g.renew()]);
    expect(both.some((r) => (r as { ok: boolean }).ok)).toBe(true);
    expect((await connection(g.h, "google-ads"))!.state).toBe("linked");
    expect(await view(g.h)).toMatchObject({ customer: "2222222222" });
  });
});
