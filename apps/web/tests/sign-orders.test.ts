import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  orderFiles, ownerOrder, ownerOrders, signOrder,
} from "../src/server/sign/orders";
import { ownerUserId } from "../src/server/directory";
import { jobWorld } from "./job-world";
import { MADE_ID as ID, madeBrief } from "./made-brief";

// LEDGER 4te, 4tm: the owner signs what we will build, in the app, by
// the typed word, on a made-up order. A non-owner is refused,
// a wrong or missing word signs nothing, the act is in the job's
// history and the door opens after the brief is signed.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
let root: string;
const REPO = path.resolve(__dirname, "../../..");
const OWNER = "boss@example.test";
const owner = { session: "s", client: null, reader: "operator" as const,
  signer: { userId: ownerUserId(OWNER), name: "Owner",
    role: "operator" } } as never;
const file = () => path.join(root, ID, "order.json");
const text = () => fs.readFileSync(file(), "utf8");

beforeAll(async () => {
  w = await jobWorld();
  root = madeBrief(REPO, "so-").root;
  process.env["MF_JOBS_ROOT"] = root;
  process.env["MARKETING_OWNER_EMAILS"] = OWNER;
  process.env["MARKETING_REPO_ROOT"] = REPO;
}, 120_000);
afterAll(async () => {
  delete process.env["MF_JOBS_ROOT"];
  await w?.kit.close();
});

describe("the owner's page for signing", () => {
  it("lists the file orders under the jobs root", async () => {
    expect(orderFiles()).toEqual([file()]);
    const r = await ownerOrders(owner);
    expect(r.ok && r.value.map((o) => o.next)).toEqual(["sign-brief"]);
  });
  it("refuses a client's owner, a member and the operator", async () => {
    for (const s of [w.owner, w.member, w.operator]) {
      expect(await ownerOrders(s)).toMatchObject({ ok: false,
        code: "not-found" });
      expect(await ownerOrder(s, ID)).toMatchObject({ ok: false });
      expect(await signOrder(s, ID, "brief", "Confirmed"))
        .toMatchObject({ ok: false, code: "not-found" });
    }
  });
  it("shows the brief and what changed, first", async () => {
    const r = await ownerOrder(owner, ID);
    expect(r.ok && r.value.next).toBe("sign-brief");
    const b = r.ok ? r.value.brief : null;
    expect(b?.version).toBe(1);
    expect(b?.changes.map((c) => c.said)).toEqual([
      "Name Nakhla - Stock first and Nakhla - Bookings second.",
      "Say that we are based in Sharjah.",
      "The one thing a visitor should do is book a demo."]);
    expect(b?.text).toMatch(/Nakhla - Stock/);
    expect(b?.text.length).toBeGreaterThan(5000);
  });
  it("planted: no word, a blank word or a wrong word signs nothing",
    async () => {
      const before = text();
      for (const word of ["", "   ", "banana"]) {
        expect(await signOrder(owner, ID, "brief", word))
          .toMatchObject({ ok: false, code: "wrong-word" });
      }
      expect(text()).toBe(before);
      const act = fs.readFileSync(path.join(__dirname,
        "../src/app/sign/orders/[id]/actions.ts"), "utf8");
      expect(act).toMatch(/form\.get\("word"\)/);
      expect(act).toMatch(/requireOwner\(\)/);
    });
  it("the page cannot be confirmed before the brief", async () => {
    expect(await signOrder(owner, ID, "readback", "Confirmed"))
      .toMatchObject({ ok: false, code: "not-ready" });
  });
  it("planted: a client's order is refused aloud to the owner's page",
    async () => {
      const before = text();
      const { ownSite: _, ...theirs } = JSON.parse(before);
      fs.writeFileSync(file(), JSON.stringify(theirs));
      const named = { ...owner as object, signer: {
        userId: ownerUserId(OWNER), name: "Test owner",
        role: "operator" } } as never;
      const no = { ok: false, code: "not-yours",
        message: expect.stringMatching(/only that client can sign/) };
      for (const step of ["brief", "readback"] as const) {
        expect(await signOrder(named, ID, step, "Confirmed"))
          .toMatchObject(no);
      }
      expect(await ownerOrder(named, ID)).toMatchObject(no);
      expect(await ownerOrders(named)).toEqual({ ok: true, value: [] });
      expect(JSON.parse(text()).signed).not.toContain("client-brief");
      fs.writeFileSync(file(), before);
    });
  it("a client signs by their seat's client id, another's member never",
    async () => {
      const other = madeBrief(REPO, "so-theirs-", false);
      process.env["MF_JOBS_ROOT"] = other.root;
      const seatOf = (client: string) => ({ session: "s", client,
        reader: "client" as const, signer: { userId: "u", name: "Noor",
          role: "owner" } }) as never;
      expect(await signOrder(seatOf("other-co"), ID, "brief", "Confirmed"))
        .toMatchObject({ ok: false, code: "not-found" });
      expect(await signOrder(seatOf(ID), ID, "brief", "Confirmed"))
        .toEqual({ ok: true, value: true });
      process.env["MF_JOBS_ROOT"] = root;
    });
  it("the word signs the brief, logs it, and the door opens", async () => {
    const door = await import(/* @vite-ignore */ pathToFileURL(path.join(
      REPO, "tools/lib/model-door.mjs")).href);
    expect(() => door.briefOf(ID, root, REPO)).toThrow(/not signed/);
    expect(await signOrder(owner, ID, "brief", "Confirmed"))
      .toEqual({ ok: true, value: true });
    const log = fs.readFileSync(path.join(root, ID, "order.json.store",
      "store", `${ID}.jsonl`), "utf8");
    expect(log).toMatch(/approved client-brief/);
    const b = door.briefOf(ID, root, REPO);
    expect(b.version).toBe(1);
    const v = await ownerOrder(owner, ID);
    expect(v.ok && v.value.next).toBe("readback-pending");
  });
});
