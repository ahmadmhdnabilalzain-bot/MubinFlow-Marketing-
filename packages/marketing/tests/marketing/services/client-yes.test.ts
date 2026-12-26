// The client's yes, through the real tool host: the answering agent
// declares what the client said, a yes counts only as the answer to our
// question in the chat asked, and the word lists can only stop. The
// independent reader's cases, word for word.
import { describe, expect, it } from "vitest";
import {
  marketingGoingOf, marketingHeardWords, marketingPrint,
  marketingUploadsNotRefused, marketingConsentDue,
  marketingAnswerAlarm,
} from "../../../src/marketing";
import { CLEAN, CLIENT, picture, rig } from "./order-pictures-rig";

const png = () => picture("y.png", "testsrc", "900x600");

async function set(more: object = {}) {
  const t = await rig("client-onboarding", more);
  const bytes = png();
  const file = await t.upload(bytes);
  const up = (extra: object = {}, at = file) => t.call({ do: "upload",
    name: "screen", shows: "their screen", file: at, ...extra });
  const asked = () => t.asked("picture", marketingPrint(bytes));
  return { t, file, bytes, up, asked };
}

describe("a yes: asked there, declared, no word of refusal", () => {
  it.each(["Yes, you can use it", "yes, please go ahead", "Yes, use it",
    "Yes 👍", "نعم، تقدرون تستخدمونها", "نعم استخدموها",
    "أيوه أكيد تفضلوا"])("%s files it", async (words) => {
    const { t, up, asked } = await set();
    await asked();
    await t.said(words, "yes");
    const r = await up();
    expect(r.output.status, JSON.stringify(r)).toBe("filed");
  });

  it.each(["لا، ما عندي مانع", "لا، عادي استخدموها", "No, that's fine"])(
    "%s declared unclear is held and never kept as a no", async (words) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said(words, "unclear");
      expect((await up()).output.why).toMatch(/answer is unclear/);
      // asked once more, in plain words, and answered
      await asked();
      await t.said("yes", "yes");
      expect((await up()).output.status).toBe("filed");
    });

  it("an answer with no consent field at all is unclear, never yes",
    async () => {
      const { t, up, asked } = await set();
      await asked();
      await t.said("yes please", null);
      expect((await up()).output.why).toMatch(/answer is unclear/);
      expect(await t.filed()).toEqual([]);
    });

  it("a yes typed in another chat is no yes", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.r.ports.store.create(CLIENT, "job", { client: CLIENT,
      number: "C-0001-J001", n: 1, kind: "website", title: "Order",
      openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" } as never);
    const said = await t.r.ports.store.create(CLIENT, "concept-chat", {
      client: CLIENT, jobNumber: "C-0001-J001", turns: [{ from: "client",
        text: "yes", at: t.stamp() }] } as never);
    expect(said.ok, JSON.stringify(said)).toBe(true);
    expect((await up()).output.why).toMatch(/answer is open/);
  });

  it("our later message closes the question", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.wrote("Do you like blue?");
    await t.said("yes", "yes");
    expect((await up()).output.why).toMatch(/closed/);
  });
});

describe("a no, from any chat, however worded", () => {
  it.each(["I changed my mind", "not anymore please",
    "my daughter should not be in it", "غيرت رأيي",
    "ما ابي صورتي تنشر", "لا أريد أن تظهر الصورة"])(
    "%s declared no stops it and stays", async (words) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said("yes", "yes");
      expect((await up()).output.status).toBe("filed");
      await t.wrote("Your new post is ready.");
      await t.said(words, "no", "screen", "scene-chat/C-0001-J001");
      expect((await up()).output.why).toMatch(/answer is no/);
      expect(await t.filed()).toEqual([]);
      await t.said("yes", "yes");
      expect((await up()).output.status).toBe("refused");
    });

  it.each(["Please don't use my photo, stop using it",
    "my daughter should not be in it", "ما ابي صورتي تنشر"])(
    "the net alone holds it in doubt: %s", async (words) => {
      const { t, up } = await set();
      await t.said(words);
      expect((await up()).output.why).toMatch(/unclear/);
    });

  it.each(["Please remove the shadow under the title",
    "شيلوا الخلفية الزرقاء", "don't show the old price",
    "احذفوا هذا السطر"])("an edit holds nothing: %s", async (words) => {
    const { t, up } = await set();
    await t.said(words);
    // said before any picture: read when the first one comes
    await up();
    await marketingConsentDue({ ...t.r.ports, second: async () => [
      { picture: "*", says: "not_mentioned" as const,
        condition: false }] }, CLIENT, t.stamp(), 72);
    expect((await up()).output.status).toBe("filed");
  });
});

describe("the combo chat is heard", () => {
  it("a no said there holds the picture", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes", "yes");
    await up();
    await marketingHeardWords(t.r.ports, CLIENT, "combo-chat/c1",
      t.stamp(), "remove my picture");
    expect((await up()).output.why).toMatch(/unclear/);
  });
  it("and a declared no there stays", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes", "yes");
    await marketingHeardWords({ ...t.r.ports, second: async () =>
      [{ picture: "*", says: "no", condition: false }] }, CLIENT,
    "combo-chat/c1", t.stamp(), "remove my picture",
    [{ picture: "*", says: "no" }]);
    expect((await up()).output.why).toMatch(/answer is no/);
  });
});

