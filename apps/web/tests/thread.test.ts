// The client's message thread (LEDGER 4qt, 4qu, 4qp): the order of its
// entries, the language of each, what is unread, and that a notice
// never promises a person from our side. Pure: no host needed.
import { describe, expect, it } from "vitest";
import {
  buildThread, downloadUrl, unreadOf, type ThreadInput,
} from "../src/lib/thread";
import { marketingDeliveryText, marketingReminderText } from
  "@payroll/marketing/marketing";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

const T = (n: number) => `2026-12-${String(10 + n).padStart(2, "0")}T09:00:00Z`;
const INPUT: ThreadInput = {
  intake: { status: "handed-over", turns: [
    { from: "agent", text: "Tell me about the bakery.", at: T(0) },
    { from: "client", text: "A family bakery in Dubai.", at: T(1) },
    { from: "agent", text: "Thank you.", at: T(2) }] },
  adjust: [{ job: "C-0012-J001", open: true, turns: [
    { from: "client", text: "Larger phone number, please.", at: T(8) },
    { from: "agent", text: "Done? Shall I make it larger?", at: T(9) }] }],
  messages: [
    { id: "C-0012-J001/delivery-v1", job: "C-0012-J001",
      reason: "delivery", text: marketingDeliveryText("Kestrel"),
      delivery: "C-0012-J001/v1", at: T(5), direction: "out",
      read: true },
    { id: "f/reminder-30", job: "C-0012-J001", reason: "reminder-30",
      text: marketingReminderText("C-0012-J001", 30), at: T(7),
      direction: "out", read: false }],
  deliveries: [{ job: "C-0012-J001", version: 1, name: "J-v1.zip",
    bytes: 900, sha256: "a".repeat(64) }],
  notices: [{ id: "n1", kind: "live", job: "C-0012-J001",
    domain: "kestrel.ae", at: T(6), read: false }],
};

describe("the thread", () => {
  const th = buildThread(INPUT);
  it("is one list in time order, all five sources", () => {
    expect(th.map((e) => e.at)).toEqual([...th.map((e) => e.at)].sort());
    expect(new Set(th.map((e) => e.kind))).toEqual(new Set(["intake",
      "adjust", "delivery", "reminder", "site-live"]));
    expect(th.map((e) => e.kind)).toEqual(["intake", "intake", "intake",
      "delivery", "site-live", "reminder", "adjust", "adjust"]);
  });
  it("carries both languages on every entry", () => {
    for (const e of th) {
      expect(e.text.en.length).toBeGreaterThan(0);
      expect(e.text.ar.length).toBeGreaterThan(0);
    }
    const d = th.find((e) => e.kind === "delivery")!;
    // the flow's Arabic is shown only once its gate record passes (4me)
    expect(d.text.ar.length).toBeGreaterThan(0);
    expect(d.text.en).not.toMatch(/[\u0600-\u06FF]/);
    const live = th.find((e) => e.kind === "site-live")!;
    expect(live.text.en).toContain("kestrel.ae");
    expect(live.text.ar).toContain("kestrel.ae");
  });
  it("names the download of the delivery, and only that", () => {
    const d = th.find((e) => e.kind === "delivery")!;
    expect(d.download).toMatchObject({ job: "C-0012-J001", version: 1,
      url: downloadUrl("C-0012-J001", 1) });
    expect(th.filter((e) => e.download)).toHaveLength(1);
  });
  it("counts what waits: unread notices and the agent's open turn", () => {
    const unread = th.filter((e) => e.unread).map((e) => e.kind).sort();
    expect(unread).toEqual(["adjust", "reminder", "site-live"]);
    expect(unreadOf(th)).toBe(3);
  });
  it("counts nothing once everything is read and answered", () => {
    const calm = buildThread({ ...INPUT, adjust: [],
      messages: INPUT.messages.map((m) => ({ ...m, read: true })),
      notices: INPUT.notices.map((n) => ({ ...n, read: true })),
      intake: { status: "handed-over", turns: INPUT.intake!.turns
        .slice(0, 2) } });
    expect(unreadOf(calm)).toBe(0);
    expect(unreadOf(buildThread({ ...INPUT, intake: null, adjust: [],
      messages: [], notices: [] }))).toBe(0);
  });
  it("keeps the order of equal times as they were read", () => {
    const same = buildThread({ ...INPUT, adjust: [], messages: [],
      notices: [], deliveries: [], intake: { status: "open", turns: [
        { from: "agent", text: "one", at: T(0) },
        { from: "client", text: "two", at: T(0) }] } });
    expect(same.map((e) => e.text.en)).toEqual(["one", "two"]);
  });
});

describe("the scheduler's own notes", () => {
  const note = (id: string, reason: string, at: string) => ({ id,
    job: "C-0012-J001", reason, at, direction: "out" as const,
    read: false, text: { en: `en ${reason}`, ar: `ar ${reason}` } });
  it("a site-live or site-waiting note is a notice of its own", () => {
    const th = buildThread({ ...INPUT, messages: [
      note("j/live", "site-live", T(3)),
      note("j/waiting", "site-waiting", T(4)),
      note("j/nudge-1", "order nudge", T(5))] });
    const kinds = th.filter((e) => e.id.startsWith("message:"))
      .map((e) => e.kind);
    expect(kinds).toEqual(["site-live", "site-waiting", "reminder"]);
  });
  it("shows a message once, not with the sender's /sent copy", () => {
    const th = buildThread({ ...INPUT, messages: [
      note("j/live", "site-live", T(3)),
      note("j/live/sent", "site-live", T(4))] });
    expect(th.filter((e) => e.id.startsWith("message:")))
      .toHaveLength(1);
  });
});

describe("no message promises a person from our side (LEDGER 4qp)", () => {
  const PERSON = new RegExp("\\b(team member|someone|a person|"
    + "our staff|our team|human|operator|manager will|will call you|"
    + "get back to you)\\b", "i");
  it("is true of the flow's texts and of the keys of this page", () => {
    const words = [...buildThread(INPUT).flatMap((e) =>
      [e.text.en]), JSON.stringify(en.me.thread)];
    for (const w of words) expect(w).not.toMatch(PERSON);
  });
});

describe("the new keys", () => {
  it("are in both languages, with the same names", () => {
    const names = (o: object, p = ""): string[] => Object.entries(o)
      .flatMap(([k, v]) => typeof v === "object"
        ? names(v as object, `${p}${k}.`) : [`${p}${k}`]);
    expect(names(ar.me.thread).sort()).toEqual(names(en.me.thread).sort());
  });
});
