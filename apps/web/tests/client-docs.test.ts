// Who may see and approve the website documents: the seat's own client
// only; a member reads; only the account owner writes.
import { beforeAll, describe, expect, it, vi } from "vitest";
import path from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { approvalOrder, orderOf, WORD }
  from "../../../tools/fixtures/site-approval-order.mjs";

vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: {
    store: { list: async () => ({ ok: true, records: [] }) }, identity: {
    require: async (s: string, client: string, roles: string[]) => {
      const [of, role] = s.split(":");
      return of === client && roles.includes(role ?? "") ? { ok: true }
        : { ok: false, code: "forbidden", message: "not yours" };
    } } } }),
}));

const docs = await import("../src/server/client-docs");
const C = "demo-bakery";
const seat = (client: string, role: string) => ({ client,
  session: `${client}:${role}`,
  signer: { name: "Fixture Person" } }) as never;
const owner = seat(C, "client-owner");
const member = seat(C, "client-member");
const other = seat("demo-florist", "client-owner");
let file = "";
let shown: Record<string, string> = {};

beforeAll(async () => {
  const made = await approvalOrder(C);
  file = made.file;
  vi.stubEnv("MARKETING_ORDERS_DIR", made.dir);
  vi.stubEnv("MARKETING_REPO_ROOT",
    path.resolve(import.meta.dirname, "../../.."));
  const v = await docs.siteDocsOf(owner, C);
  shown = Object.fromEntries(v!.docs.map((d) => [d.artifact, d.token!]));
}, 120_000);

describe("another client", () => {
  it("sees nothing and changes nothing", async () => {
    const before = orderOf(file);
    expect(await docs.siteDocsOf(other, C)).toBeNull();
    expect(await docs.siteDocsOf(other, "demo-florist")).toBeNull();
    expect(await docs.approveDocs(other, C, WORD, shown))
      .toEqual({ ok: false, code: "not-ready" });
    expect(orderOf(file)).toEqual(before);
  });
});

describe("a member of the client", () => {
  it("reads but cannot approve or ask for a change", async () => {
    const before = orderOf(file);
    expect((await docs.siteDocsOf(member, C))!.docs).toHaveLength(3);
    expect(await docs.mayApprove(member, C)).toBe(false);
    expect((await docs.approveDocs(member, C, WORD, shown)).ok).toBe(false);
    expect((await docs.askChange(member, C, "website-brief", "x", shown)).ok)
      .toBe(false);
    expect(orderOf(file)).toEqual(before);
  });
});

describe("a document file that cannot be read", () => {
  it("leaves the client's pages standing", async () => {
    const doc = (orderOf(file) as
      { awaiting: { doc: string }[] }).awaiting[0]!.doc;
    const was = readFileSync(doc, "utf8");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    writeFileSync(doc, "{");
    const got = await docs.siteDocsOf(owner, C);
    writeFileSync(doc, was);
    expect(got).toBeNull();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

describe("the account owner", () => {
  it("approves, signed under their seat's own client id", async () => {
    expect(await docs.approveDocs(owner, C, WORD, shown))
      .toEqual({ ok: true });
    expect((orderOf(file) as unknown as
      { signed: string[] }).signed)
      .toContain("website-copy");
  }, 120_000);
});
