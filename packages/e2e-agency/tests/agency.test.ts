import { describe, expect, it } from "vitest";
import { CLIENT } from "../src/client";
import { findingsOf } from "../src/findings";
import { STANDINS } from "../src/later";
import { run, type Evidence } from "../src/run";

let ev: Evidence;

describe("one invented client through the whole agency", () => {
  it("runs to its furthest reachable step", async () => {
    ev = await run();
    // every stage the run records is reached, and none is missing
    expect(ev.c.trace.stages.map((x) => `${x.name} ${x.reached}`).sort())
      .toEqual(["approval", "arabic-review", "calendar", "intake",
        "onboarding", "post", "post-made", "post-production", "publish",
        "report", "report-sent", "site", "strategy"]
        .map((n) => `${n} true`));
    expect(ev.posts.map((p) => p.state)).toEqual(["public", "public"]);
    expect(ev.posts.every((p) => typeof p.platformPostId === "string"))
      .toBe(true);
  }, 900_000);

  it("answers and resolves every approval request, none left to time "
    + "out (4gd)", async () => {
    const store = ev.c.p.ports.store;
    const queue = await store.list(CLIENT, "queue-item");
    expect(queue.ok).toBe(true);
    const items = queue.ok ? queue.records.map((r) => r.record) : [];
    expect(items.map((i) => i.state), "queue items").toEqual(
      items.map(() => "released"));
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
    // what is shown to the client is done by its release, never refused
    expect(ev.sent.acts.length).toBeGreaterThan(0);
    expect(ev.sent.acts.filter((a) => a.state !== "done")
      .map((a) => `${a.classId} ${a.state}`)).toEqual([]);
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
