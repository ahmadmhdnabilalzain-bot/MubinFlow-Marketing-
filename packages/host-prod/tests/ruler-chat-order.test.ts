// T8 of the talk review (LEDGER 5dp): the ruler reads the same chat on
// both roads. The host writes every chat of the client on the order
// file before a tools step, and the tools road's ruler reads it there.
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { marketingChatted } from "@payroll/marketing/marketing";
import {
  casedSeat, rulingCase,
} from "../../../tools/lib/ruling-case.mjs";
import { withOrderFile } from "../../../tools/lib/sector-bar-door.mjs";
import type { ProdHost } from "../src/build";
import { orderProfile } from "../src/client-profile";
import { websiteOrders, type OrderDeps } from "../src/runner-orders";
import { freshDb, host as kitHost } from "./kit";

const turn = (from: string, text: string, day: number) =>
  ({ from, text, at: `2026-12-${day}T10:00:00.000Z` });
const CHATS: Record<string, object[]> = {
  "intake-chat": [{ client: "c1", service: "website", floor: {}, turns: [
    turn("agent", "shall the header stay dark green?", 20),
    turn("client", "no, make the header white", 21)] }],
  "adjust-chat": [{ client: "c1", turns: [
    turn("agent", "and the buttons?", 22),
    turn("client", "yes", 23)] }],
  "scene-chat": [{ client: "other", turns: [
    turn("client", "not theirs", 24)] }],
};

const host = (chats = CHATS, rows?: object[], read = false) => ({
  time: { iso: () => "2026-12-25T10:00:00.000Z" },
  db: { query: async () => { throw new Error("the wrong store"); } },
  ports: { store: {
    get: async () => ({ ok: false, code: "not-found" }),
    create: async (_c: string, _k: string, row: object) => {
      rows!.push(row);
      return { ok: true };
    },
    list: async (_c: string, kind: string) =>
      // `rows` given: the store's chats cannot be read
      rows && !read && kind.endsWith("-chat") ? { ok: false, message: "down" }
        : { ok: true,
          records: (chats[kind] ?? []).map((record) => ({ record })) },
  } },
}) as unknown as ProdHost;

const PROFILE = (root: string) =>
  ({ MARKETING_SERVICE_FOLDER: path.join(root, "profile") });

/** As the app lays an order out: its file in the client's folder of
 * orders, its job's folder elsewhere and with no order.json. */
function laid(order: object = { jobNumber: "C-0001-J001" }) {
  const root = fs.mkdtempSync(path.join(tmpdir(), "ruler-order-"));
  const file = path.join(root, "orders", "c1", "order.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(order));
  fs.mkdirSync(path.join(root, "clients", "C-0001", "jobs", "J001-site"),
    { recursive: true });
  const at = { job: "C-0001-J001", root };
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  const ruled = () => withOrderFile(file, () => rulingCase(at)) as string;
  return { root, file, read, ruled };
}
const gone = (root: string) =>
  fs.rmSync(root, { recursive: true, force: true });

it("hands the tools ruler every chat, in order, with who said it",
  async () => {
    const o = laid();
    const h = host();
    await orderProfile(h, "c1", o.file, PROFILE(o.root));
    const same = await marketingChatted(h.ports.store, "c1");
    expect(same).toEqual([
      "Agency: shall the header stay dark green?",
      "Client: no, make the header white",
      "Agency: and the buttons?",
      "Client: yes"]);
    expect(o.ruled()).toContain(same.join("\n"));
    expect(o.read().fromApp).toBe(true);
    gone(o.root);
  });

it("writes the chat afresh, so a later message is in it", async () => {
  const o = laid();
  const chats = structuredClone(CHATS);
  const h = host(chats);
  await orderProfile(h, "c1", o.file, PROFILE(o.root));
  (chats["adjust-chat"]![0] as { turns: object[] }).turns.push(
    turn("client", "and a gold footer", 24));
  await orderProfile(h, "c1", o.file, PROFILE(o.root));
  expect(o.ruled()).toContain("Client: and a gold footer");
  gone(o.root);
});

it("stops, with a team row, where the chat cannot be read", async () => {
  const o = laid({ jobNumber: "C-0001-J001", orderId: "o1",
    chatSaid: ["Client: an old line"] });
  const rows: { subject: string; order?: string }[] = [];
  const h = host({}, rows);
  await expect(orderProfile(h, "c1", o.file, PROFILE(o.root)))
    .rejects.toThrow(/the client's words/);
  expect(rows.map((r) => [r.subject, r.order]))
    .toEqual([["order-chat o1", "o1"]]);
  // no older chat stands in: nothing is ruled until it is written
  expect(o.read().chatSaid).toBeUndefined();
  expect(o.ruled).toThrow(/chat is not written/);
  gone(o.root);
});

it("writes the chat again right before each ruling of a step", async () => {
  const o = laid();
  const chats = structuredClone(CHATS);
  const real = await kitHost(await freshDb());
  const h = { ...host(chats), db: real.db } as unknown as ProdHost;
  const seen: string[] = [];
  const seat = casedSeat({ ask: async (q: string) => { seen.push(q); } },
    { job: "C-0001-J001", root: o.root });
  // two rounds of one talk, the client writing between them
  const release = async () => {
    await seat.ask("round one");
    (chats["adjust-chat"]![0] as { turns: object[] }).turns.push(
      turn("client", "and a gold footer", 24));
    await seat.ask("round two");
  };
  const d = { files: () => ({ "C-0001-J001": o.file }), tools: {
    jobNumberOf: () => "C-0001-J001", picks: () => ({}),
    port: () => ({ release: () => withOrderFile(o.file, release) }),
  } } as unknown as OrderDeps;
  await websiteOrders(h, d).release!("c1", "C-0001-J001",
    { matter: "m", words: "go", by: "team" });
  expect(seen[0]).toContain("Client: no, make the header white");
  expect(seen[0]).not.toContain("gold footer");
  expect(seen[1]).toContain("Client: and a gold footer");
  await real.close();
  gone(o.root);
});

it("says an empty chat of a paid order, and stops", async () => {
  const o = laid({ jobNumber: "C-0001-J001", orderId: "o1" });
  const rows: { subject: string; figures?: string }[] = [];
  const h = host({}, rows, true);
  await expect(orderProfile(h, "c1", o.file, PROFILE(o.root)))
    .rejects.toThrow(/no chat of the client/);
  expect(rows.map((r) => r.subject)).toEqual(["order-chat o1"]);
  expect(o.ruled).toThrow(/chat is not written/);
  gone(o.root);
});
