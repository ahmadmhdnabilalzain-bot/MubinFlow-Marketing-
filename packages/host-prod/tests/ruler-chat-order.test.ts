// T8 of the talk review (LEDGER 5dp): the ruler reads the same chat on
// both roads. The host writes every chat of the client on the order
// file before a tools step, and the tools road's ruler reads it there.
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { marketingChatted } from "@payroll/marketing/marketing";
import { rulingCase } from "../../../tools/lib/ruling-case.mjs";
import type { ProdHost } from "../src/build";
import { orderProfile } from "../src/client-profile";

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

const host = () => ({ time: { iso: () => "2026-12-25T10:00:00.000Z" },
  db: { query: async () => { throw new Error("the wrong store"); } },
  ports: { store: { get: async () => ({ ok: false }),
    list: async (_c: string, kind: string) => ({ ok: true,
      records: (CHATS[kind] ?? []).map((record) => ({ record })) }) } },
}) as unknown as ProdHost;

it("hands the tools ruler every chat, in order, with who said it",
  async () => {
    const root = fs.mkdtempSync(path.join(tmpdir(), "ruler-order-"));
    const dir = path.join(root, "internal", "J1");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "order.json");
    fs.writeFileSync(file, JSON.stringify({ jobNumber: "J1" }));
    const h = host();
    await orderProfile(h, "c1", file,
      { MARKETING_SERVICE_FOLDER: path.join(root, "profile") });
    const same = await marketingChatted(h.ports.store, "c1");
    expect(same).toEqual([
      "Agency: shall the header stay dark green?",
      "Client: no, make the header white",
      "Agency: and the buttons?",
      "Client: yes"]);
    expect(rulingCase({ job: "J1", root })).toContain(same.join("\n"));
    fs.rmSync(root, { recursive: true, force: true });
  });
