// A paid website order with its job and, where asked, one signed
// document of the job.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect } from "vitest";
import { loadFixture } from
  "../../contract/tests/marketing-fixture";
import { createCited } from
  "../../marketing/tests/marketing/services/inputs-kit";
import type { ProdHost } from "../src/build";

type Order = { client: string; order: string; job: string;
  doc?: "website-build" | "client-brief" | undefined;
  second?: boolean;
  service?: string };

export async function paidOrder(h: ProdHost & { time: { iso(): string } },
  o: Order) {
  const s = h.ports.store;
  const at = h.time.iso();
  const put = async (kind: string, record: object) => {
    const made = await s.create(o.client, kind as never, record as never);
    expect(made.ok ? "" : made.message, kind).toBe("");
  };
  await put("signup-order", { id: o.order, client: o.client,
    tier: "standard", service: o.service ?? "website",
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 },
    lines: [{ kind: "service", description: "Work", quantity: 1,
      unitFils: 1, netFils: 1 }],
    netFils: 1, grossFils: 1, creditFils: 0, state: "paid",
    session: "cs", notices: [], createdAt: at });
  if (!o.second) {
    await put("client-file", { client: o.client,
      number: o.job.slice(0, 6), strict: false, createdAt: at });
  }
  const n = Number(o.job.slice(-3));
  await put("job", { client: o.client, number: o.job, n,
    kind: o.service ?? "website", title: "Work", order: o.order,
    openedBy: { kind: "client", id: "u1" }, openedAt: at });
  if (!o.doc) return;
  const doc = loadFixture(o.doc) as {
    envelope: object; body: unknown };
  // what it cites is filed first: nothing builds on an unfiled document
  const made = await createCited(s, o.client, { client: o.client,
    jobNumber: o.job, envelope: { ...doc.envelope, client: o.client,
      version: 40, status: "signed-off" }, body: doc.body } as never);
  expect(made.ok ? "" : made.message, "document").toBe("");
}

/** The order's signed client brief, in its own folder under `jobs`. */
export function signBrief(jobs: string, order: string) {
  const docs = path.join(jobs, order, "docs");
  mkdirSync(docs, { recursive: true });
  writeFileSync(path.join(docs, "client-brief.json"), JSON.stringify({
    envelope: { status: "signed-off", version: 1,
      signOff: { by: "operations-manager", date: "2026-12-01" },
      clientApproval: { name: "Noor", date: "2026-12-01" } },
    body: {} }));
}
