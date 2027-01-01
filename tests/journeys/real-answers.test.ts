// The client's first chat for every service (LEDGER 5dq, 5dp): thin and
// put-off answers open no payment; real ones do. The chat, its gates,
// the store and the payment door are the real ones; only the agent's
// turns and the reviewer are stand-ins (4sm). With TASK3_OUT set the
// whole talk is written there.
import fs from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import {
  MARKETING_UNDERSTOOD, marketingFixture, marketingIntakeChat,
  MARKETING_NO_LIST_SHOWN, marketingBriefShown,
} from "../../packages/marketing/src/marketing";
import { profileRead } from
  "../../packages/marketing/tests/marketing/site-world";
import type { MarketingIntakeService } from "../../packages/contract/src";
import { chatFormsPort } from "../../packages/host-prod/src/chat-forms";
import { socialChatPort, socialFormRecords }
  from "../../packages/host-prod/src/social-form";
import { heldReviewer, holding, opening }
  from "../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";
import { handInAdFiles } from "./ad-files";
import { recordedPlatform } from "./ads-drive";
import { answersOf, turnsOf, walkBrief, yesStands }
  from "./signed-intake";
import { openAsApp, signUp, world } from "./world";

const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 1">'
  + '<rect width="4" height="1" fill="#C9A227"/></svg>';
const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;
const SITE = "flourandfig.ae";
const PAGE = "https://www.instagram.com/flourandfig.bakes/";
const out: string[] = [];
const log = (s: string) => {
  for (const line of s.split("\n")) {
    const wrapped = line.match(/.{1,76}(\s|$)|.{1,76}/g) ?? [""];
    out.push(wrapped.map((w) => w.trimEnd()).join("\n    "));
  }
};
afterAll(() => {
  const to = process.env["TASK3_OUT"];
  if (to) fs.writeFileSync(to, `${out.join("\n")}\n`);
});

/** Lines every list asks, each answered with no answer at all. */
const ROUNDS = [
  { words: "Honestly, no idea. fine. everyone",
    given: [["offer", "fine"], ["buyer", "everyone"],
      ["whyUs", "honestly, no idea"]] },
  { words: "yes. normal prices. سأرسله غدا",
    given: [["offer", "normal prices"], ["whyUs", "yes"],
      ["goal", "سأرسله غدا"], ["references", "yes"]] },
  { words: "بعدين. عادي. I will get back to you",
    given: [["offer", "بعدين"], ["buyer", "الكل"], ["whyUs", "عادي"],
      ["goal", "I will get back to you"], ["feel", "nice"]] },
];

const REAL: Record<string, string> = {
  offer: "Custom birthday cakes and dessert boxes, ordered online",
  buyer: "Families in Dubai ordering cakes for children's birthdays",
  whyUs: "We bake to order the same day and deliver it ourselves",
  goal: "40 cake orders a month by June",
};

/** Their pages as recorded: the one edge stood in for (4sm). */
const recorded = async (_c: string, o: { addresses: string[] }) => ({
  ok: true as const, reads: o.addresses.map((address) =>
    /flourandfig(\.ae|\.bakes)/.test(address) ? { address,
      read: { ...profileRead("https://instagram.com/x")!, address } }
      : { address, refused: "no answer" }) });

/** As the seat must: the logo line names the file they attached. */
const named = (t: { floor?: { field: string }[] }, i: unknown) => {
  const file = (i as { state: { uploads: { ref: string }[] } })
    .state.uploads.at(-1)?.ref;
  return t.floor && file ? { ...t, floor: t.floor.map((f) =>
    f.field === "logoFiles" ? { ...f, file } : f) } : t;
};

