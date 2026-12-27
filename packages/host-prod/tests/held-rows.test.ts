// A refused build filing and a held zip each stand as one row on the
// team's list, which a restart keeps, until they are solved.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { syncBuild } from "../src/build-record";
import { releaseHeld } from "../src/release-hold";
import { CLIENT, freshDb, host } from "./kit";

vi.spyOn(console, "warn").mockImplementation(() => {});
const JOB = "C-0012-J001";
type Host = Awaited<ReturnType<typeof host>>;

const openRows = async (h: Host) => {
  const l = await h.ports.store.list(CLIENT, "alarm",
    (a) => a.kind === "talk-held" && a.closedAt === undefined);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record.subject);
};
const orderDir = (order: object) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hr-"));
  const file = path.join(dir, "order.json");
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, file };
};

describe("a build whose filing is refused", () => {
  it("has one row across a restart, gone once filed", async () => {
    const db = await freshDb();
    const { dir, file } = orderDir({ records: [{ artifact:
      "website-build", buildDir: "b1", finished: "x" }] });
    const s = { builds: undefined, client: CLIENT, job: JOB, file };
    const bad = { envelope: { artifact: "website-build", version: 1 },
      body: { pages: 1 } };
    await syncBuild(await host(db), { ...s, doc: bad });
    const after = await host(db);
    await syncBuild(after, s);
    expect(await openRows(after)).toEqual([`build-filing ${JOB}`]);
    // a person puts the document right: the version stands on file
    const list = after.ports.store.list;
    after.ports.store.list = (async (c: string, kind: string, keep: never) =>
      kind === "document" ? { ok: true, records: [{ record: {} }] }
        : list(c, kind as never, keep)) as never;
    await syncBuild(after, s);
    expect(await openRows(after)).toEqual([]);
  });
});

describe("a held zip", () => {
  it("has one row across a restart, gone once it may go", async () => {
    const db = await freshDb();
    const { dir, file } = orderDir({ conceptPath: "cards" });
    const r = { client: CLIENT, job: JOB, file, builds: dir };
    expect(await releaseHeld(await host(db), r)).toBe(true);
    const after = await host(db);
    expect(await releaseHeld(after, r)).toBe(true);
    expect(await openRows(after)).toEqual([`zip-held ${JOB}`]);
    fs.writeFileSync(file, "{}");
    expect(await releaseHeld(after, r)).toBe(false);
    expect(await openRows(after)).toEqual([]);
  });
});