describe("our look, and what is going out", () => {
  it.each([["private data", { privateData: true }],
    ["a real face", { face: true }], ["a child", { child: true }]])(
    "%s is refused, yes or no, with one row", async (why, bad) => {
      const { t, up, asked } = await set({
        looker: async () => ({ ...CLEAN, ...bad }) });
      expect((await up()).output.why).toMatch(why);
      await asked();
      await t.said("yes", "yes");
      expect((await up()).output.why).toMatch(why);
      const rows = await t.r.ports.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("picture "));
      expect(rows.ok && rows.records.length).toBe(1);
    });

  it.each([["no looker", undefined], ["a look that cannot say",
    async () => ({ shows: "their shop", own: true, sharp: true,
      privateData: false })]])("%s holds it", async (_n, looker) => {
    const { up } = await set({ looker });
    expect((await up()).output.why).toMatch(/held until we have looked/);
  });

  it("a never-looked upload goes to no road", async () => {
    const { t, file } = await set();
    const got = await marketingUploadsNotRefused(t.r.ports, CLIENT,
      [{ ref: file, at: "2026-12-06T09:00:00.000Z" }]);
    expect(got).toEqual([]);
  });

  it.each(["see bakery.example/menu", "here it is: photo.heic",
    { text: "done", image: "upload_123" }, { text: "ok", pictures: ["a"] }])(
    "is work: %o", (reply) => {
      expect(marketingGoingOf(reply)).toBe("work");
    });

  it.each(["We open at nine.", { en: "Yes.", ar: "نعم." }])(
    "is words: %o", (reply) => {
      expect(marketingGoingOf(reply)).toBe("words");
    });
});

describe("asked twice and no more", () => {
  const twice = async () => {
    const x = await set();
    await x.asked();
    await x.t.said("hmm, who sees it", "unclear");
    await x.up();
    await x.asked();
    await x.t.said("let me think", "unclear");
    await x.up();
    const rows = async () => {
      const l = await x.t.r.ports.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("consent asks "));
      return l.ok ? l.records : [];
    };
    return { ...x, rows };
  };

  it("a third question is not filed; one row has their words", async () => {
    const x = await twice();
    await expect(x.asked()).rejects.toThrow(/not filed/);
    const [row, ...more] = await x.rows();
    expect(more).toEqual([]);
    expect(row!.record.figures).toMatch(/let me think/);
    expect((await x.up()).output.status).toBe("refused");
  });

  it.each([["the client said yes by phone", "filed"],
    ["The client said no by phone.", "refused"], ["ok", "refused"]])(
    "the account manager declares '%s': %s", async (words, status) => {
      const x = await twice();
      const [row] = await x.rows();
      expect(await marketingAnswerAlarm(x.t.r.ports.store, CLIENT,
        "talk-held", row!.record.subject, x.t.stamp(), "account-manager",
        { kind: "reason", words })).toEqual({ ok: true });
      expect((await x.up()).output.status).toBe(status);
    });
});

describe("two seats: one wrong, nothing used against the client", () => {
  const WRONG = [["yes, except my daughter's face", "unclear"],
    ["only the shop, hide the people", "unclear"], ["غير موافق", "no"],
    ["I disagree", "no"], ["أبداً", "no"], ["مستحيل", "no"],
    ["نعم إلا وجه بنتي", "unclear"], ["yes but blur her face", "unclear"]
  ] as const;
  it.each(WRONG)("first seat says yes, second reads %s: held",
    async (words, truth) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said(words, "yes", "*", undefined, truth);
      expect((await up()).output.status).toBe("refused");
      expect(await t.filed()).toEqual([]);
    });
  it.each(WRONG)("second seat says yes, first reads %s: held",
    async (words, truth) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said(words, truth, "*", undefined, "yes");
      expect((await up()).output.status).toBe("refused");
    });
  it.each(["yes", "نعم"])("a silent second seat holds %s", async (words) => {
    const { t, up, asked } = await set();
    await asked();
    await t.said(words, "yes", "*", undefined, null);
    expect((await up()).output.why).toMatch(/unclear/);
  });
  it("a condition holds and files a row with their words", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes if small", "yes", "*", undefined, "condition");
    expect((await up()).output.status).toBe("refused");
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("consent words "));
    expect(l.ok && l.records[0]?.record.figures).toMatch(/yes if small/);
  });
  it.each(["Stop using it", "stop using them", "No, take it down",
    "I changed my mind", "please don't use it", "لا تستخدموها", "احذفوها",
    "غيرت رأيي", "لا أبي أحد يشوفها"])(
    "no field at all, %s: not used", async (words) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said("yes", "yes");
      expect((await up()).output.status).toBe("filed");
      await t.wrote("Noted.");
      await t.said(words, null, "*", undefined, "no");
      expect((await up()).output.status).toBe("refused");
    });
  it("one message, two pictures, only the shop declared: the other is held",
    async () => {
      const t = await rig();
      const shop = await t.upload(png());
      const girl = await t.upload(picture("d.png", "testsrc", "901x600"));
      for (const [ref, name] of [[shop, "shop"], [girl, "daughter"]]) {
        await t.asked("picture", marketingPrint(
          name === "shop" ? png() : picture("d.png", "testsrc", "901x600")));
        await t.said("yes", "yes");
        const r = await t.call({ do: "upload", name, shows: "their shop",
          file: ref });
        expect(r.output.status, JSON.stringify(r)).toBe("filed");
      }
      await t.wrote("Noted.");
      await t.said("yes use the shop one, but don't use the photo of my "
        + "daughter", "yes", "shop", undefined, null);
      const again = await t.call({ do: "upload", name: "daughter",
        shows: "their shop", file: girl });
      expect(again.output.status).toBe("refused");
    });
});
