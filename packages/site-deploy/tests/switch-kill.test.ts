// The process stops before and after EVERY call to the host, and at
// that moment the client changes a file. Afterwards every byte of
// theirs that is not our block is as they left it, the site answers, and
// the next run ends in a known state.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Http } from "../src/http";
import { ROOT } from "./fake-cpanel";
import {
  clientHost, HTACCESS, order, publish, release, theirs, wayBack,
  type Host,
} from "./switch-kit";

let host: Host;
beforeAll(async () => { host = await clientHost(); });
afterAll(() => host.close());

const append = (path: string, words: string) => host.put(path,
  Buffer.concat([host.disk.get(path) ?? Buffer.alloc(0),
    Buffer.from(words)]));
const CHANGES: [string, () => void][] = [["nothing", () => {}],
  ["a rule in .htaccess", () => append(HTACCESS, "# theirs, new\n")],
  [".htaccess emptied", () => host.put(HTACCESS, Buffer.alloc(0))],
  ["a page", () => host.put(`${ROOT}/index.html`, Buffer.from("MENDED"))],
  ["a picture", () => host.put(`${ROOT}/img/logo.png`,
    Buffer.from("NEW \u0001"))],
  ["a new file", () => host.put(`${ROOT}/new.txt`, Buffer.from("new"))]];

type Open = ReturnType<typeof order>;
type Op = { name: string; before(o: Open): Promise<unknown>;
  run(o: Open, http: Http): Promise<unknown> };
const go = (words: string) => (o: Open, http: Http) =>
  publish(o(host, http), release(words));
const OPS: Op[] = [
  { name: "a first publish", before: async () => {}, run: go("one") },
  { name: "a second publish", before: (o) => go("one")(o, host.http),
    run: go("two") },
  { name: "a way back", before: (o) => go("one")(o, host.http),
    run: (o, http) => wayBack(o(host, http)) },
  { name: "a way back to the release before", before: async (o) => {
    await go("one")(o, host.http);
    await go("two")(o, host.http);
  }, run: (o, http) => wayBack(o(host, http)) }];

async function total(op: Op) {
  host.reset();
  const o = order();
  await op.before(o);
  let n = 0;
  await op.run(o, async (r) => { n++; return host.http(r); });
  return n;
}

/** Stops before (`sent` false) or after call `at`. */
async function stopped(op: Op, at: number, sent: boolean,
  change: () => void) {
  host.reset();
  const o = order();
  await op.before(o);
  const was = theirs(host);
  let n = 0, dead = false, left = "";
  const die = (): never => {
    if (!dead) { change(); left = theirs(host); }
    dead = true;
    throw new Error("stopped");
  };
  const http: Http = async (r) => {
    if (dead || (++n === at && !sent)) die();
    const res = await host.http(r);
    if (n === at) die();
    return res;
  };
  // after the stop nothing of this run is written down any more
  const frozen: Open = (h, web) => {
    const i = o(h, web);
    return { ...i, save: () => { if (!dead) i.save(); }, copies: {
      put: async (k, f) => { if (!dead) await i.copies.put(k, f); },
      get: i.copies.get } };
  };
  await op.run(frozen, http).catch(() => undefined);
  return { o, was, left: dead ? left : theirs(host) };
}

const SHOWN = /<title>(one|two)<\/title>|^200 THEIR front page|^200 MENDED/;

describe.each(OPS)("$name", (op) => {
  it("keeps their bytes, stopped at every call", async () => {
    const calls = await total(op);
    expect(calls).toBeGreaterThan(5);
    for (let at = 1; at <= calls; at++) {
      for (const sent of [false, true]) {
        for (const [what, change] of CHANGES) {
          const at_ = `${op.name}, ${sent ? "after" : "before"} call ${at}`
            + `, ${what}`;
          const { o, was, left } = await stopped(op, at, sent, change);
          // a file left empty with a write of ours not yet read back is
          // put back from the copy kept; any other change is left be
          const theirsNow = what === ".htaccess emptied"
            ? [left, was] : [left];
          expect(theirs(host), at_).toBe(left);
          // the next run, whichever it is, ends somewhere known
          for (const next of [op.run, (x: Open) => wayBack(x(host))]) {
            const r = await next(o, host.http) as { code: string };
            expect(r.code, at_).not.toBe("stuck");
            expect(theirsNow, at_).toContain(theirs(host));
            expect(await host.on("/"), at_).toMatch(SHOWN);
          }
        }
      }
    }
  }, 600_000);
});
