// The intake chat of the app reaches its browser's sources (LEDGER 5dq):
// pictures of a look, the Google listing and the web search, handed in
// by the app's own road. Stand-ins only: nothing is called or paid.
import { mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const asked: string[] = [];
const stubs = { chatWeb: async (_k: unknown, client: string) => ({
  listing: async (q: string) => {
    asked.push(`listing ${client} ${q}`);
    return { ok: true, places: [], micros: 35_000 };
  },
  search: async (w: string) => {
    asked.push(`search ${client} ${w}`);
    return { ok: true, results: [], micros: 1_880 };
  } }) };
// the app loads its server files by name: the web sources are stood in,
// and so is the practice-round gate, which this demo host has not passed
vi.mock("../src/server/load", async (real) => {
  const m = await real<typeof import("../src/server/load")>();
  return { loadServer: async (name: string) => name === "chat-web.ts"
    ? stubs : name === "intake-release.ts"
      ? { hostRelease: () => undefined } : m.loadServer(name) };
});

const folder = mkdtempSync(path.join(tmpdir(), "chat-web-"));
beforeAll(() => {
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: path.resolve(import.meta.dirname, ".."), encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  vi.stubEnv("MARKETING_HOST", "file");
  vi.stubEnv("MARKETING_RUN_FOLDER", folder);
}, 120_000);
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

describe("the app's chat and its web sources", () => {
  it("reaches the listing and the search on a turn", async () => {
    const { runChat, setChatPeople } = await import("../src/server/chat");
    setChatPeople({ agent: async (i) => {
      await i.browse!.find("Dune Bakery Jumeirah");
      await i.browse!.search("Dune Bakery Dubai");
      return { say: "What does your business sell?" };
    }, reviewer: async () => ({ enough: true, gaps: [] }),
    watch: { read: async () => ({ ok: true }),
      notify: async () => undefined } as never });
    const r = await runChat({ kind: "start", client: "demo-bakery",
      order: "o-web" });
    expect(r.ok, r.message).toBe(true);
    expect(asked).toEqual(["listing demo-bakery Dune Bakery Jumeirah",
      "search demo-bakery Dune Bakery Dubai"]);
  }, 60_000);
});
