// One profile store for every service (LEDGER 4zq): what the client
// removes on their page is gone for each of them.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync, readdirSync } from "node:fs";
import { marketingDossierRemove } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { changeDossier, remember }
  from "../../../tools/lib/client-dossier.mjs";
import { profileDoors, profileRecords } from "../src/client-profile";
import type { ProdHost } from "../src/build";

const SAY = "We deliver before eight";
const nothing = async () => ({ ok: false as const });
// a host whose database must not be asked for the profile here
const host = { time: { iso: () => "2026-12-22T10:00:00.000Z" },
  db: { query: async () => { throw new Error("the wrong store"); } },
  ports: { store: { get: nothing,
    list: async () => ({ ok: true as const, records: [] }) } },
} as unknown as ProdHost;

describe("the profile store", () => {
  it("every service sees what the client removed", async () => {
    const env = { MARKETING_SERVICE_FOLDER:
      mkdtempSync(path.join(tmpdir(), "profile-")) };
    const mine = profileRecords(host, env);
    await remember(mine, "c1", [{ area: "difference", say: SAY,
      source: { kind: "chat", ref: "chat" } }]);
    const doors = profileDoors(host, env);
    const seen = async () => Object.fromEntries(await Promise.all(
      Object.entries(doors.services).map(async ([name, read]) =>
        [name, (await read("c1")).includes(SAY)])));
    const names = ["website", "organic-social", "paid",
      "search-optimisation", "logo-identity", "intake"];
    const all = (v: boolean) => Object.fromEntries(names.map(
      (n) => [n, v]));
    expect(await seen()).toEqual(all(true));
    await changeDossier(mine, "c1", (d) => marketingDossierRemove(d,
      d.facts[0]!.id, "2026-12-22T11:00:00.000Z"));
    expect(await seen()).toEqual(all(false));
  });

  it("no wiring reads the profile from a store of its own", () => {
    const src = path.resolve(import.meta.dirname, "../src");
    const bad = readdirSync(src).filter((f) => f.endsWith(".ts"))
      .filter((f) => new RegExp("(giveFacts|briefWithProfile|profiled)"
        + "\\(\\s*"
        + "(pgRecords|socialActRecords)")
        .test(readFileSync(path.join(src, f), "utf8")));
    expect(bad).toEqual([]);
  });
});
