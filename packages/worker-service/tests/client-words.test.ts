// What the lines a client reads say, as rendered: one is "was", every
// step of theirs is named, a day is a day, and our own background work
// says nothing to them.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayed, delayMatter, delayWithTeam } from "../src/delay-lines";
import { postWords } from "../src/delay-late";
import { CLIENT_STEPS } from "../src/logo-order";
import { logoWords } from "../src/logo-words";
import { memoryRecords } from "../src/records";
import { socialLine } from "../src/social-order-lines";
import { sending } from "./sender-kit";

const C = "cafe", AT = "2026-12-23T08:00:00.000Z";
const env = () => {
  const records = sending(memoryRecords());
  const ports = { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }) } };
  return { e: { records, host: { ports } } as never, records };
};

describe("the client's lines as they read", () => {
  it.each(["month-reminder", "month-silence", "month-reminder-wait"])(
    "%s says one post is, or was", (id) => {
      const vars = { count: 1, left: 5, hours: 48 };
      const one = socialLine(id, vars).en;
      expect(one).toMatch(/one of your posts (is|was)/);
      expect(one).not.toMatch(/posts (are|were)/);
      expect(socialLine(id, { ...vars, count: 2 }).en)
        .toMatch(/2 of your posts (are|were)/);
    });

  it.each(CLIENT_STEPS)("logo step %s is named", (step) => {
    expect(logoWords.needsYou(step, "about 5 minutes").en)
      .not.toContain("take the next step");
  });

  it("says a post's day and platform as a person would", () => {
    expect(postWords({ id: "p1", day: "2026-12-28",
      platform: "instagram" }).en)
      .toBe("your post for 28 Dec 2026 on Instagram");
  });

  it("says nothing of our own background work", async () => {
    const r = env();
    for (const job of ["rival-study", "trend-watch", "read-day"]) {
      await delayed(r.e, C, { matter: delayMatter(job, "s"), at: AT,
        team: true });
    }
    expect(await queuedMessages(r.records, C)).toEqual([]);
  });

  it("never says the same delay sentence twice in a day", async () => {
    const r = env();
    for (const step of ["direction", "make"]) {
      await delayed(r.e, C, { matter: delayMatter("social-order:o1", step),
        at: AT, team: true });
    }
    expect(await queuedMessages(r.records, C)).toHaveLength(1);
  });

  it("knows when the client already reads we are held", async () => {
    const r = env(), job = "website-order:o1";
    expect(await delayWithTeam(r.e, C, job)).toBe(false);
    await delayed(r.e, C, { matter: delayMatter(job, "build"), at: AT,
      quiet: true });
    expect(await delayWithTeam(r.e, C, job)).toBe(false);
    await delayed(r.e, C, { matter: delayMatter(job, "build"), at: AT,
      team: true });
    expect(await delayWithTeam(r.e, C, job)).toBe(true);
  });
});
