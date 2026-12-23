import { describe, expect, it } from "vitest";
import { enqueue, setLimits, workRound } from "@payroll/marketing-queue";
import { watchPass } from "@payroll/marketing-watch";
import { startHealth } from "../src";
import { partBook } from "../src/parts";
import { readerPart, searchPart } from "../src/search-part";
import { CLIENT, freshDb, host } from "./kit";

const HOUR = 3_600_000;

describe("health over the queue's tables", () => {
  it("shows the queue, the vendors and the day's cost", async () => {
    const db = await freshDb();
    const h = await host(db);
    await setLimits(db, [{ vendor: "v:model", keyId: "default",
      dim: "requests", perMin: 50, perDay: null, sourceUrl:
      "https://example.test/limits (made up)", readOn: "2026-12-07" }]);
    await enqueue(db, () => h.time.ms() - 2 * HOUR, { id: "u-wait",
      client: CLIENT, kind: "daily-read", notBeforeMs: h.time.ms() + HOUR });
    const r = await h.alerts.port.read(h.time.iso());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const q = r.snapshot.queue.find((x) => x.kind === "daily-read")!;
    expect(q).toMatchObject({ depth: 1, personFacing: false });
    expect(r.snapshot.runs.waiting).toBe(1);
    expect(r.snapshot.vendors[0]).toMatchObject({ vendor: "v:model",
      limitsReadAt: "2026-12-07" });
    await h.close();
  });
  it("raises a late unit once, however many processes look", async () => {
    const db = await freshDb();
    const a = await host(db);
    const b = await host(db, { migrate: false });
    await enqueue(db, () => a.time.ms() - 8 * HOUR, { id: "u-late",
      client: CLIENT, kind: "daily-read", notBeforeMs: a.time.ms() + HOUR });
    const pass = (h: typeof a) => watchPass({ port: h.alerts.port,
      book: h.alerts.book, notifiers: h.alerts.notifiers,
      now: h.time.iso });
    const [x, y] = [await pass(a), await pass(b)];
    expect(x.ok && x.raised.length).toBe(1);
    expect(y.ok && y.raised.length).toBe(0);
    expect(await a.alerts.book.list()).toHaveLength(1);
    expect(await b.alerts.book.list()).toHaveLength(1);
    expect((await b.alerts.book.list())[0]!.sends.scripted!.state)
      .toBe("sent");
    await a.close(); await b.close();
  });
  it("answers the alert pass as a unit", async () => {
    const db = await freshDb();
    const h = await host(db);
    await h.queue.enqueue({ client: "host", kind: "alert-pass",
      key: "alert:now" });
    const n = await workRound({ db, now: h.time.ms, handlers:
      h.queue.handlers, id: "w1", slots: 2, settings: h.queue.settings });
    expect(n).toBe(1);
    await h.close();
  });
});

describe("a health address for each process", () => {
  it("serves the report, and nothing else", async () => {
    const h = await host(await freshDb());
    const s = await startHealth(h, 0, "worker");
    const ok = await fetch(`http://127.0.0.1:${s.port}/health`);
    const body: any = await ok.json();
    expect(ok.status).toBe(200);
    expect(body).toMatchObject({ process: "worker", ok: true,
      degraded: true });
    expect(body.parts.find((p: any) => p.id === "connector:tiktok").state)
      .toBe("not-connected");
    expect((await fetch(`http://127.0.0.1:${s.port}/other`)).status)
      .toBe(404);
    await s.close(); await h.close();
  });
});

describe("the knowledge search in the health answer", () => {
  it("says degraded, with the reason, when the search is not whole",
    async () => {
      const book = partBook();
      searchPart(book, { ok: false, note: "words only, no index" });
      expect(book.find("knowledge-search")).toMatchObject({
        state: "not-connected", note: "words only, no index" });
      searchPart(book, { ok: true, note: "whole" });
      expect(book.report("now").parts.at(-1)!.state).toBe("on");
    });
});

describe("the reading step in the health answer", () => {
  const n = { calls: 2, used: 0, none: 0, fallbacks: 2, noWords: 1,
    lastWhy: "no sign-in" };
  it("counts what fell back, and says degraded when all of it did", () => {
    const book = partBook();
    readerPart(book, true, n);
    expect(book.find("knowledge-reader")).toMatchObject({
      state: "not-connected" });
    readerPart(book, true, { ...n, used: 1 });
    expect(book.find("knowledge-reader")!.note).toContain("2 kept");
    expect(book.find("knowledge-reader")!.state).toBe("on");
    readerPart(book, false, n);
    expect(book.find("knowledge-reader")!.state).toBe("off");
  });
});
