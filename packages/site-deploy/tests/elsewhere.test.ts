// Live on a client's own cPanel, against a stand-in on this machine:
// read back, rolled back, and held for the host's own backup.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import {
  confirmHostBackup, fingerprintOf, goLiveElsewhere, hostBackups,
  hostKey, type ElsewhereInput, type HostRef,
} from "../src";
import type { SiteFile } from "../src/adapter";
import type { Held } from "../src/launch/elsewhere";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { CLIENT, file, KEY, opts } from "./kit";

const NOW = Date.parse("2026-12-23T08:00:00Z");
let host: Awaited<ReturnType<typeof fakeCpanel>>;
beforeAll(async () => { host = await fakeCpanel(KEY); });
afterAll(() => host.close());
beforeEach(() => {
  host.disk.clear();
  host.dirs.clear();
  host.dirs.add(ROOT);
  host.state.stale = false;
  host.put(`${ROOT}/index.html`, Buffer.from("<html>OLD"));
});

const page = (title: string, dir: string, at: string) =>
  `<html lang="en" dir="${dir}"><title>${title}</title><link `
  + `rel="canonical" href="https://demo.example/${at}"></html>`;
const files: SiteFile[] = [
  file("index.html", page("Demo", "ltr", "")),
  file("en/index.html", page("Demo en", "ltr", "en/")),
  file("ar/index.html", page("Demo ar", "rtl", "ar/")),
  file("logo.png", "new-logo")];
const ref: HostRef = { client: CLIENT, ref: "secret:site-host:abcd1234",
  type: "cpanel", facts: { host: "cp.demo.example", cpanelUser: "u",
    docroot: ROOT } };

function input(over: Partial<ElsewhereInput> = {}): ElsewhereInput {
  const print = fingerprintOf(files, null);
  const state: LaunchState = { staging: { fingerprint: print,
    stamp: "B1", url: "https://s.example", at: "t" } };
  return { site: { job: "MF-DEMO-1", client: CLIENT, files,
    config: null }, tools: { now: () => NOW }, stamp: "B1",
  options: opts(host.http), host: ref, domain: "demo.example",
  approved: { fingerprint: print, at: "t" }, gates: "g", state,
  save: () => {}, confirms: [], sleep: async () => {},
  backups: memoryBackups(),
  receive: async (f) => ({ ok: true, files: f }), ...over };
}
const served = () => host.disk.get(`${ROOT}/index.html`)?.toString();

describe("live on the client's cPanel", () => {
  it("publishes, reads the domain back and records it", async () => {
    const i = input();
    const r = await goLiveElsewhere(i);
    expect(r).toMatchObject({ ok: true, url: "https://demo.example" });
    expect(served()).toContain("<title>Demo</title>");
    expect(i.state.live?.fingerprint).toBe(fingerprintOf(files, null));
    expect(JSON.stringify(i.state)).not.toContain(KEY);
    const calls = host.state.calls;
    expect(await goLiveElsewhere(i)).toMatchObject({ already: true });
    expect(host.state.calls).toBe(calls);
  });
  it("puts the old site back when the read-back fails", async () => {
    host.state.stale = true;
    const i = input();
    const r = await goLiveElsewhere(i);
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(served()).toBe("<html>OLD");
    expect(host.disk.has(`${ROOT}/en/index.html`)).toBe(false);
    expect(host.disk.has(`${ROOT}/mf-release.txt`)).toBe(false);
    expect(i.state.failed?.n).toBe(1);
    expect(i.state.live).toBeUndefined();
  });
  it("waits for every file to be confirmed, then goes on", async () => {
    host.put(`${ROOT}/logo.png`, Buffer.from("old-logo"));
    const held = await goLiveElsewhere(input());
    expect(held).toMatchObject({ ok: false, code: "host-backup-needed",
      files: ["logo.png"], hostKey: hostKey(ref) });
    expect(served()).toBe("<html>OLD");
    const store = marketingMemoryStore();
    await confirmHostBackup(store, { host: ref, files: ["logo.png"],
      now: NOW - 1000, by: { kind: "client", id: "sara" },
      attempt: held.ok ? "" : (held as Held).attempt,
      stamps: (held as Held).stamps });
    const confirms = await hostBackups(store, ref);
    expect(await goLiveElsewhere(input({ confirms })))
      .toMatchObject({ ok: true });
  });
  it("counts no confirmation for another folder, another publish or a "
    + "file since changed", async () => {
    host.put(`${ROOT}/logo.png`, Buffer.from("old-logo"));
    const held = await goLiveElsewhere(input()) as Held;
    const store = marketingMemoryStore();
    const by = { kind: "client", id: "sara" };
    const given = { host: ref, files: ["logo.png"], now: NOW, by,
      attempt: held.attempt, stamps: held.stamps };
    const other = { ...ref, facts: { ...ref.facts, docroot: "/shop" } };
    await confirmHostBackup(store, { ...given, host: other });
    expect(await hostBackups(store, ref)).toEqual([]);
    await confirmHostBackup(store, { ...given, attempt: "another" });
    await confirmHostBackup(store, given);
    // the client's own file is changed at their host after they confirm
    host.put(`${ROOT}/logo.png`, Buffer.from("newer-logo"));
    const confirms = await hostBackups(store, ref);
    expect(await goLiveElsewhere(input({ confirms })))
      .toMatchObject({ ok: false, code: "host-backup-needed" });
  });
  it("publishes nothing the client has not approved", async () => {
    const r = await goLiveElsewhere(input({ approved: undefined }));
    expect(r).toMatchObject({ ok: false, code: "release-missing" });
    expect(served()).toBe("<html>OLD");
  });
});
