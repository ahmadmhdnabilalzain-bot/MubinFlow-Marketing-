import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { FORM_COLLECTION } from "../src/social-form";
import {
  cleanHandle, MAX_RIVALS, studyOrder, type Entry, type Role,
} from "../src/study-order";

const form = (handle?: string) => ({ goal: "more-bookings", package: 1,
  platforms: handle === undefined ? [{ platform: "tiktok", handle: "t" }]
    : [{ platform: "tiktok", handle: "tt" },
      { platform: "Instagram", handle }], answers: {} });

async function world(handle?: string) {
  const r = memoryRecords();
  await r.put(FORM_COLLECTION, "acme/o1", form(handle));
  return r;
}

/** A reader that records every call; some pages cannot be read. */
function ports(blocked: string[] = []) {
  const calls: string[] = [];
  return { calls, p: {
    read: async (h: string, role: Role) => {
      calls.push(`${role}:${h}`);
      if (blocked.includes(h)) throw new Error("walled after two loads");
      return { h };
    },
    report: (e: Entry<{ h: string }>[]) => e } };
}

describe("the profile study of an order", () => {
  it("reads the client's page from the form, then the rivals", async () => {
    const { calls, p } = ports();
    const r = await studyOrder(await world("@Acme.Bakery"), "acme", "o1", p,
      ["rivala", "https://www.instagram.com/rivalb/?hl=en", "ACME.bakery",
        "rivala"]);
    expect(r).toMatchObject({ ok: true,
      handles: ["acme.bakery", "rivala", "rivalb"] });
    expect(calls).toEqual(["client:acme.bakery", "rival:rivala",
      "rival:rivalb"]);
  });

  it("says a page that cannot be read, and carries on", async () => {
    const { p } = ports(["acme.bakery"]);
    const r: any = await studyOrder(await world("acme.bakery"), "acme",
      "o1", p, ["rivala", "not a handle!"]);
    expect(r.ok).toBe(true);
    expect(r.report).toEqual([
      { handle: "acme.bakery", role: "client",
        unreadable: "walled after two loads" },
      { handle: "rivala", role: "rival", account: { h: "rivala" } },
      { handle: "not a handle!", role: "rival",
        unreadable: "this is not an Instagram handle" }]);
  });

  it("says so when the form is missing or has no Instagram handle",
    async () => {
      const { calls, p } = ports();
      expect(await studyOrder(memoryRecords(), "acme", "o1", p))
        .toMatchObject({ ok: false, code: "no-form" });
      expect(await studyOrder(await world(), "acme", "o1", p))
        .toMatchObject({ ok: false, code: "no-handle",
          message: "the form names no Instagram page" });
      expect(await studyOrder(await world("??"), "acme", "o1", p))
        .toMatchObject({ ok: false, code: "no-handle" });
      expect(calls).toEqual([]); // nothing was read, nothing guessed
    });

  it("reads every rival named, up to a loop guard", async () => {
    const { calls, p } = ports();
    const many = Array.from({ length: 9 }, (_, i) => `rival${i}`);
    await studyOrder(await world("acme"), "acme", "o1", p, many);
    expect(calls).toHaveLength(1 + 9);
    expect(MAX_RIVALS).toBeGreaterThan(9);
  });

  it("cleans handles and address forms", () => {
    expect(cleanHandle("  @Acme_X ")).toBe("acme_x");
    expect(cleanHandle("instagram.com/acme/")).toBe("acme");
    expect(cleanHandle("a b")).toBeUndefined();
    expect(cleanHandle("")).toBeUndefined();
  });
});
