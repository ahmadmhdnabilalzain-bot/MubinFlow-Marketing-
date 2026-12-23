// Review: on the production host the app files and reads the worker
// service's records in the host's database, where the worker looks,
// whatever service folder is named.
import { afterAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { records as chatRecords } from "../src/server/chat";
import { socialDelivery } from "../src/server/social-view";
import { fileAct, serviceRecords } from "../src/server/social-view-node";
import { prodKit } from "./prod-kit";

process.env["MARKETING_SERVICE_FOLDER"] =
  mkdtempSync(path.join(tmpdir(), "svc-"));
const slot = globalThis as unknown as { __mubin?: { kit?: unknown } };

describe("the service's records on the production host", () => {
  afterAll(() => { delete slot.__mubin?.kit; });

  it("are the host's database, for the pages' reads and writes",
    async () => {
      const { kit } = await prodKit();
      const db = kit.records!;
      await fileAct("olive-cafe", "o1", { piece: "p1", kind: "approve" },
        "2026-12-07T09:00:00.000Z");
      expect(await db.list("social-acts", "olive-cafe/o1"))
        .toHaveLength(1);
      await db.put("social-delivery", "olive-cafe/o1", { ref: "r" });
      expect(await socialDelivery("olive-cafe", "o1"))
        .toEqual({ ref: "r" });
      slot.__mubin!.kit = Promise.resolve(kit);
      await (await chatRecords()).put("search-order", "k", { n: 1 });
      expect(await db.get("search-order", "k")).toEqual({ n: 1 });
      await kit.close();
      // closed: the folder again, not a closed database
      expect(await serviceRecords()!.get("social-delivery",
        "olive-cafe/o1")).toBeUndefined();
    });
});
