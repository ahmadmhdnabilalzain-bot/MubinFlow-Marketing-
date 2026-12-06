// The intake reader in the driver: the files a decisions file lists
// are attached, read by the package's reader (the model that sees is
// scripted), and the run page shows each one, how it was read and
// what was found. The papers are made up.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { readReads } from "../src/ledger";
import {
  answerFor, docxOf, pdfOf, pngOf, scripted as seen,
} from "../../intake-reader/tests/kit";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

describe("the driver reads what the client attached", () => {
  it("shows each file, how it was read and what was found", async () => {
    const folder = tempRun();
    mkdirSync(path.join(folder, "in"));
    const put = (n: string, b: Uint8Array) =>
      writeFileSync(path.join(folder, "in", n), b);
    put("licence.png", pngOf());
    put("profile.pdf", await pdfOf([["Demo Bakery profile",
      "We bake bread and cakes in Sharjah."]]));
    put("menu.docx", docxOf(["Bread 5", "Cake 40"]));
    const m = seen((r) => answerFor(r, { 1: ["Licence No: 778899",
      "Activity: Bakery"] }, [{ field: "number", value: "778899",
      page: 1 }]));
    const o = await openPilot({ folder, root: ROOT, session: scripted(),
      see: m.see, sorter: { sort: async () => ({ ok: false,
        code: "unavailable", message: "none" }) } });
    if (!o.ok) throw new Error(o.message);
    const d = decisionsOf();
    d.intake = { ...d.intake!, files: [
      { purpose: "licence", path: "in/licence.png" },
      { purpose: "profile", path: "in/profile.pdf" },
      { purpose: "catalogue", path: "in/menu.docx" }] };
    await drive(o.pilot, d);
    await o.pilot.close();
    const reads = readReads(folder);
    expect(reads.map((r) => r.kind).sort()).toEqual(
      ["picture", "pdf", "word"].sort());
    const page = await buildPage(folder);
    if (!page.ok) throw new Error(page.message);
    const html = readFileSync(page.file, "utf8");
    expect(html).toContain("in/licence.png");
    expect(html).toContain("page 1 seen");
    expect(html).toContain("page 1 taken");
    expect(html).toContain("number: 778899 (page 1, given by the client, "
      + "not checked)");
    expect(html).toContain("nothing here is checked");
    expect(CLIENT).toBe("demo-bakery");
  }, 120_000);
});
