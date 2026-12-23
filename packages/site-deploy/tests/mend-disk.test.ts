// A full disk and a write that breaks off never leave their rules file
// emptied in silence, and nothing is published over such a file.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { goLiveElsewhere } from "../src";
import type { Http } from "../src/http";
import { memoryBackups } from "./backups";
import { inputOf } from "./launch-kit";
import {
  clientHost, HTACCESS, order, publish, release, theirs, wayBack,
  type Host,
} from "./switch-kit";

let host: Host;
beforeAll(async () => { host = await clientHost(); });
afterAll(() => host.close());
beforeEach(() => host.reset());
const rules = () => host.disk.get(HTACCESS)!.toString();
/** The disk has no room for their rules file or the one beside it. */
const FULL = (p: string) => /\/\.(htaccess|htmfnew)$/.test(p)
  && !p.includes("/mf-");
/** Room beside it, none when theirs itself is written. */
const THEIRS_ONLY = (p: string) => p === HTACCESS;

describe("a full disk", () => {
  it("is found beside their file, which is never touched", async () => {
    const was = theirs(host);
    host.state.brim = FULL;
    expect(await publish(order()(host), release("one")))
      .toMatchObject({ code: "nothing-changed" });
    expect(theirs(host)).toBe(was);
  });

  it("that empties theirs: stuck, held, and the copy stays", async () => {
    const had = rules(), was = theirs(host), open = order();
    host.state.brim = THEIRS_ONLY;
    for (const go of [() => publish(open(host), release("one")),
      () => publish(open(host), release("one")),
      () => wayBack(open(host))]) {
      expect(await go()).toMatchObject({ code: "stuck", held: true });
      expect(host.disk.get(HTACCESS)!.length).toBe(0);
    }
    const i = open(host);
    const kept = await i.copies.get(`was-${i.state.was}`);
    expect(Buffer.from(kept![0]!.bytes).toString()).toBe(had);
    host.state.brim = undefined;
    expect(await publish(open(host), release("one")))
      .toMatchObject({ code: "live" });
    expect(theirs(host)).toBe(was);
  });
});

it("a run killed with their file emptied publishes nothing over it",
  async () => {
    const open = order();
    host.state.cut = { path: HTACCESS, bytes: 0 };
    let dead = false;
    const http: Http = async (r) => {
      if (dead) throw new Error("stopped");
      const res = await host.http(r);
      if (host.state.cut === undefined) {
        dead = true;
        throw new Error("stopped");
      }
      return res;
    };
    const i = open(host, http), saved = i.save;
    await publish({ ...i, save: () => { if (!dead) saved(); } },
      release("one"));
    expect(rules()).toBe("");
    host.state.brim = THEIRS_ONLY;
    const folders = host.dirs.size;
    expect(await publish(open(host), release("two")))
      .toMatchObject({ code: "stuck", held: true });
    expect(rules()).toBe("");
    expect(host.dirs.size).toBe(folders);
  });

it("holds the launch and keeps saying why, until it is put back",
  async () => {
    const i = inputOf("cpanel", host.http, { backups: memoryBackups() });
    host.state.brim = THEIRS_ONLY;
    for (let n = 0; n < 2; n++) {
      expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
        code: "not-restored", next: "triage" });
    }
    expect(i.state.failed?.code).toBe("not-restored");
  });

it("an unapproved build reaches nothing on their host", async () => {
  const i = inputOf("cpanel", host.http);
  i.approved = { fingerprint: "another", at: "t" };
  const writes = host.state.writes;
  expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
    code: "release-missing", next: "client" });
  expect(host.state.writes).toBe(writes);
});
