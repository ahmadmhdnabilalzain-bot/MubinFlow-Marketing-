import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { marketingToolHost }
  from "./pointed-host";
import {
  CLIENT, m2aRig, runFor, said, storeDoc, submission,
  getDoc,
} from "./m2a-kit";
import { fx, uid } from "../kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  code: string; output?: any };
type Rig = Awaited<ReturnType<typeof m2aRig>>;
const UPDATE = { client: CLIENT, action: "send-client-update",
  summary: "Here is the update", ref: { artifact: "client-update",
    version: 1 } };

async function update(r: Rig) {
  await storeDoc(r, "client-update", 1, "draft");
  return runFor(r, "account-manager", "show", "client-update");
}

describe("tool host: release_request", () => {
  it("stores the action with its payload hash and shows the document",
    async () => {
      const r = await m2aRig();
      const { host } = await update(r);
      const a = ASK(await host.call("release_request", UPDATE));
      expect(a.ok).toBe(true);
      expect(a.output.shown).toBe(true);
      const g = await r.ports.store.get(CLIENT, "action", a.output.action);
      if (!g.ok) throw new Error(g.message);
      // shown to the client: the release is the act
      expect(g.record.state).toBe("done");
      expect(g.record.attempts).toBe(1);
      expect(g.record.payload.hash).toBe(marketingPayloadHash("report",
        { type: "report", client: CLIENT, artifact: "client-update",
          version: 1 }));
      expect(Date.parse(g.record.notAfter ?? "")).toBeGreaterThan(
        Date.parse(g.record.dueAt));
      const d = await getDoc(r, "client-update", 1);
      expect(d.ok && d.record.envelope.status).toBe("released");
      const box = await r.ports.notify.list(CLIENT, { kind: "user",
        userId: "u-owner-1", role: "client-owner" });
      expect(box.ok && box.items.length).toBe(1);
    });
  it("stores one action however often it is asked", async () => {
    const r = await m2aRig();
    const { host } = await update(r);
    const a = ASK(await host.call("release_request", UPDATE));
    const b = ASK(await host.call("release_request", UPDATE));
    expect(b.output.action).toBe(a.output.action);
    expect(b.output.replay).toBe(true);
    const l = await r.ports.store.list(CLIENT, "action");
    expect(l.ok && l.records.length).toBe(1);
  });
  it("refuses a class the agent does not own, and stores nothing",
    async () => {
      const r = await m2aRig();
      await storeDoc(r, "client-update", 1, "draft");
      const { host } = await runFor(r, "copywriter", "start",
        "client-update");
      const a = ASK(await host.call("release_request", UPDATE));
      expect(said(a)).toMatch(/^(not-your-document|action-refused)/);
      const l = await r.ports.store.list(CLIENT, "action");
      expect(l.ok && l.records.length).toBe(0);
    });
  it("refuses another client, no document, and a missing amount",
    async () => {
      const r = await m2aRig();
      const { host } = await update(r);
      expect(said(ASK(await host.call("release_request",
        { ...UPDATE, client: "other-bakery" })))).toMatch(/other-client/);
      const { ref: _r, ...bare } = UPDATE;
      expect(said(ASK(await host.call("release_request", bare))))
        .toMatch(/no-payload/);
      expect(said(ASK(await host.call("release_request",
        { ...UPDATE, ref: { artifact: "client-update", version: 9 } }))))
        .toMatch(/not-your-step/);
      expect(said(ASK(await host.call("release_request", { ...UPDATE,
        action: "launch-or-raise-campaign" })))).toMatch(/bad-input/);
    });
  it("holds a public post for a person and carries nothing out",
    async () => {
      const r = await m2aRig();
      const by = "account-manager";
      await storeDoc(r, "content-calendar", 1, "signed-off", {
        signOff: { by, date: "2026-12-06" }, clientApproval: { name:
          "Faisal", role: "Owner", date: "2026-12-06", proof: "App" } });
      const post = fx("post", CLIENT, { id: uid(5), state: "ready",
        builtFrom: [{ artifact: "content-calendar", version: 1 }] });
      await r.ports.store.create(CLIENT, "post", post);
      const { host } = await runFor(r, "social-media-manager", "start",
        "content-calendar", 1, { key: "rim-202612-001" });
      const a = ASK(await host.call("release_request", { client: CLIENT,
        action: "publish-post-in-released-calendar", summary: "Post it",
        post: post.id }));
      expect(a.message).toBeUndefined();
      expect(a.output.waitsFor).toBe("a-person");
      const g = await r.ports.store.get(CLIENT, "action", a.output.action);
      expect(g.ok && [g.record.state, g.record.attempts,
        g.record.allowedBy.by]).toEqual(["held", 0, "awaiting"]);
      expect(g.ok && g.record.payload.hash).toBe(
        marketingPayloadHash("post", post));
    });
});

