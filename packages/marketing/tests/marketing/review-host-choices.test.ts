// Every host the client's form may offer (the contract's answers) is one
// the hosting question takes and files.
import { describe, expect, it } from "vitest";
import { MARKETING_HOST_ANSWERS } from "@payroll/contract";
import {
  marketingHostingAnswered, marketingMemoryStore, marketingOpenJob,
} from "../../src/marketing";

const C = "demo-bakery";
const now = () => "2026-12-16T10:00:00.000Z";

async function job() {
  const store = marketingMemoryStore();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: now() });
  const env = { store, now };
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "account-manager" } });
  if (!j.ok) throw new Error(j.message);
  return { env, number: j.job.number };
}

describe("the hosting answer takes every host there is", () => {
  it.each(MARKETING_HOST_ANSWERS)("%s", async (host) => {
    const { env, number } = await job();
    const r = await marketingHostingAnswered(env, C, number,
      { kind: "client", id: "owner" }, { host, registrar: "A registrar",
        dnsHolder: "unknown",
        ...(host === "none-yet" ? {} : { domain: "client-site.ae" }) });
    expect(r.ok ? "filed" : r.message).toBe("filed");
  });
});
