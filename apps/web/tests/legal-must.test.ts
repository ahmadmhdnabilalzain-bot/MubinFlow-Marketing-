// A legal must the order needs (5dq): payment stays shut until the
// client answers it in the chat; "we have none" is an answer, written on
// the brief, and one row for our team that holds the making while open.
import { describe, expect, it } from "vitest";
import {
  marketingAskAnswer, marketingAsks, marketingLegalWaits,
  marketingMemoryHost, MARKETING_NO_LIST_SHOWN,
  type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { CLIENT, jobWorld } from "./job-world";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";
import { STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const C = "demo-bakery";
const WORDS = `${STORY} Yes to all of these. https://example.com/`;
const at = { client: C, service: "website" };

/** The stand-in, with these lines answered so; null: left unanswered. */
function people(lines: Record<string, string | null>) {
  const s = chatStandIn({ MARKETING_CHAT_STANDIN: "1",
    MARKETING_DEV_SIGNIN: "1" })!;
  const agent: MarketingIntakeAgent = async (i) => {
    const t = await s.agent(i) as { floor?: { field: string;
      value: string }[] };
    return { ...t, floor: t.floor?.flatMap((f) => {
      if (!(f.field in lines)) return [f];
      const value = lines[f.field];
      return value == null ? [] : [{ ...f, value }];
    }) } as never;
  };
  return { agent, reviewer: s.reviewer };
}

async function talk(lines: Record<string, string | null>,
  ports: Parameters<typeof chatAct>[0] = marketingMemoryHost({
    start: "2026-12-16T09:00:00.000Z" }).ports,
  order = "o-1", at = { client: C, service: "website" }) {
  const C = at.client;
  const who = people(lines);
  await chatAct(ports, who, { kind: "start", order, ...at });
  await chatAct(ports, who, { kind: "reply", ...at, text: WORDS });
  // words alone never close the logo line: the file is attached
  await chatAct(ports, who, { kind: "upload", ...at, text: "Our logo.",
    files: [{ name: "logo.svg", bytes: new TextEncoder().encode(
      "<svg xmlns='http://www.w3.org/2000/svg'/>") }] });

  // one question a turn: yes to each consent as it is asked
  for (let n = 0; n < 4; n += 1) {
    if ((await chatView(ports, C, at.service))?.ready) break;
    await chatAct(ports, who, { kind: "reply", ...at, text: "Yes." });
  }
  const confirmed = await chatAct(ports, who, { kind: "confirm", ...at,
    text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN });
  return { ports, confirmed, ready: (await chatView(ports, C,
    at.service))?.ready };
}

describe("a legal must of the order", () => {
  it.each(["licence", "permits"])("%s unanswered: not ready, and the "
    + "yes is refused", async (field) => {
    const r = await talk({ [field]: null });
    expect(r.ready).toBe(false);
    expect(r.confirmed).toMatchObject({ ok: false });
  });

  it.each(["None.", "We have none yet.", "We don't have one.",
    "لا يوجد", "ما عندنا رخصة"])(
    "answered %s: confirmed, and one row holds the making", async (none) => {
      const r = await talk({ licence: none });
      expect(r.confirmed).toMatchObject({ ok: true });
      expect(await marketingLegalWaits(r.ports.store, C))
        .toEqual(["licence"]);
      const rows = await marketingAsks(r.ports.store, C);
      expect(rows.filter((x) => x.words.includes("licence"))).toHaveLength(1);
      const id = rows.find((x) => x.words.includes("licence"))!.id;
      expect(await marketingAskAnswer(r.ports.store, C, id,
        "Licence seen.")).toBe(true);
      expect(await marketingLegalWaits(r.ports.store, C)).toEqual([]);
    });

  it.each(["No. 4432, issued by DED, none expired",
    "DED 4432, expires 2027"])("%s is a licence: no row", async (value) => {
    const r = await talk({ licence: value });
    expect(r.confirmed).toMatchObject({ ok: true });
    expect(await marketingLegalWaits(r.ports.store, C)).toEqual([]);
  });
});

describe("on a real order, whose records each name their job", () => {
  it("takes the yes and files the row under the order's job", async () => {
    const w = await jobWorld({ before: true });
    const r = await talk({ licence: "We have none." }, w.kit.ports,
      w.orderId, { client: CLIENT, service: "website" });
    expect(r.confirmed).toMatchObject({ ok: true });
    const rows = await marketingAsks(w.kit.ports.store, CLIENT);
    expect(rows.filter((x) => x.words.includes("licence")))
      .toMatchObject([{ job: w.job }]);
  }, 240_000);
});
