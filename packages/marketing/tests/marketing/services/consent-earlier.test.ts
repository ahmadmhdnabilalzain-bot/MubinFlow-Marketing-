// Before the first picture every message counts. Nothing is stored or
// bought then; when a picture comes, the second seat reads all the
// client wrote before it, and until it has, the picture is not used.
import { describe, expect, it } from "vitest";
import {
  marketingConsentDue, marketingReadSaid,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const SAID = ["Keep my daughter out of this", "Only the storefront please",
  "Leave the staff out of it", "Just the food, not who serves it",
  "The lady at the till would rather not appear",
  "My son stays out of the adverts", "Use the logo and nothing else",
  "Faces stay blurred for us", "That corner is off limits",
  "Our cashier is shy, leave her be", "غطوا وجه الموظفة", "خلوها بينا",
  "بس واجهة المحل لو سمحتوا", "ابعدوا عيالي عن الموضوع",
  "البنت اللي عالكاشير ما تبي تطلع", "خلوا ولدي برا الإعلان",
  "استخدموا الشعار وبس", "الوجوه لازم تكون مغطاة",
  "ذاك الركن لا تقربونه", "موظفتنا تستحي، خلوها"];

type Ask = { words: string; sentences?: string[] | undefined };
/** The stand-in: it knows these twenty as restrictions, nothing else. */
const seat = (seen: string[] = []) => async (i: Ask) => {
  seen.push(i.words);
  const hit = SAID.some((s) => i.words.includes(s));
  return { pictures: [{ picture: "*", condition: hit,
    says: hit ? "unclear" as const : "not_mentioned" as const }],
  sentences: (i.sentences ?? []).map((words, n) => ({ n, words,
    is: "not about it" as const })) };
};

async function world(words: string[], second = seat()) {
  const t = await rig();
  // the client writes before any picture; the agent hears nothing in it
  for (const w of words) {
    await t.lines({ from: "client", text: w });
    const at = t.stamp();
    await marketingReadSaid({ ...t.r.ports, second }, { client: CLIENT,
      chat: "intake-chat/website", at, words: w,
      first: [{ picture: "*", says: "not_mentioned" }] });
  }
  const bytes = picture("y.png", "testsrc", "900x600");
  const file = await t.upload(bytes);
  const up = async () => (await t.call({ do: "upload", name: "screen",
    shows: "their screen", file })).output.status;
  const due = (s: unknown, hours = 0) => marketingConsentDue(
    { ...t.r.ports, second: s as never }, CLIENT,
    new Date(Date.parse(t.stamp()) + hours * 3_600_000).toISOString(), 72);
  const rows = async () => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => !a.closedAt && a.subject.startsWith("consent words "));
    return l.ok ? l.records.length : -1;
  };
  return { t, up, due, rows };
}

describe("before the first picture every message counts", () => {
  it.each(SAID)("held after the upload: %s", async (words) => {
    const seen: string[] = [];
    const x = await world([words], seat(seen));
    expect(seen).toEqual([]);
    expect(await x.up()).toBe("refused");
    await x.due(seat(seen));
    expect(seen.join("\n")).toContain(words);
    expect(await x.up()).toBe("refused");
    expect(await x.rows()).toBe(1);
  });

  it("ordinary words are read once together and let it through",
    async () => {
      const seen: string[] = [];
      const x = await world(["Good morning", "We open at nine"],
        seat(seen));
      expect(seen).toEqual([]);
      expect(await x.up()).toBe("refused");
      await x.due(seat(seen));
      expect(seen.length).toBe(1);
      expect(seen[0]).toContain("We open at nine");
      expect(await x.up()).toBe("filed");
      expect(await x.rows()).toBe(0);
    });

  it("a long history goes in parts, and every part is read", async () => {
    const many = [...Array.from({ length: 6 }, (_, n) =>
      `message ${n} ${"we bake bread ".repeat(60)}`), SAID[0]!];
    const x = await world(many);
    await x.up();
    const seen: string[] = [];
    await x.due(seat(seen));
    expect(seen.length).toBeGreaterThan(1);
    expect(seen.join("\n")).toContain(SAID[0]);
    expect(await x.up()).toBe("refused");
  });

  it.each([["down", async () => { throw new Error("down"); }],
    ["silent", async () => ({ pictures: [] })]])(
    "a seat that is %s holds, with one row", async (_, second) => {
      const x = await world(["Good morning"]);
      await x.up();
      await x.due(second);
      expect(await x.up()).toBe("refused");
      expect(await x.rows()).toBe(1);
      await x.due(seat(), 1);
      expect(await x.up()).toBe("filed");
      expect(await x.rows()).toBe(0);
    });
});

describe("a message over several lines", () => {
  it("still files its row", async () => {
    const x = await world(["Good morning\nKeep my daughter out of this"]);
    await x.up();
    await x.due(seat());
    expect(await x.up()).toBe("refused");
    expect(await x.rows()).toBe(1);
  });
});
