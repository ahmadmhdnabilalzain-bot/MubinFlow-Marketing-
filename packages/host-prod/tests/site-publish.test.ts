// The build step itself puts the finished build where the host serves
// and delivers it (MARKETING_BUILDS_DIR); nothing copies it by hand.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readBuildFilesOf } from "@payroll/marketing-site-deploy";
import { websiteOrders, type OrderDeps } from "../src/runner-orders";

const tmp = () => mkdtempSync(path.join(tmpdir(), "site-publish-"));

function order(result: { ok: boolean }) {
  const dir = tmp();
  const file = path.join(dir, "order.json");
  writeFileSync(file, "{}");
  // a build the flow takes is a build record on the order; nothing else
  const tools = { picks: () => null, jobNumberOf: () => "MF-7",
    flow: null, port: () => ({ run: async (_c: string, _o: string,
      step: string) => {
      mkdirSync(path.join(dir, "build"), { recursive: true });
      writeFileSync(path.join(dir, "build/index.html"), "<h1>x</h1>");
      if (result.ok && step === "website-build") {
        writeFileSync(file, JSON.stringify({ records: [{ artifact:
          "website-build", buildDir: "build" }] }));
      }
      return result;
    } }) };
  // 4zq: the client's profile is read before a step; none is filed
  // a paid order's client has a chat on file (5dp)
  const chat = { client: "c1", service: "website", floor: {}, turns: [
    { from: "client", text: "We need a website.",
      at: "2026-12-24T09:00:00.000Z" }] };
  const store = { get: async () => ({ ok: false, code: "not-found" }),
    list: async (_c: string, kind: string) => ({ ok: true,
      records: kind === "intake-chat" ? [{ record: chat }] : [] }) };
  const h = { ports: { store }, time: { iso: () => "" },
    // a write is taken, so the order's lock can be held
    db: { query: async (q: string) =>
      ({ rows: q.startsWith("insert") ? [{}] : [] }) } };
  const builds = tmp();
  const port = websiteOrders(h as never, { files: () => ({ o1: file }),
    tools: tools as never, builds } as OrderDeps);
  return { port, at: { root: builds, name: "mf-7" } };
}

describe("the website build step", () => {
  it("publishes a finished build under the job's number", async () => {
    const o = order({ ok: true });
    await o.port.run("c1", "o1", "website-build", "" as never);
    expect(readBuildFilesOf(o.at).map((f) => f.path))
      .toEqual(["index.html"]);
  });

  it("publishes nothing for a failed build or another step", async () => {
    const failed = order({ ok: false });
    await failed.port.run("c1", "o1", "website-build", "" as never);
    expect(() => readBuildFilesOf(failed.at)).toThrow();
    const other = order({ ok: true });
    await other.port.run("c1", "o1", "website-design", "" as never);
    expect(() => readBuildFilesOf(other.at)).toThrow();
  });
});
