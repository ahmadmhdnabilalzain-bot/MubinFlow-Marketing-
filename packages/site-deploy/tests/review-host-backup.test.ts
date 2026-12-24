// A publish that would overwrite a picture the restore point does not
// hold waits for a person to confirm the host's own backup.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  confirmHostBackup, fingerprintOf, freeChecks, goLive, hostBackups,
  PRE_LAUNCH,
} from "../src";
import type { GoLiveInput, PreLaunch } from "../src/golive";
import { file, hostRef, opts, scripted, OWN } from "./kit";

const NOW = Date.parse("2026-12-12T21:00:00Z");
const files = [file("index.html", "<h1>Demo</h1>"),
  file("img/logo.png", "new")];
const host = hostRef("cpanel");
const input = (over: Partial<GoLiveInput> = {}): GoLiveInput => ({
  host, files, config: null, now: NOW, stagingProved: true,
  backup: { files: [], notes: [], limits: [],
    uncopied: ["img/Logo.png", "img/other.jpg"] },
  record: { takenAt: "2026-12-12T20:30:00Z", hash: "h", fileCount: 0,
    limits: [], rehearsal: { state: "platform-rollback" } },
  release: { classId: "publish-page-or-site-change", by: "client-owner",
    at: "t", planHash: fingerprintOf(files, null) },
  own: OWN,
  preLaunch: Object.fromEntries(PRE_LAUNCH.map((c) =>
    [c, { pass: true, evidence: "e" }])) as PreLaunch,
  smoke: { base: "https://demo.example", pages: ["/"], marker: "Demo" },
  ...over });

describe("review-host-backup: files the route cannot copy", () => {
  it("asks for the host's backup before anything is written", async () => {
    const s = scripted();
    const r = await goLive(opts(s.http), input());
    expect(r).toMatchObject({ ok: false, code: "host-backup-needed",
      next: "client", message: expect.stringContaining("img/Logo.png") });
    expect(r.ok ? "" : r.message).not.toContain("other.jpg");
    expect(s.seen).toHaveLength(0);
  });
  it("goes on with no overlap", () => {
    const backup = { files: [], notes: [], limits: [],
      uncopied: ["img/other.jpg"] };
    expect(freeChecks(input({ backup })).ok).toBe(true);
  });
  it("keeps who confirmed and when, and only a person can", async () => {
    const store = marketingMemoryStore();
    const no = await confirmHostBackup(store, { host, now: NOW,
      files: ["img/Logo.png"], by: { kind: "agent", id: "web" } });
    expect(no).toMatchObject({ ok: false, code: "person-needed" });
    expect(await hostBackups(store, host)).toEqual([]);
    const yes = await confirmHostBackup(store, { host, now: NOW,
      files: ["img/Logo.png"], by: { kind: "person", id: "sara" } });
    expect(yes.ok).toBe(true);
    const kept = await hostBackups(store, host);
    expect(kept).toMatchObject([{ by: { kind: "person", id: "sara" },
      at: "2026-12-12T21:00:00.000Z" }]);
    expect(freeChecks(input({ hostBackups: kept })).ok).toBe(true);
    // a file the person was not told of asks again
    const more = { files: [], notes: [], limits: [],
      uncopied: ["img/logo.png"] };
    expect(freeChecks(input({ hostBackups: kept, backup: more })).ok)
      .toBe(false);
  });
  it("counts no confirmation for another folder or publish", async () => {
    const store = marketingMemoryStore();
    const given = { host, now: NOW, files: ["img/Logo.png"],
      by: { kind: "person", id: "sara" }, attempt: "another" };
    const other = { ...host, facts: { ...host.facts, docroot: "/shop" } };
    await confirmHostBackup(store, { ...given, host: other });
    expect(await hostBackups(store, host)).toEqual([]);
    await confirmHostBackup(store, given);
    const hostBackupsKept = await hostBackups(store, host);
    expect(freeChecks(input({ hostBackups: hostBackupsKept,
      attempt: "this-one" })).ok).toBe(false);
  });
});
