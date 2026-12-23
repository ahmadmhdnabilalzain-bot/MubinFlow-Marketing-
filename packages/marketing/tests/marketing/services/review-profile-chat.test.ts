// The chat and the client's one profile (LEDGER 4zq): a page they give
// the address of is handed on to be read, and a document they removed
// is not told to the agent again.
import {
  marketingDossierDocument, marketingEmptyDossier,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingAddressesIn, marketingIntakeChat, marketingProfileKeep,
  marketingProfileRemember, marketingWithoutRemoved,
} from "../../../src/marketing";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const AT = "2026-12-22T10:00:00.000Z";

describe("addresses a client writes", () => {
  it("are found once each, never an e-mail's", () => {
    expect(marketingAddressesIn("See www.demo.ae, and "
      + "https://demo.ae/menu. Write to hello@demo.ae."))
      .toEqual(["https://www.demo.ae", "https://demo.ae/menu"]);
  });

  it("are handed to the profile from the chat", async () => {
    const r = await t9Rig();
    const s = scriptedWith(true, () => ({ say: "Hi" }),
      () => ({ say: "Thank you" }));
    const read: string[] = [];
    const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
      reviewer: verdicts(YES).reviewer, profile: {
        read: async () => marketingEmptyDossier(CLIENT),
        keep: async () => {},
        link: async (_c, l) => { read.push(l.url); } } });
    await chat.start({ client: CLIENT, order: "o-1",
      service: "organic-social" });
    await chat.reply(`${CLIENT}/organic-social`,
      "Our menu: demo-bakery.example.ae/menu");
    expect(read).toEqual(["https://demo-bakery.example.ae/menu"]);
  });
});

describe("a document the client removed", () => {
  it("is not summed up to the agent again", async () => {
    const d = marketingDossierDocument(marketingEmptyDossier(CLIENT), {
      id: "doc-1", name: "menu.pdf", kind: "file", ref: "f-1",
      sha256: "0".repeat(64), at: AT, order: "o-1", service: "website",
      removedAt: AT });
    const st = { client: CLIENT, uploads: [{ ref: "f-1", name: "menu.pdf",
      read: true, summary: "Trays for ten" }] };
    const port = { read: async () => d, keep: async () => {} };
    const got = await marketingWithoutRemoved(port, st as never);
    expect(got.uploads[0]!.summary).not.toContain("Trays");
  });
});

describe("what the agent reads out of a file", () => {
  it("is not filed as the client's own words", async () => {
    const kept: string[] = [];
    const port = { read: async () => marketingEmptyDossier(CLIENT),
      keep: async (_c: string, f: { say: string }[]) => {
        kept.push(...f.map((x) => x.say));
      } };
    const st = { client: CLIENT, service: "website", turns: [
      { from: "client", text: "Here is our sheet. We sell lockers.", at: AT },
      { from: "client", text: "[the client uploaded a.txt: a long note",
        at: AT },
      { from: "client", text: "installed in one morning with one socket]",
        at: AT },
    ], uploads: [{ ref: "f-1", name: "a.txt", read: true }], floor: {
      offer: { value: "Lockers installed in one morning with one socket" },
      buyer: { value: "We sell lockers" } } };
    await marketingProfileKeep(port, st as never);
    expect(kept).toEqual(["We sell lockers"]);
  });
});

describe("what they say that no question asks", () => {
  it("is kept, as far as they typed it", async () => {
    const kept: string[] = [];
    const port = { read: async () => marketingEmptyDossier(CLIENT),
      keep: async (_c: string, f: { say: string }[]) => {
        kept.push(...f.map((x) => x.say));
      } };
    const st = { client: CLIENT, service: "organic-social", turns: [
      { from: "client", text: "We never deliver on Fridays.", at: AT }] };
    await marketingProfileRemember(port, st as never, [
      "Never deliver on Fridays.", "Installation takes one morning."]);
    expect(kept).toEqual(["Never deliver on Fridays."]);
  });
});
