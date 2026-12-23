// A built site whose filing is refused is kept, tried again and told.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { syncBuild } from "../src/build-record";
import { CLIENT, freshDb, host } from "./kit";

const JOB = "C-0012-J001";
const doc = { envelope: { artifact: "website-build", version: 1 },
  body: { pages: 1 } };

describe("a build whose filing is refused", () => {
  it("is kept beside the order, not marked, told once", async () => {
    const h = await host(await freshDb());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bf-"));
    const file = path.join(dir, "order.json");
    fs.writeFileSync(file, JSON.stringify({ records: [{
      artifact: "website-build", buildDir: "b1", finished: "x" }] }));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const s = { builds: undefined, client: CLIENT, job: JOB, file };
    // the document is not one the store takes
    await syncBuild(h, { ...s, doc });
    await syncBuild(h, s);
    const built = await h.db.query("select key from host_kv where area = "
      + "'runner-built'");
    const told = await h.db.query("select key from host_kv where area = "
      + "'runner-held' and key like 'filing:%'");
    warn.mockRestore();
    expect(built.rows).toHaveLength(0);
    expect(told.rows).toHaveLength(1);
    const kept = path.join(dir, "docs", "website-build-1.json");
    expect(JSON.parse(fs.readFileSync(kept, "utf8"))).toEqual(doc);
  });
});
