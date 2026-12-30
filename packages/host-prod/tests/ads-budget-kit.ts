// A paid ads order on the real host: the real chat takes the client's
// yes, the real form store keeps the form and the real payment call-back
// marks it paid. Only the chat's agent and reviewer are stood in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { marketingChatKey } from "@payroll/contract";
import { expect } from "vitest";
import { marketingIntakeChat, MARKETING_NO_LIST_SHOWN }
  from "@payroll/marketing/marketing";
import {
  allOf, scripted, STORY, yesReviewer,
} from "../../marketing/tests/marketing/services/intake-chat-kit";
import { adsDoorsOf, adsOrderPort } from "../src/ads-doors";
import { adsFormStore } from "../src/ads-form";
import { chatFormsPort } from "../src/chat-forms";
import { pgRecords } from "../src/kv";
import { wiringOf } from "../src/runner-wiring";
import { writeSocialForm } from "../src/social-form";
import { CLIENT, host } from "./kit";
import { world } from "./order-world";

const prices = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-")),
  "prices.json");
fs.writeFileSync(prices, JSON.stringify({ "organic-social-1": "5000.00",
  "paid-social": "1500.00" }));
process.env["MARKETING_PRICES_FILE"] = prices;

export const formOf = (monthlyAdBudgetAed: number) => ({
  platforms: [{ platform: "x", adAccount: null }],
  accounts: { "x-payment": "yes" }, goal: "followers",
  emirates: ["dubai"], languages: ["english"], monthlyAdBudgetAed,
  tier: "start" });

type H = Awaited<ReturnType<typeof host>>;

/** The chat up to the client's yes; `orderForm` as the agent hands it,
 * absent when the form is already on file. */
export async function chatYes(h: H, order: string,
  orderForm?: Record<string, unknown>) {
  const agent = scripted(() => ({ say: "What does your business do?" }),
    () => ({ say: "We deliver: one paid campaign. "
    + "Shall I send?", floor: allOf("paid-social", [
    { field: "contact", value: "Mariam, 0501234567" },
    { field: "language", value: "English" }]),
  brief: [{ heading: "The business", text: "A home bakery in Dubai." }],
  deliverables: ["one paid campaign"],
  assets: { copy: false, photos: false, logo: false },
  ...(orderForm ? { orderForm } : {}), ready: true })).agent;
  const chat = marketingIntakeChat({ ports: h.ports, agent,
    reviewer: yesReviewer, forms: chatFormsPort(h) });
  const ref = `${CLIENT}/paid-social`;
  const open = await chat.start({ client: CLIENT, order,
    service: "paid-social" });
  expect(open.ok ? "" : open.message).toBe("");
  const said = await chat.reply(ref, STORY);
  expect(said.ok ? said.state.notice ?? "" : said.message).toBe("");
  const yes = await chat.confirm(ref, "yes", false, MARKETING_NO_LIST_SHOWN);
  expect(yes.ok ? "" : yes.message).toBe("");
  return chat;
}

/** A confirmed chat of this order's own, in place of the list the world
 * stood in: the chat the client would say yes in again. */
export async function ownChat(h: H, order: string, aed: number) {
  const key = marketingChatKey(CLIENT, "paid-social");
  const had = await h.ports.store.get(CLIENT, "intake-chat", key);
  if (had.ok) {
    await h.ports.store.remove(CLIENT, "intake-chat", key, had.version);
  }
  return chatYes(h, order, formOf(aed));
}

export async function fileForm(h: H, order: string, aed: number) {
  const f = await adsFormStore(h.db, h.time.iso).save(CLIENT, order,
    formOf(aed));
  expect(f.ok ? "" : f.why).toBe("");
}

/** An order up to its payment call-back. `before` is what its own pages
 * and the chat do ahead of the payment. */
export async function order(service: string,
  before: (h: H, id: string) => Promise<unknown>) {
  const w = await world(service, async (_d, _t, h) => {
    // the till's own form check asks for a campaign writer
    await adsDoorsOf(h, { writers: { x: {} as never } });
    return wiringOf(h, {});
  }, {},
    async ({ h, s, order: id }) => {
      if (service === "paid-social") {
        return before(h, id);
      }
      await s.book.amend(CLIENT, id, () => ({ package: 1 }));
      return writeSocialForm(pgRecords(h.db, h.time.iso), CLIENT, id,
        { platforms: [{ platform: "instagram", handle: "demo.bakes" }],
          goal: "orders", package: 1 });
    });
  const pay = async () => {
    expect(await w.s.callback(w.ev.body, w.ev.signature))
      .toMatchObject({ ok: true });
    await w.round();
  };
  const config = (id = w.order) => adsOrderPort(w.h).config(CLIENT, id);
  const agreed = async (id = w.order) =>
    (await config(id)).form?.adBudget.monthlyAed;
  const onFile = async () => (await w.s.book.order(CLIENT, w.order))!;
  const budgets = async () => {
    const r = await w.h.ports.store.list(CLIENT, "period-budget");
    return r.ok ? r.records.map((x) => x.record.budgets) : [];
  };
  return { ...w, pay, config, agreed, onFile, budgets };
}
