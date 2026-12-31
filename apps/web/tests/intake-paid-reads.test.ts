// A client's file or link in the first chat, before any order's job
// exists: its fact sheet is bought through the app's real door and the
// real model gateway, in the client's intake job. Only the Claude
// command under the gateway and the page's download are stand-ins;
// nothing is paid.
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

// the page's download, and nothing of what reads it
const opened: string[] = [];
vi.mock("../../../packages/web-read/src/index", async (real) => ({
  ...await real<object>(),
  read: async (url: string) => {
    opened.push(url);
    return { status: 200, title: "Leaflet", markdown: "We bake bread.",
      notes: [] };
  } }));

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

type Send = { kind: "reply"; text: string } | { kind: "upload";
  text: string; files: { name: string; bytes: Uint8Array }[] };

/** One client's first chat through the app's own door, and what it
 * left: the usage lines of the intake job, the profile and what the
 * agent was last told. */
async function chatted(client: string, send: Send) {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  s.kit = { ports: host.ports, capabilities: host.capabilities };
  const { runChat, setChatPeople, records } = await import(
    "../src/server/chat");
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
  const at = { client, service: "website" };
  await runChat({ kind: "start", order: "o-1", ...at });
  await runChat({ ...send, ...at });
  await runChat({ kind: "reply", text: "Anything else?", ...at });
  const job = marketingIntakeJob(client);
  const dir = jobDir(path.join(root, "jobs"), job)!;
  const { profileOf, profileRecords } = await import(
    "../src/server/profile-node");
  const profile = await profileOf({ ports: host.ports,
    records: await profileRecords(undefined, records) }, client);
  return { job, dir, usage: readUsage(dir) ?? [], profile,
    told: known.at(-1)! };
}

const SENT: [string, string, Send][] = [
  ["a file", "demo-bakery", { kind: "upload", text: "Our leaflet.",
    files: [{ name: "leaflet.txt",
      bytes: new TextEncoder().encode("We bake bread.") }] }],
  ["a link", "demo-florist", { kind: "reply",
    text: "Our page: https://example.com/leaflet" }],
];

describe("a paid read before any order's job", () => {
  it.each(SENT)("%s is bought in the intake job, and its facts reach "
    + "the chat", async (kind, client, send) => {
    const t = await chatted(client, send);
    expect(existsSync(t.dir)).toBe(true);
    expect(t.usage.length).toBeGreaterThan(0);
    expect(new Set(t.usage.map((u) => u.job))).toEqual(new Set([t.job]));
    // every call of the read named what it was for: none was refused
    expect(t.profile.documents.map((x) => [x.kind,
      (x as { why?: string }).why ?? ""]))
      .toEqual([[kind === "a link" ? "link" : "file", ""]]);
    expect(t.profile.facts.map((f) => f.say)).toContain(FACT);
    expect(t.told).toContain(FACT);
    expect(t.profile.facts[0]!.source.kind)
      .toBe(kind === "a link" ? "link" : "document");
    expect(opened).toEqual(kind === "a link"
      ? ["https://example.com/leaflet"] : []);
  }, 120_000);
});