describe("tool host: task_update", () => {
  it("sets the state of the agent's own task", async () => {
    const r = await m2aRig();
    const { host, task } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    const body = { client: CLIENT, task: task.id };
    expect(ASK(await host.call("task_update", { ...body,
      status: "done" })).output.state).toBe("done");
    expect(said(ASK(await host.call("task_update", { ...body,
      status: "blocked" })))).toMatch(/^bad-input/);
    expect(ASK(await host.call("task_update", { ...body, status: "blocked",
      note: "Waiting for the logo" })).ok).toBe(true);
    const g = await r.ports.store.get(CLIENT, "task", task.id);
    expect(g.ok && g.record.state).toBe("waiting-for-person");
    const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
    expect(box.ok && box.items.length).toBe(1);
  });
  it("refuses another agent's task and another client", async () => {
    const r = await m2aRig();
    const mine = await runFor(r, "copywriter", "start", "copy-deliverable");
    const other = await runFor(r, "graphic-designer", "start",
      "design-deliverable");
    expect(said(ASK(await mine.host.call("task_update", { client: CLIENT,
      task: other.task.id, status: "done" })))).toMatch(/not-your-task/);
    expect(said(ASK(await mine.host.call("task_update", {
      client: "other-bakery", task: mine.task.id, status: "done" }))))
      .toMatch(/other-client/);
  });
});

describe("tool host: escalate", () => {
  const body = { client: CLIENT, reason: "missing-input",
    summary: "No logo yet", urgent: false };
  it("hands a matter to an agent as a task, once", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    // a missing fact is the team's alone (asked-person.test.ts)
    const matter = { ...body, reason: "conflict", to: "creative-director" };
    const a = ASK(await host.call("escalate", matter));
    const b = ASK(await host.call("escalate", matter));
    expect(b.output.task).toBe(a.output.task);
    const l = await r.ports.store.list(CLIENT, "task",
      (t) => t.agent === "creative-director");
    expect(l.ok && l.records.length).toBe(1);
    const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
    expect(box.ok && box.items.length).toBe(0);
  });
  it("hands a matter to a person as a row that waits, never a task to run",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "copywriter", "start",
        "copy-deliverable");
      const before = await r.ports.store.list(CLIENT, "task");
      const a = ASK(await host.call("escalate", { ...body, to: "person",
        reason: "complaint" }));
      expect(a.output.to).toBe("operator");
      const after = await r.ports.store.list(CLIENT, "task");
      if (!after.ok || !before.ok) throw new Error("unread");
      const had = new Set(before.records.map((x) => x.record.id));
      expect(after.records.map((x) => x.record)
        .filter((t) => !had.has(t.id))).toMatchObject([
        { agent: "copywriter", state: "waiting-for-person" }]);
      const talks = await r.ports.store.list(CLIENT, "consult");
      expect(talks.ok && talks.records).toEqual([]);
      const m = ASK(await host.call("escalate", { ...body, to: "person",
        field: "logo" }));
      expect(m.output.to).toBe("creative-director");
    });
  it("never reaches another client", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    expect(said(ASK(await host.call("escalate", { ...body,
      client: "other-bakery", to: "person" })))).toMatch(/other-client/);
  });
});

