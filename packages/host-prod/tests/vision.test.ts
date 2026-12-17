// The pictures of a tool reach the model as images on the built host:
// the tool host of the queue is the one that lists them.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTaskId, marketingTodoOf,
} from "@payroll/marketing/marketing";
import { fakeSite } from "../../marketing/tests/marketing/site-fake";
import { freshDb, host } from "./kit";

const C = "vis-bakery";

describe("site_look on the built host", () => {
  it("lists its pictures as images the runner can show", async () => {
    const h = await host(await freshDb());
    (h.ports as { site: unknown }).site = fakeSite(h.ports.files).site;
    const w = await h.ports.store.create(C, "intake", { client: C,
      files: [], website: "https://bakery.example/", socialLinks: [],
      notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
    if (!w.ok) throw new Error(w.message);
    const step: any = { kind: "start", artifact: "client-brief",
      version: 1, period: "2026-12-01-31d", by: "seo-specialist", key: "k" };
    const task = { id: marketingTaskId(C, step), client: C, agent:
      "seo-specialist" as never, artifact: "client-brief" as never,
    step: "start", version: 1, key: "k", todo: marketingTodoOf(step),
    builtFrom: [], period: "2026-12-01-31d", state: "running" as const,
    createdAt: "2026-12-07T09:00:00.000Z" };
    await h.ports.store.create(C, "task", task);
    const tools = h.queue.tools.forRun({ client: C, agent:
      "seo-specialist" as never, task, step });
    const r: any = await tools.call("site_look", {
      address: "https://bakery.example/", view: "desktop" });
    expect(r.ok, r.message).toBe(true);
    expect(r.output.images.length).toBeGreaterThan(0);
    for (const i of r.output.images) {
      expect(existsSync(i.path)).toBe(true);
      expect(i.mediaType).toMatch(/^image\//);
    }
    expect(r.output.imageReport.problems).toEqual([]);
    await h.close();
  }, 60_000);
});
