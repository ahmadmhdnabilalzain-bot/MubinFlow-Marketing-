import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ownerOrder } from "../src/server/sign/orders";
import { ownerUserId } from "../src/server/directory";

// LEDGER 4te, 4sm: the Arabic card never shows the English brief as
// final. With no Arabic draft it says the brief is being made; with a
// current draft it shows that draft, marked awaiting the Arabic check.
const REPO = path.resolve(__dirname, "../../..");
const ID = "mubinflow-ae-site";
const OWNER = "boss@example.test";
const owner = { session: "s", client: null, reader: "operator" as const,
  signer: { userId: ownerUserId(OWNER), name: "Owner",
    role: "operator" } } as never;
let root: string;
const file = () => path.join(root, ID, "order.json");

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "sba-"));
  const home = path.join(root, ID);
  // a frozen copy of the order awaiting its brief, not the live order
  fs.cpSync(path.join(REPO, "jobs/fixtures/site-order-awaiting-brief"), home,
    { recursive: true });
  const o = JSON.parse(fs.readFileSync(file(), "utf8"));
  o.awaiting = o.awaiting.map((a: { doc: string }) => ({ ...a,
    doc: a.doc.replace(/^jobs\/mubinflow-ae-site\//, `${home}/`) }));
  delete o.materials;
  fs.writeFileSync(file(), JSON.stringify(o, null, 2));
  process.env["MF_JOBS_ROOT"] = root;
  process.env["MARKETING_OWNER_EMAILS"] = OWNER;
  process.env["MARKETING_REPO_ROOT"] = REPO;
});
afterAll(() => { delete process.env["MF_JOBS_ROOT"]; });

describe("the brief in Arabic on the owner's card", () => {
  it("has no Arabic text until the translation step has run", async () => {
    const r = await ownerOrder(owner, ID);
    expect(r.ok && r.value.brief?.ar).toBeNull();
  });
  it("the page shows English only on the English side", () => {
    const src = fs.readFileSync(path.join(__dirname,
      "../src/app/sign/orders/[id]/page.tsx"), "utf8");
    const arabicBranch = src.slice(src.indexOf("arabicUi && v.brief.ar"),
      src.indexOf(": <>\n          <p className=\"app-t-small\">"
        + "{t(\"inEnglish\")}"));
    expect(arabicBranch.length).toBeGreaterThan(50);
    expect(arabicBranch).not.toContain("v.brief.text");
    expect(arabicBranch).toContain("brief-ar-pending");
  });
});
