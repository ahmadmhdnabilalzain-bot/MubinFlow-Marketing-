import { describe, expect, it } from "vitest";
import {
  MARKETING_PARTS_CALLERS, MARKETING_TOOLS,
} from "../src";

type Row = { input: { safeParse(v: unknown): { success: boolean } } };
const tool = (n: string) => (MARKETING_TOOLS as unknown as
  Record<string, Row>)[n]!.input;
const ok = (n: string, v: unknown) => tool(n).safeParse(v).success;
const C = "demo-bakery";
const KEY = "key-0000001";
const id = "00000000-0000-4000-8000-0000000000aa";

describe("the tools of the newer parts", () => {
  it("each has one caller list and no input names the caller", () => {
    expect(Object.keys(MARKETING_PARTS_CALLERS).sort()).toEqual([
      "ad_build", "brand_kit", "comment_moderate", "hour_to_post",
      "message_send", "reply_send"]);
    for (const n of Object.keys(MARKETING_PARTS_CALLERS)) {
      expect(ok(n, { client: C, agent: "x" })).toBe(false);
    }
  });
  it("brand_kit rests on signed brand guidelines", () => {
    const v = { client: C, key: KEY, identity: { name: "A" },
      decision: { artifact: "brand-guidelines", version: 1 } };
    expect(ok("brand_kit", v)).toBe(true);
    expect(ok("brand_kit", { ...v, decision: { artifact:
      "client-brief", version: 1 } })).toBe(false);
    expect(ok("brand_kit", { ...v, key: "short" })).toBe(false);
  });
  it("message_send: an email has a subject, WhatsApp a template", () => {
    const v = { client: C, key: KEY, body: "Hello", audience: ["ana-1"],
      campaign: { artifact: "email-campaign", version: 1 } };
    expect(ok("message_send", { ...v, channel: "email",
      subject: "Hi" })).toBe(true);
    expect(ok("message_send", { ...v, channel: "email" })).toBe(false);
    expect(ok("message_send", { ...v, channel: "whatsapp",
      template: "eid_hours" })).toBe(true);
    expect(ok("message_send", { ...v, channel: "whatsapp",
      subject: "Hi" })).toBe(false);
    expect(ok("message_send", { ...v, channel: "email", subject: "Hi",
      audience: [] })).toBe(false);
  });
  it("ad_build: a build names a spec, a switch-on a campaign", () => {
    const v = { client: C, total: "400.00",
      plan: { artifact: "paid-media-plan", version: 1 } };
    expect(ok("ad_build", { ...v, act: "build", spec: id })).toBe(true);
    expect(ok("ad_build", { ...v, act: "build" })).toBe(false);
    expect(ok("ad_build", { ...v, act: "build", spec: id,
      campaign: id })).toBe(false);
    expect(ok("ad_build", { ...v, act: "switch-on",
      campaign: id })).toBe(true);
    expect(ok("ad_build", { ...v, act: "switch-on", spec: id })).toBe(false);
  });
  it("reply_send and comment_moderate rest on signed rules", () => {
    const rules = { artifact: "community-rules", version: 1 };
    expect(ok("reply_send", { client: C, rules, conversation: id,
      words: "Thanks", replyClass: "praise" })).toBe(true);
    expect(ok("reply_send", { client: C, rules: { artifact: "sop",
      version: 1 }, conversation: id, words: "Thanks",
    replyClass: "praise" })).toBe(false);
    expect(ok("comment_moderate", { client: C, rules, conversation: id,
      message: id, how: "hide", replyClass: "praise" })).toBe(true);
    expect(ok("comment_moderate", { client: C, rules, conversation: id,
      message: id, how: "report", replyClass: "praise" })).toBe(false);
  });
  it("hour_to_post names a platform", () => {
    expect(ok("hour_to_post", { client: C, platform: "instagram" }))
      .toBe(true);
    expect(ok("hour_to_post", { client: C, platform: "nowhere" }))
      .toBe(false);
  });
});
