import { describe, expect, it } from "vitest";
import { CLIENT } from "../src/client";
import { findingsOf } from "../src/findings";
import { STANDINS } from "../src/later";
import { run, type Evidence } from "../src/run";

let ev: Evidence;

describe("one invented client through the whole agency", () => {
  it("runs to its furthest reachable step", async () => {
    ev = await run();
    const reached = (n: string) => ev.c.trace.stages.find((s) =>
      s.name === n)?.reached;
    for (const n of ["site", "intake", "onboarding", "strategy",
      "calendar", "post", "post-production", "post-made", "approval", "publish",
      "arabic-review", "report", "report-sent"]) {
      expect(reached(n), n).toBe(true);
    }
    expect(reached("post-production")).toBe(true);
    expect(ev.posts.map((p) => p.state)).toEqual(["public", "public"]);
    expect(ev.posts.every((p) => typeof p.platformPostId === "string"))
      .toBe(true);
  }, 900_000);

  it("answers and resolves every approval request, none left to time "
    + "out (4gd)", async () => {
    const store = ev.c.p.ports.store;
    const queue = await store.list(CLIENT, "queue-item");
    const plans = await store.list(CLIENT, "plan-approval");
    expect(queue.ok && plans.ok).toBe(true);
    const items = queue.ok ? queue.records.map((r) => r.record) : [];
    expect(items.map((i) => i.state), "queue items").toEqual(
      items.map(() => "released"));
    expect(plans.ok && plans.records.length).toBeGreaterThan(0);
    const open = ["stored", "held", "leased", "awaiting-holder"];
    const waiting = ev.actions.filter((a) => open.includes(a.state));
    expect(waiting.map((a) => `${a.classId} ${a.state}`)).toEqual([]);
    const person = ev.actions.filter((a) => a.allowedBy?.by === "person");
    expect(person.map((a) => a.state)).toEqual(["done", "done"]);
    const silent = ev.actions.filter((a) => a.state === "cancelled"
      || /time|expire|no-reply|silence/i.test(
        String(a.answerData?.code ?? "")));
    expect(silent.map((a) => `${a.classId} ${a.state}`)).toEqual([]);
  });

  it("starts the reports from a log the host wrote, within stated "
    + "limits, with the Arabic rules applied", () => {
    expect(ev.docs.some((d) => d.artifact === "publishing-log")).toBe(true);
    expect(ev.reports.after.length).toBeGreaterThan(0);
    expect(ev.first.ok && ev.first.results.every((r) =>
      r.code !== "no-limit-known")).toBe(true);
    const posts = ev.actions.filter((a) => a.payload?.type === "post");
    expect(posts.length).toBe(2);
    expect(posts.every((a) => a.carriesArabic === true)).toBe(true);
    expect(ev.posts.every((p) => /[\u0600-\u06FF]/.test(p.words ?? "")
      && /[A-Za-z]/.test(p.words ?? ""))).toBe(true);
  });

  it("matches the stand-in list, no more and no less", () => {
    expect(findingsOf(ev).sort()).toEqual(Object.keys(STANDINS).sort());
  });

  it("uses no live model and no outside host", () => {
    const hosts = ev.c.trace.stages.map((s) => s.how);
    expect(hosts).not.toContain("live");
    expect(ev.c.site.startsWith("http://127.0.0.1:")).toBe(true);
  });
});
