import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_TEMPLATE as T, MARKETING_TEMPLATE_FILE,
} from "../src/template";

const file = JSON.parse(readFileSync(new URL(`../${MARKETING_TEMPLATE_FILE}`,
  import.meta.url), "utf8")) as { providerId: string; serviceId: string;
  syncRedirectDomain: string; syncPubKeyDomain: string; syncBlock?: boolean;
  records: { type: string; host: string; pointsTo: string }[] };

describe("the template file we would give a provider", () => {
  it("agrees with the code that builds the link", () => {
    expect(file.providerId).toBe(T.providerId);
    expect(file.serviceId).toBe(T.serviceId);
    expect(file.syncRedirectDomain).toBe(T.redirectDomain);
    expect(file.syncPubKeyDomain).toBe(T.pubKeyDomain);
    expect(file.syncBlock).not.toBe(true);
  });
  it("writes only A and CNAME, so mail cannot be touched", () => {
    expect(file.records.map((r) => r.type).sort()).toEqual(["A", "CNAME"]);
    for (const r of file.records) expect(T.recordTypes).toContain(r.type);
  });
  it("uses exactly the variables the link supplies", () => {
    const vars = new Set(file.records.flatMap((r) =>
      [...r.pointsTo.matchAll(/%(\w+)%/g)].map((m) => m[1])));
    expect([...vars].sort()).toEqual([...T.variables].sort());
  });
});
