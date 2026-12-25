// LEDGER 4rm, 4rd: a support entry is filed once, routed to the senior
// agent for its matter, and acknowledged in the outbox; no person.
import { tryCounter } from "./try-counter-kit";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_SUPPORT_TOPICS } from "@payroll/contract";
import {
  MARKETING_SUPPORT_ROUTES, marketingFileSupport, marketingFolderChannel,
  marketingMemoryChannel, marketingMemoryStore, marketingSendQueued,
} from "../../src/marketing";

const org = JSON.parse(readFileSync(path.resolve(import.meta.dirname,
  "../../../../org/org.json"), "utf8")) as { agents: { id: string }[] };
const ids = new Set(org.agents.map((a) => a.id));
const chart = JSON.parse(readFileSync(path.resolve(import.meta.dirname,
  "../../../../org/approvals.json"), "utf8")) as {
  matters: Record<string, { seat: string }>;
  escalation: Record<string, string | null> };
const env = () => ({ limit: tryCounter(), store: marketingMemoryStore(),
  fallbackClient:
  "operator-own", now: () => "2026-12-20T09:00:00.000Z" });
const base = { visitor: "v-1", email: "noor@example.com",
  message: "My invoice is wrong",
  lang: "en" as const };

describe("support routing", () => {
  it.each(MARKETING_SUPPORT_TOPICS)("%s goes to a seat on the chart",
    (t) => {
      const r = MARKETING_SUPPORT_ROUTES[t];
      expect(ids.has(r.seat)).toBe(true);
      expect(chart.matters[r.matter]?.seat).toBe(r.seat);
      expect(r.escalatesTo).toBe(chart.escalation[r.seat]);
    });
  it("never routes to the owner or waits on a person", () => {
    for (const r of Object.values(MARKETING_SUPPORT_ROUTES)) {
      expect(r.seat).not.toMatch(/owner|operator$|human/);
    }
  });
});

describe("filing an entry", () => {
  it("files a signed-in entry under the client, with its seat", async () => {
    const e = env();
    const r = await marketingFileSupport(e, { ...base, client: "rimal-cafe",
      topic: "payment", order: "ord-1" });
    expect(r.ok && r.entry).toMatchObject({ client: "rimal-cafe",
      signedIn: true, seat: "managing-director", escalatesTo: null,
      forward: "no-address", state: "open",
      order: "ord-1" });
    const l = await e.store.list("rimal-cafe", "support-entry");
    expect(l.ok && l.records.length).toBe(1);
  });
  it("files a visitor's entry under the fallback client", async () => {
    const e = env();
    const r = await marketingFileSupport(e, { ...base, client: null,
      topic: "complaint" });
    expect(r.ok && r.entry).toMatchObject({ client: "operator-own",
      signedIn: false, seat: "account-manager" });
  });
  it("numbers entries one after another and queues an acknowledgement",
    async () => {
      const e = env();
      const a = await marketingFileSupport(e, { ...base, client: null,
        topic: "other" });
      const b = await marketingFileSupport(e, { ...base, client: null,
        topic: "account" });
      expect([a.ok && a.entry.id, b.ok && b.entry.id]).toEqual(
        ["sp-operator-own-0001", "sp-operator-own-0002"]);
      const m = await e.store.list("operator-own", "client-message");
      expect(m.ok && m.records.map((x) => x.record.state))
        .toEqual(["queued", "queued"]);
    });
  it("keeps a message with line breaks in one line", async () => {
    const e = env();
    const r = await marketingFileSupport(e, { ...base, client: null,
      topic: "other", message: "Line one\n\nLine   two" });
    expect(r.ok && r.entry.message).toBe("Line one Line two");
  });
  it("queues a copy for the management address, from config only",
    async () => {
      const e = { ...env(), forwardTo: "forward@placeholder.example" };
      const r = await marketingFileSupport(e, { ...base, client: null,
        topic: "payment" });
      expect(r.ok && r.entry.forward).toBe("queued");
      const m = await e.store.list("operator-own", "client-message");
      const f = m.ok ? m.records.map((x) => x.record)
        .find((x) => x.reason === "support-forward") : undefined;
      expect(f).toMatchObject({ to: "forward@placeholder.example",
        state: "queued", direction: "out" });
      expect(f?.text.en).toContain("My invoice is wrong");
    });
  it("forwards a long message whole", async () => {
    const e = { ...env(), forwardTo: "forward@placeholder.example" };
    const long = "The invoice is wrong. ".repeat(4_200).trim();
    const r = await marketingFileSupport(e, { ...base, client: null,
      topic: "payment", message: long });
    expect(r.ok && r.entry.message).toBe(long);
    const m = await e.store.list("operator-own", "client-message");
    const f = m.ok ? m.records.map((x) => x.record)
      .find((x) => x.reason === "support-forward") : undefined;
    expect(f?.text.en).toContain(long);
  });
  it("sends a message at the guard as two mails, nothing lost", async () => {
    const e = { ...env(), forwardTo: "forward@placeholder.example" };
    const long = "x".repeat(100_000);
    await marketingFileSupport(e, { ...base, client: null,
      topic: "payment", message: long });
    const m = await e.store.list("operator-own", "client-message");
    const all = m.ok ? m.records.map((x) => x.record)
      .filter((x) => x.reason === "support-forward") : [];
    expect(all.map((x) => x.id).sort()).toHaveLength(2);
    expect(all.flatMap((x) => x.text.en.match(/x{2,}/g) ?? []).join(""))
      .toBe(long);
  });
  it("with no address set, files the entry and marks no address",
    async () => {
      const e = env();
      const r = await marketingFileSupport(e, { ...base, client: null,
        topic: "other" });
      expect(r.ok && r.entry.forward).toBe("no-address");
      const m = await e.store.list("operator-own", "client-message");
      expect(m.ok && m.records.some((x) =>
        x.record.reason === "support-forward")).toBe(false);
    });
  it("refuses a bad address and an empty message", async () => {
    const e = env();
    const bad = await marketingFileSupport(e, { ...base, client: null,
      topic: "other", email: "nope" });
    const empty = await marketingFileSupport(e, { ...base, client: null,
      topic: "other", message: "  " });
    expect(bad.ok).toBe(false);
    expect(empty.ok).toBe(false);
  });
});