describe("tool host: platform_read", () => {
  const q = { client: CLIENT, platform: "instagram",
    question: "results" };
  it("returns the answer as data, in parts that join to it all", async () => {
    const r = await m2aRig();
    const { task, step } = await runFor(r, "performance-lead", "start",
      "performance-report");
    const host = marketingToolHost(r.ports, r.flagger, { readBytes: 12 })
      .forRun({ client: CLIENT, agent: "performance-lead",
      task, step });
    const a = ASK(await host.call("platform_read", q));
    expect(a.ok).toBe(true);
    expect(a.output.asData).toBe(true);
    expect(a.output.dataText.length).toBeLessThanOrEqual(12);
    const got = [a.output.dataText as string];
    for (let part = 2; part <= a.output.parts; part += 1) {
      got.push(ASK(await host.call("platform_read", { ...q, part }))
        .output.dataText);
    }
    expect(a.output.parts).toBeGreaterThan(1);
    expect(() => JSON.parse(got.join(""))).not.toThrow();
  });
  it("refuses a platform that is not linked, and another client",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "performance-lead", "start",
        "performance-report");
      expect(said(ASK(await host.call("platform_read",
        { ...q, platform: "snapchat" })))).toMatch(/no-link/);
      expect(said(ASK(await host.call("platform_read",
        { ...q, client: "other-bakery" })))).toMatch(/other-client/);
    });
  it("cannot be used to write: the input has no way to say so",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "performance-lead", "start",
        "performance-report");
      for (const extra of [{ operation: "boost" }, { action: "pause" },
        { question: "boost" }, { params: { amount: "5000.00" }, write: 1 }]) {
        expect(said(ASK(await host.call("platform_read",
          { ...q, ...extra })))).toMatch(/^bad-input/);
      }
      const l = await r.ports.store.list(CLIENT, "action");
      expect(l.ok && l.records.length).toBe(0);
    });
});

describe("tool host: the door", () => {
  it("refuses an unknown tool, a card number and unreadable input",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "copywriter", "start",
        "copy-deliverable");
      expect(ASK(await host.call("sign_everything" as never, {})).code)
        .toBe("unknown-tool");
      expect(ASK(await host.call("__proto__" as never, {})).code)
        .toBe("unknown-tool");
      expect(ASK(await host.call("escalate", { client: CLIENT, to:
        "person", reason: "other", urgent: false,
      summary: "pay with 4111 1111 1111 1111" })).code)
        .toBe("invalid-input");
      const hostile = { get client(): string { throw new Error("x"); } };
      expect(ASK(await host.call("escalate", hostile)).ok).toBe(false);
      expect(ASK(await host.call("escalate",
        new Proxy({}, { get() { throw new Error("x"); },
          ownKeys() { throw new Error("x"); } }))).ok).toBe(false);
    });
  it("refuses a run that is not whole", async () => {
    const r = await m2aRig();
    const { task, step } = await runFor(r, "copywriter", "start",
      "copy-deliverable");
    const host = r.tools.forRun({ client: "other-bakery",
      agent: "copywriter", task, step });
    expect(ASK(await host.call("escalate", { client: "other-bakery",
      to: "person", reason: "other", summary: "x", urgent: false }))
      .code).toBe("unavailable");
    expect(r.tools.forRun(null as never)).toBeDefined();
  });
  it("submits in a document of another client without leaking it",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "client-onboarding", "start",
        "access-checklist");
      const s = submission("access-checklist", 1, "for-review",
        "other-bakery");
      expect(said(ASK(await host.call("artifact_submit", s))))
        .toMatch(/other-client/);
      const l = await r.ports.store.list("other-bakery", "document");
      expect(l.ok && l.records.length).toBe(0);
    });
});
