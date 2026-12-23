// One assisted sign-in runs at a time for a job, and the run is shown
// working again once the client has typed the code.
import { describe, expect, it, vi } from "vitest";

const run = vi.hoisted(() => ({ started: 0 }));
vi.mock("@payroll/marketing-domain-connect", () => ({
  marketingAssistedProvider: () => "cloudflare",
  marketingConnectAssisted: async (d: { askCode(): Promise<unknown> }) => {
    run.started += 1;
    await d.askCode();
    return new Promise(() => undefined);
  },
  marketingBrowserPage: () => ({}), marketingKeepLogin: async () => ({}),
  marketingPageAllowed: () => true, marketingLiveHttp: {},
  dohLookup: () => ({}) }));
vi.mock("../src/server/job-delivery", () => ({ hostingDeps: () => ({
  records: { ip: "1.1.1.1", cname: "x" }, http: {}, lookup: {} }) }));

import { assistedState, deliverCode, startAssisted }
  from "../src/server/assisted";

const kit = { ports: { store: { get: async () => ({ ok: true,
  record: { domain: "a.ae", registrar: "godaddy", host: "x" } }) },
secrets: {}, notify: {} }, capabilities: { adapter: {} } } as never;

describe("the assisted sign-in", () => {
  it("does not start a second run while it waits for a code", async () => {
    await startAssisted(kit, "c1", "C-0001-J001");
    await vi.waitFor(() => expect(assistedState("c1", "C-0001-J001")?.state)
      .toBe("needs-code"));
    await startAssisted(kit, "c1", "C-0001-J001");
    expect(run.started).toBe(1);
  });
  it("is running again once the code is given", () => {
    expect(deliverCode("c1", "C-0001-J001", "123456")).toBe(true);
    expect(assistedState("c1", "C-0001-J001")?.state).toBe("running");
    expect(deliverCode("c1", "C-0001-J001", "123456")).toBe(false);
  });
});
