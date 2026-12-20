import { describe, expect, it } from "vitest";
import {
  marketingClientFolder, marketingOpenJob,
} from "@payroll/marketing/marketing";
import { world } from "./kit";

type W = ReturnType<typeof world>;

async function signUp(w: W, email: string, business: string) {
  const s = await w.flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const c = await w.flow.complete({
    mobile: "0500000001",
    email, proof: s.proof, business,
    terms: w.texts.terms.version, privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c;
}

describe("sign-up makes the client folder", () => {
  it("gives each client its own number, in order, never twice", async () => {
    const w = world();
    const a = await signUp(w, "a@example.test", "Rimal Cafe");
    const b = await signUp(w, "b@example.test", "Rimal Cafe");
    expect([a.number, b.number]).toEqual(["C-0001", "C-0002"]);
    expect(a.client).not.toBe(b.client);
    expect(await w.book.number(a.client)).toBe("C-0001");
    const rows = await w.host.ports.store.list(w.supplier.issuer,
      "client-number");
    expect(rows.ok && rows.records.map((r) => r.record.owner))
      .toEqual([a.client, b.client]);
  });
  it("opens the first job under the client's number", async () => {
    const w = world({ strict: true });
    const c = await signUp(w, "a@example.test", "Dune Bakery");
    const env = { store: w.host.ports.store,
      now: () => w.now().toISOString() };
    const j = await marketingOpenJob(env, { client: c.client,
      kind: "website", title: "Website", by: { kind: "client", id: "o" } });
    expect(j.ok && j.job.number).toBe("C-0001-J001");
    const tree = await marketingClientFolder(w.host.ports.store, c.client);
    const profile = tree.ok && tree.files.find((f) =>
      f.path === "clients/C-0001/profile.json");
    expect(JSON.parse(profile ? profile.content! : "{}"))
      .toMatchObject({ number: "C-0001", strict: true,
        business: "Dune Bakery" });
  });
  it("writes a task of a strict client only with its job", async () => {
    const w = world({ strict: true });
    const c = await signUp(w, "a@example.test", "Dune Bakery");
    const task = { id: "00000000-0000-4000-8000-000000000016",
      client: c.client, agent: "copywriter", artifact: "copy-deliverable",
      step: "draft", todo: "Write captions.", builtFrom: [],
      period: "2026-12-01-31d", version: 1, state: "queued",
      createdAt: "2026-12-06T09:00:00Z" };
    const r = await w.host.ports.store.create(c.client, "task", task);
    expect(r).toMatchObject({ ok: false, code: "invalid-record" });
  });
});
