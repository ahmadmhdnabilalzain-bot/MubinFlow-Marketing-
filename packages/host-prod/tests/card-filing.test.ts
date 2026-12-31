// The card path's records reach the client's store once each, with the
// pictures in the client's file store (LEDGER 4yg, 4yh, 4lc).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TEAM_MATTERS } from "@payroll/marketing-worker-service";
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import { fileCardDocs } from "../src/card-filing";
import { pgRecords } from "../src/kv";
import { fileCited } from
  "../../marketing/tests/marketing/services/inputs-kit";
import { fileYes, KIT_ORDER, sayYes } from
  "../../marketing/tests/marketing/services/yes-kit";
import { CLIENT, freshDb, host } from "./kit";

const fixture = (n: string) => JSON.parse(fs.readFileSync(new URL(
  `../../contract/tests/fixtures/marketing/${n}.json`, import.meta.url),
  "utf8")).body as Record<string, unknown>;

function orderDir(signed: string[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cf-"));
  fs.writeFileSync(path.join(dir, "order.json"),
    JSON.stringify({ signed }));
  const docs = path.join(dir, "docs");
  for (const id of ["card-p-1", "card-s-1"]) {
    fs.mkdirSync(path.join(docs, "card-preview", id), { recursive: true });
    fs.writeFileSync(path.join(docs, "card-preview", id, "preview.png"),
      Buffer.from([0x89, 1, 2]));
  }
  for (const n of ["concept-cards", "card-preview"]) {
    fs.writeFileSync(path.join(docs, `${n}.json`),
      JSON.stringify(fixture(n)));
  }
  return path.join(dir, "order.json");
}

async function held() {
  const h = await host(await freshDb());
  const at = h.time.iso();
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0001", strict: false, createdAt: at });
  await h.ports.store.create(CLIENT, "job", { client: CLIENT,
    number: "C-0001-J001", n: 1, kind: "website", title: "Website",
    order: KIT_ORDER, revisionRounds: 2,
    openedBy: { kind: "client", id: "noor" },
    openedAt: at });
  // a paid order holds its signed brief before any card is made (4re)
  await fileCited(h.ports.store, CLIENT, { jobNumber: "C-0001-J001",
    envelope: { builtFrom: [{ artifact: "client-brief", version: 1 }] } });
  await fileYes(h.ports.store, CLIENT);
  await sayYes(h.ports.store, CLIENT, KIT_ORDER, 1);
  return h;
}

const documents = async (h: Awaited<ReturnType<typeof host>>) => {
  const l = await h.ports.store.list(CLIENT, "document");
  return l.ok ? l.records.map((r) => r.record)
    .filter((d) => d.envelope.artifact !== "client-brief") : [];
};

describe("card records in the store", () => {
  it("files nothing for a step the order has not finished", async () => {
    const h = await held();
    await fileCardDocs(h, CLIENT, "C-0001-J001", orderDir(["client-brief"]));
    expect(await documents(h)).toHaveLength(0);
  });

  it("files each once, with a readable picture", async () => {
    const h = await held();
    const file = orderDir(["concept-cards", "card-preview"]);
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    const docs = await documents(h);
    expect(docs.map((d) => d.envelope.artifact).sort())
      .toEqual(["card-preview", "concept-cards"]);
    const pics = docs.find((d) => d.envelope.artifact === "card-preview")!;
    const image = (pics.body["cards"] as { image: string }[])[0]!.image;
    const read = await h.ports.files.read(CLIENT, image);
    expect(read.ok && read.bytes[0]).toBe(0x89);
  });

  // the order folder's copy holds the writers' talks; the client's
  // document has no place for them (the step's record keeps them)
  it("files the card set though its folder copy holds talks", async () => {
    const h = await held();
    const file = orderDir(["concept-cards"]);
    const set = path.join(path.dirname(file), "docs", "concept-cards.json");
    fs.writeFileSync(set, JSON.stringify({ ...fixture("concept-cards"),
      talks: [] }));
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    const [doc] = await documents(h);
    expect(doc?.envelope.artifact).toBe("concept-cards");
    expect(doc?.body).not.toHaveProperty("talks");
  });

  it("holds the card set while a talk about it is open", async () => {
    const h = await held();
    const file = orderDir(["concept-cards"]);
    const set = path.join(path.dirname(file), "docs", "concept-cards.json");
    fs.writeFileSync(set, JSON.stringify({ ...fixture("concept-cards"),
      talks: [{ id: "card/1", state: "answered", asker: "account-manager",
        to: "creative-director" }] }));
    await expect(fileCardDocs(h, CLIENT, "C-0001-J001", file))
      .rejects.toThrow(/concept-cards.*card\/1.*not confirmed/);
    expect(await documents(h)).toHaveLength(0);
  });

  it("stays open until the client's pick closes each", async () => {
    const h = await held();
    const file = orderDir(["concept-cards", "card-preview"]);
    const state = async () => (await documents(h)).map((d) =>
      `${d.envelope.artifact} ${d.envelope.status} ${d.envelope.signOff?.by
        ?? d.envelope.clientApproval?.name ?? "-"}`).sort();
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    expect(await state()).toEqual(["card-preview in-review -",
      "concept-cards in-review -"]);
    fs.writeFileSync(file, JSON.stringify({ job: "client",
      signed: ["concept-cards", "card-preview"], ownerPick: {
        card: "card-s-1", by: "Noor", words: "this one",
        at: "2026-12-21T20:45:25.032Z" } }));
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    expect(await state()).toEqual(["card-preview signed-off Noor",
      "concept-cards signed-off Noor"]);
    expect((await documents(h))[0]!.envelope.clientApproval!.proof)
      .toMatch(/^picked card-s-1 at .*"this one"$/);
  });

  it("says which field of a record the store refuses", async () => {
    const h = await held();
    const file = orderDir(["concept-cards"]);
    const doc = path.join(path.dirname(file), "docs", "concept-cards.json");
    fs.writeFileSync(doc, JSON.stringify({ ...JSON.parse(fs.readFileSync(
      doc, "utf8")), stray: 1 }));
    await expect(fileCardDocs(h, CLIENT, "C-0001-J001", file))
      .rejects.toThrow(/stray/);
    await expect(fileCardDocs(h, CLIENT, "C-0001-J001", file))
      .rejects.toThrow(/stray/);
    const rows = await pgRecords(h.db, h.time.iso)
      .list<{ kind: string; status: string; reasons: string[] }>(
        TEAM_MATTERS);
    expect(rows.map((r) => [r.value.kind, r.value.status]))
      .toEqual([["card-record-refused", "open"]]);
    expect(rows[0]!.value.reasons[0]).toMatch(/stray/);
  });

  it("cites the version of the record it read", async () => {
    const h = await held();
    const file = orderDir(["concept-cards"]);
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    const [cards] = await documents(h);
    const env = { store: h.ports.store, now: h.time.iso } as never;
    const saved = await marketingSaveVersion(env,
      { kind: "agent", id: "creative-director" },
      { ...cards!, envelope: { ...cards!.envelope, version: 2 } });
    expect(saved.ok).toBe(true);
    fs.writeFileSync(file,
      JSON.stringify({ signed: ["concept-cards", "card-preview"] }));
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    const preview = (await documents(h))
      .find((d) => d.envelope.artifact === "card-preview")!;
    expect(preview.envelope.builtFrom)
      .toEqual([{ artifact: "concept-cards", version: 2 }]);
  });

  it("takes the plan call the real writers' records carry", async () => {
    const h = await held();
    const file = orderDir(["concept-cards"]);
    const doc = path.join(path.dirname(file), "docs", "concept-cards.json");
    const body = JSON.parse(fs.readFileSync(doc, "utf8"));
    body.kept[0].planCallId = "3f1c2a9e-1111-4222-8333-944445555666";
    fs.writeFileSync(doc, JSON.stringify(body));
    await fileCardDocs(h, CLIENT, "C-0001-J001", file);
    expect(await documents(h)).toHaveLength(1);
  });
});
