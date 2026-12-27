// A records folder that cannot be read is not an empty one: "no talks"
// would leave every held reply waiting with all green.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fileRecords } from "../src/records";

const root = () => fs.mkdtempSync(path.join(os.tmpdir(), "records-"));

describe("listing records kept as files", () => {
  it("is empty where the folder is not there yet", async () => {
    expect(await fileRecords(root()).list("desk")).toEqual([]);
  });

  it("throws where the folder cannot be read", async () => {
    const at = root();
    // a file in the folder's place: no user, root included, can list it
    fs.writeFileSync(path.join(at, "desk"), "");
    await expect(fileRecords(at).list("desk")).rejects.toThrow(/ENOTDIR/);
  });
});
