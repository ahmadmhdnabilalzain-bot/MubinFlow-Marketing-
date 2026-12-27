// A server killed while holding a file's lock leaves it behind. The job
// that meets it on the next server waits until the holder is judged dead:
// no try is used up, nothing is filed and nothing is lost.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withFile } from "../../../tools/lib/file-lock.mjs";
import {
  enqueue, QUEUE_DEFAULTS, workRound, type Handler,
} from "../src";
import { freshQueue, hand } from "./kit";

describe("a killed server's file lock", () => {
  it("costs the job that meets it no try", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dead-lock-"));
    const file = path.join(dir, "order.json");
    // another server's mark: it cannot be asked by its pid, and it is dead
    fs.writeFileSync(`${file}.lock`, JSON.stringify({ pid: 1,
      host: "old-server", boot: "old", space: "pid:[1]" }));
    const work: Handler = {
      plan: () => ({ costCeilingMicros: 0, needs: [] }),
      run: async () => {
        withFile(file, () => fs.writeFileSync(file, "written"));
        return { ok: true };
      },
    };
    const db = await freshQueue(), now = hand();
    await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
    await workRound({ db, now, id: "w1", slots: 1,
      settings: QUEUE_DEFAULTS, handlers: { work } });
    const r = await db.query("select state, attempts, last_cause from "
      + "queue_units where id = 'u1'", []);
    expect(r.rows[0]).toMatchObject({ state: "done", attempts: 1 });
    expect(fs.readFileSync(file, "utf8")).toBe("written");
    fs.rmSync(dir, { recursive: true, force: true });
  }, 150_000);
});
