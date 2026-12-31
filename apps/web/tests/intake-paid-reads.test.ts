// A client's file in the first chat, before any order's job exists: its
// fact sheet is bought through the app's real door and the real model
// gateway, in the client's intake job. Only the Claude command under
// the gateway is a stand-in; nothing is paid.
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingIntakeJob, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
// @ts-expect-error: a JavaScript test kit, with no types
import { fakeCommand } from "../../../tools/lib/open-talk-testkit.mjs";
import { jobDir, readUsage } from "../../../tools/lib/usage.mjs";

const s = vi.hoisted(() => ({ kit: undefined as unknown }));
vi.mock("../src/server/host", async (real) => ({
  ...await real<object>(), kit: async () => s.kit }));

// the host's release gate is not what is proved here
vi.mock("../src/server/load", async (real) => {
  const m = await real<typeof import("../src/server/load")>();
  return { loadServer: async (name: string) =>
    name === "intake-release.ts" ? { hostRelease: () => undefined }
      : m.loadServer(name) };
});

const C = "demo-bakery";
const FACT = "The bakery delivers in Dubai every morning.";
const root = mkdtempSync(path.join(tmpdir(), "paid-reads-"));
const seen: { agent: string; task: string }[] = [];
const known: string[] = [];

beforeAll(() => {
  vi.stubEnv("MF_JOBS_ROOT", path.join(root, "jobs"));
  vi.stubEnv("MF_SPEND_ROOT", path.join(root, "spend"));
  vi.stubEnv("MARKETING_SERVICE_FOLDER", path.join(root, "service"));
  useSpawn(fakeCommand((c: { system: string }) =>
    c.system.includes("You check a fact sheet")
      ? JSON.stringify({ lost: [], wrong: [], leftOut: [],
        words: "Nothing is lost." })
      : JSON.stringify({ facts: [{ area: "business", say: FACT,
        page: "1" }], leftOut: [] }), seen, "account-manager"));
});
afterAll(() => {
  useSpawn(null);
  vi.unstubAllEnvs();
});

describe("a paid read before any order's job", () => {
  it("is bought in the intake job, and its facts reach the chat",
    async () => {
      const host = marketingMemoryHost({
        start: "2026-12-07T09:00:00.000Z" });
      s.kit = { ports: host.ports, capabilities: host.capabilities };
      const { runChat, setChatPeople } = await import("../src/server/chat");
      setChatPeople({
        agent: async (i) => {
          known.push(JSON.stringify(i));
          return { say: "Thank you." } as never;
        },
        reviewer: async () => ({ enough: true, gaps: [] }),
        reader: async () => ({ ok: true, text: "We bake bread." }) as never,
        watch: { read: async () => ({ ok: true }) as never,
          notify: async () => {} },
      });
      const at = { client: C, service: "website" };
      await runChat({ kind: "start", order: "o-1", ...at });
      await runChat({ kind: "upload", text: "Our leaflet.", ...at,
        files: [{ name: "leaflet.txt",
          bytes: new TextEncoder().encode("We bake bread.") }] });
      await runChat({ kind: "reply", text: "Anything else?", ...at });

      expect(seen.length).toBeGreaterThan(0);
      const job = marketingIntakeJob(C);
      const dir = jobDir(path.join(root, "jobs"), job)!;
      expect(existsSync(dir)).toBe(true);
      expect((readUsage(dir) ?? []).map((u) => u.job)).toContain(job);
      // every call of the read named what it was for: none was refused
      const { profileOf, profileRecords } = await import(
        "../src/server/profile-node");
      const { records } = await import("../src/server/chat");
      const d = await profileOf({ ports: host.ports,
        records: await profileRecords(undefined, records) }, C);
      expect(d.documents.map((x) => (x as { why?: string }).why ?? ""))
        .toEqual([""]);
      expect(d.facts.map((f) => f.say)).toContain(FACT);
      expect(known.at(-1)).toContain(FACT);
    }, 120_000);
});
