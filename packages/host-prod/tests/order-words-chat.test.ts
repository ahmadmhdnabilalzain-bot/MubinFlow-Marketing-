// A chat's talk is ruled on with the words of that chat's own order and no
// other (LEDGER 5dp), and no chat talk rules with no order in hand.
import { describe, expect, it } from "vitest";
import { inChat } from "../src/order-words";
import {
  chatFirst, ruledTask,
} from "../../../tools/lib/ruling-case.mjs";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";

const said = (text: string) => [{ from: "client", text,
  at: "2026-12-07T00:00:00Z" }];
const RECORDS: Record<string, object[]> = {
  "intake-chat": [
    { client: "c1", order: "o-logo", service: "logo-identity",
      turns: said("LOGO WORD"), floor: {} },
    { client: "c1", order: "o-web", service: "website",
      turns: said("WEBSITE WORD"), floor: {} }],
};
const h = { time: { iso: () => "2026-12-31T00:00:00Z" }, ports: { store: {
  get: async () => ({ ok: false, code: "not-found", message: "none" }),
  list: async (_c: string, kind: string,
    keep?: (r: never) => boolean) => ({ ok: true,
    records: (RECORDS[kind] ?? []).filter((r) => !keep || keep(r as never))
      .map((record) => ({ record })) }) } } } as never;

const ruled = () => asRuling(() => chatFirst(async () => ruledTask("q")));

describe("a ruling inside a chat's talk", () => {
  it("shows the chat's own order, by its service", async () => {
    const logo = await inChat(h, "c1",
      { job: "INT-intake-c1", service: "logo-identity" }, ruled);
    expect(logo).toContain("LOGO WORD");
    expect(logo).not.toContain("WEBSITE WORD");
  });
  it("takes a job's order as it is", async () => {
    const web = await inChat(h, "c1", { job: "o-web" }, ruled);
    expect(web).toContain("WEBSITE WORD");
    expect(web).not.toContain("LOGO WORD");
  });
  it("stops where the chat names no one order", async () => {
    await expect(inChat(h, "c1", { job: "INT-intake-c1" }, ruled))
      .rejects.toThrow(/no one order/);
  });
  it("has no way past for a chat talk with no order in hand", async () => {
    await expect(asRuling(async () => ruledTask("q",
      { job: "INT-intake-c1", step: "chat-talk" })))
      .rejects.toThrow(/no order in hand/);
  });
});
