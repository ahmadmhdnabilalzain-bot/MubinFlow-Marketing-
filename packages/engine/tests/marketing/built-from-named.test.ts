// What a document's schema demands it is built from, its lifecycle row
// names: a task lists only what the row names, so an agent is told of it.
import { expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, MARKETING_LIFECYCLE,
} from "@payroll/contract";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import * as C from "@payroll/contract";

it("names every reference a schema demands", () => {
  const out: string[] = [];
  const schema = (id: string) => (C as any)["Marketing" + id.split("-")
    .map((w) => w[0]!.toUpperCase() + w.slice(1)).join("")];
  for (const a of MARKETING_ARTIFACTS) {
    const row = (MARKETING_LIFECYCLE as any)[a.id];
    const s = schema(a.id);
    if (!row || !s) continue;
    let f: any;
    try { f = loadFixture(a.id); } catch { continue; }
    const named = [...row.needs, ...(row.needsV2 ?? []),
      ...(row.needsWhen ?? []), ...(row.cites ?? [])]
      .flatMap((n: any) => [n, ...(n.anyOf ?? [])]).map((n: any) =>
        n.artifact);
    const r = s.safeParse({ ...f, envelope: { ...f.envelope,
      builtFrom: f.envelope.builtFrom.filter((b: any) =>
        named.includes(b.artifact)) } });
    if (!r.success) {
      const m = r.error.issues.filter((i: any) =>
        i.path.join(".").startsWith("envelope.builtFrom"));
      if (m.length) out.push(`${a.id}: ${[...new Set(m.map((i: any) =>
        i.message))].join("; ")} [names ${named.join(",")}]`);
    }
  }
  expect(out).toEqual([]);
});