describe("the copies go to the address they name", () => {
  it("hands a forward to the owner's address, a reply to the sender, "
    + "and a note to the client", async () => {
    const e = { ...env(), forwardTo: "forward@placeholder.example" };
    await e.store.create("operator-own", "client-number", { client:
      "operator-own", n: 1, owner: "operator-own", at: e.now() });
    await marketingFileSupport(e, { ...base, client: null,
      topic: "other" });
    await e.store.create("operator-own", "client-message", { id: "note-1",
      client: "operator-own", direction: "out", state: "queued",
      reason: "reminder", text: { en: "Hello", ar: "مرحبا" },
      at: e.now() });
    const ch = marketingMemoryChannel();
    const r = await marketingSendQueued({ store: e.store, now: e.now },
      "operator-own", ch, async () => "operator@placeholder.example");
    expect(r.ok && r.sent).toHaveLength(3);
    const to = (id: string) => ch.sent.find((m) => m.id.includes(id))?.to;
    expect(to("fwd-")).toBe("forward@placeholder.example");
    expect(to("msg-sp-")).toBe("noor@example.com");
    expect(to("note-1")).toBe("operator@placeholder.example");
    expect(ch.sent.find((m) => m.id.startsWith("fwd-"))?.subject)
      .toBe("A support entry");
  });
  it("sends nothing twice, and writes a dry run to a folder", async () => {
    const e = { ...env(), forwardTo: "forward@placeholder.example" };
    await marketingFileSupport(e, { ...base, client: null, topic: "other" });
    const dir = mkdtempSync(path.join(tmpdir(), "support-mail-"));
    const ch = marketingFolderChannel(dir);
    const send = () => marketingSendQueued({ store: e.store, now: e.now },
      "operator-own", ch, async () => null);
    const a = await send();
    const b = await send();
    expect(a.ok && a.sent).toHaveLength(2);
    expect(b.ok && b.sent).toHaveLength(0);
    const text = readdirSync(dir).map((f) =>
      readFileSync(path.join(dir, f), "utf8")).join("\n");
    expect(text).toContain("To: forward@placeholder.example");
    expect(text).toContain("To: noor@example.com");
  });
});