async function talk(service: MarketingIntakeService) {
  const w = await world({ freshSessions: true,
    ads: recordedPlatform().seams });
  const up = await signUp(w, service);
  if (!("order" in up) || !up.order) throw new Error("refused");
  const { client } = up;
  const order = up.order.id;
  await openAsApp(w, client);
  Object.assign(w.h.ports.site, { read: recorded });
  await w.h.ports.store.create(client, "content-choice",
    { ...marketingFixture("content-choice"), client } as never);
  if (service === "paid-social") await handInAdFiles(w, client, ["meta"]);
  const turns = turnsOf(service, SITE);
  const full = turns[2] as { floor: { field: string; value: string }[];
    brief: { heading: string; text: string }[] };
  full.floor = answersOf(service, SITE).map((f) =>
    f.field === "socialPages" ? { field: f.field, value: PAGE }
    : REAL[f.field] ? { field: f.field, value: REAL[f.field]! } : f);
  let round = -1;
  let understood = false;
  const agent = async (i: { notice?: string | undefined;
    state: { turns: { from: string }[] } }) => {
    if (i.notice) log(`  [the system to the agent] ${i.notice}`);
    if (round < 0) return turns[0]!;
    if (round === 0) return turns[1]!;
    const bad = ROUNDS[round - 1];
    if (bad) {
      return i.notice ? { say: "That does not tell me enough yet. What "
        + "exactly do you offer, and to whom?" }
        : { say: "Thank you.", floor: bad.given.map(([field, value]) =>
          ({ field: field!, value: value! })) };
    }
    understood ||= i.notice?.includes(MARKETING_UNDERSTOOD) === true;
    return { ...full, ...(understood ? { brief: [...full.brief,
      { heading: MARKETING_UNDERSTOOD, text: [SITE, PAGE].map((p) =>
        `${p}: a plain page on a phone and a computer, its age cannot `
        + "be told, custom cakes, food sector.").join("\n") }] } : {}) };
  };
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    agent: opening(holding(async (i) =>
      wholeTurn(named(await agent(i as never) as never, i) as never))),
    reviewer: heldReviewer,
    social: socialChatPort(socialFormRecords(w.h)!),
    forms: chatFormsPort(w.h) });
  const ref = service === "website" ? client : `${client}/${service}`;
  const pay = async (when: string) => {
    const r = await w.s.flow.pay(client, order,
      { success: "/ok", cancel: "/no" });
    log(`  [payment page, ${when}] ${r.ok ? "OPEN"
      : `shut: ${r.message.slice(0, 300)}`}`);
    return r.ok;
  };
  const say = async (words: string, logo = false) => {
    round += 1;
    log(`CLIENT: ${words}${logo ? " [attaches logo.svg]" : ""}`);
    const r = logo ? await chat.upload(ref, [{ name: "logo.svg",
      bytes: new TextEncoder().encode(LOGO) }], words)
      : await chat.reply(ref, words);
    log(r.ok ? `AGENT: ${r.value?.say ?? r.say}`
      : `  [not taken] ${r.message}`);
    return r;
  };
  log(`\n=== ${service} ===`);
  const st = await chat.start({ client, order, service });
  if (!st.ok) throw new Error(st.message);
  return { w, client, order, chat, ref, say, pay, full };
}

describe.each(SERVICES)("%s", (service) => {
  it("opens payment only after real answers", async () => {
    const t = await talk(service);
    await t.say("We bake cakes.");
    for (const r of ROUNDS) {
      await t.say(r.words);
      const held = await t.chat.state(t.ref);
      if (!held.ok) throw new Error(held.message);
      const floor = held.record.floor;
      for (const [field] of r.given) {
        expect(floor[field!]?.said, field).toBeUndefined();
      }
      log(`  [lines not closed] ${r.given.map(([f]) => f!)
        .filter((f) => !floor[f]?.said).join(", ")}`);
      expect(await t.pay("after that")).toBe(false);
    }
    const said = await t.say(`${t.full.floor.map((f) => f.value)
      .join(". ")}. Like @flourandfig.`, service !== "logo-identity");
    expect(said.ok).toBe(true);
    expect(await t.pay("before the yes")).toBe(false);
    const yes = await t.chat.approve(t.ref, MARKETING_NO_LIST_SHOWN);
    const why = yes.ok ? "" : `${yes.message} ${JSON.stringify(
      (await t.chat.state(t.ref) as { record?: { notice?: string } })
        .record?.notice)}`;
    expect(yes.ok, why).toBe(true);
    log("CLIENT: [pressed Approve]");
    const hand = await t.chat.handOver(t.ref);
    expect(hand.ok).toBe(true);
    const now = await t.chat.state(t.ref);
    const shown = now.ok ? JSON.stringify(marketingBriefShown(now.record))
      : "";
    const at = shown.indexOf(MARKETING_UNDERSTOOD);
    expect(at).toBeGreaterThan(-1);
    log(`  [in the brief approved] ${shown.slice(at, at + 420)}`);
    await walkBrief(t.w, t.client);
    await yesStands(t.w, t.client);
    expect(await t.pay("after the real answers and the yes")).toBe(true);
    await t.w.h.close();
  }, 120_000);
});
