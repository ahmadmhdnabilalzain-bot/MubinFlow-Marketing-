// What an opened website order keeps of its signed records (LEDGER 4yg):
// the signed intake beside the order file (not in a temporary folder)
// and the client's confirmed brief on its records, so the concept sheet
// is built from them.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import {
  briefOnOrder, keepSignedIntake, namesOnOrder,
} from "../src/order-inputs";
// @ts-expect-error plain module of the flow's tools
import { slotTable } from "../../../tools/lib/concept-slots.mjs";
import { intakeOf } from "../../../tools/lib/order-context.mjs";
import { CLIENT, freshDb, host } from "./kit";

const JOB = "C-0001-J001";
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const order = (more: object = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oi-"));
  const file = path.join(dir, "order.json");
  fs.writeFileSync(
    file,
    JSON.stringify({
      client: CLIENT,
      records: [],
      signed: ["client-brief"],
      ...more,
    }),
  );
  return { dir, file };
};

/** A host holding the job the brief names. */
async function held() {
  const h = await host(await freshDb());
  const at = h.time.iso();
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0001", strict: false, createdAt: at });
  await h.ports.store.create(CLIENT, "job", { client: CLIENT, number: JOB,
    n: 1, kind: "website", title: "Website", revisionRounds: 2,
    openedBy: { kind: "client", id: "noor" }, openedAt: at });
  return h;
}

/** The fixture's body with two products in stock. */
const withStock = (body: unknown) => {
  const b = structuredClone(body) as { offerAndSalesProcess: object };
  Object.assign(b.offerAndSalesProcess, { heroStock: ["Acme - Dental",
    "Acme - Optics"].map((product) => ({ product, inStock: true,
      source: "made-up", date: "2026-12-20" })) });
  return b;
};

async function brief(h: Awaited<ReturnType<typeof host>>, approved = true) {
  const f = loadFixture("client-brief");
  const { release: _r, clientApproval: _a, ...base } = f["envelope"] as {
    release?: unknown; clientApproval?: unknown };
  const proof = {
    clientApproval: {
      name: "Noor",
      role: "client-owner",
      date: "2026-12-20",
      proof: "chat",
    },
  };
  const made = await h.ports.store.create(CLIENT, "document", {
    client: CLIENT,
    jobNumber: JOB,
    envelope: {
      ...base,
      client: CLIENT,
      version: 1,
      status: "signed-off",
      signOff: { by: "account-manager", date: "2026-12-20" },
      ...(approved ? proof : {}),
    },
    body: withStock(f["body"]),
  } as never);
  if (!made.ok) throw new Error(made.message);
}

describe("an opened order keeps its signed records", () => {
  it("keeps the signed intake beside the order, readable later", () => {
    const { dir } = order();
    const at = keepSignedIntake(
      dir,
      new TextEncoder().encode(
        JSON.stringify({ brief: { Business: "A bakery." } }),
      ),
    );
    expect(path.dirname(at)).toBe(dir);
    expect(intakeOf({ intake: { file: at } })).toMatchObject({
      brief: { Business: "A bakery." },
    });
  });

  it("puts the confirmed brief on the order's records once", async () => {
    const h = await held();
    await brief(h);
    const { file } = order();
    await briefOnOrder(h, CLIENT, JOB, file);
    await briefOnOrder(h, CLIENT, JOB, file);
    const on = read(file);
    expect(on.records.map((r: { artifact: string }) => r.artifact)).toEqual([
      "client-brief",
    ]);
    // the buttons come from the signed intake's answer, as for any order
    const said = { floor: { action: { value: "Book a visit" } } };
    const answered = keepSignedIntake(path.dirname(file),
      new TextEncoder().encode(JSON.stringify(said)));
    const table = slotTable({ ...on, intake: { file: answered } });
    expect(table.products.length).toBeGreaterThan(1);
    expect(table.actions).toEqual({ primary: "Book a visit" });
  });

  it("leaves a brief the client has not approved off", async () => {
    const h = await held();
    await brief(h, false);
    const { file } = order();
    await briefOnOrder(h, CLIENT, JOB, file);
    expect(read(file).records).toEqual([]);
  });

  it("names the order as the client wrote their business", async () => {
    const h = await held();
    await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
      business: "Demo Software", email: "noor@demo-software.example",
      mobile: "+971500000001", createdAt: h.time.iso() } as never);
    const { file } = order();
    await namesOnOrder(h, CLIENT, file);
    expect(read(file).names).toEqual({ en: "Demo Software",
      ar: "Demo Software" });
  });
});
