// The option to keep the records in a database: off by default, and
// when given, the pilot's ports are the database's.
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { expect, it } from "vitest";
import { openPilot } from "../src/host";
import { ROOT, scripted, tempRun } from "./kit";

it("opens on a database when one is given", async () => {
  const db = pgliteRunner(await PGlite.create() as never);
  const o = await openPilot({ folder: tempRun(), root: ROOT,
    session: scripted(), database: db });
  if (!o.ok) throw new Error(o.message);
  const f = await o.pilot.ports.files.put("demo-bakery",
    { purpose: "logo", bytes: new Uint8Array([1, 2]) });
  expect(f.ok).toBe(true);
  const rows = await db.query("select count(*)::int as n from files");
  expect(rows.rows[0]).toEqual({ n: 1 });
  await o.pilot.close();
  await db.close();
}, 60_000);
