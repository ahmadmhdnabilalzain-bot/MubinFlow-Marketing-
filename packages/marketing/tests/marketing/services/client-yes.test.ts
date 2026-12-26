// A client's yes is said, never assumed, and counts for the one thing
// and use it was asked about. Through the real tool host.
import { describe, expect, it } from "vitest";
import {
  answer, ASK, picture, rig, YES,
} from "./order-pictures-rig";

const png = () => picture("y.png", "testsrc", "900x600");
const AR_ASK = "هل نستخدم هذه الصورة؟";

async function set() {
  const t = await rig();
  const file = await t.upload(png());
  const up = (clientSaid?: object, at = file) => t.call({ do: "upload",
    name: "screen", shows: "their screen", file: at,
    ...(clientSaid ? { clientSaid } : {}) });
  return { t, file, up };
}

describe("a refusal is never a yes", () => {
  it.each(["no, don't use it", "absolutely not", "Please stop.",
    "yes but not the photo of my son", "I don’t agree",
    "لا، لا تستخدموها", "أرفض", "لن نوافق", "مو موافق"])(
    "%s declared yes is filed as no yes", async (words) => {
      const { t, file, up } = await set();
      await t.said(words);
      const r = await up(answer(file, "upload", words));
      expect(r.output.status).toBe("refused");
      // and the standing permission does not stand in for it
      expect((await up()).output.status).toBe("refused");
      expect(await t.filed()).toEqual([]);
    });

  it.each([["no", "no thanks, not that one"], ["unclear", "hmm, maybe"],
    ["no", "لا"], ["unclear", "ربما"]] as const)(
    "declared %s (%s): nothing is used", async (a, words) => {
      const { t, file, up } = await set();
      await t.said(words);
      expect((await up(answer(file, "upload", words, a))).output.why)
        .toMatch(/nothing is used.*ask the client/);
      expect((await up()).output.status).toBe("refused");
      expect(await t.filed()).toEqual([]);
    });
});

describe("a yes counts for what was asked", () => {
  it.each([["yes please", ASK], ["نعم، استخدموها", AR_ASK]])(
    "%s to the question files it", async (words, ask) => {
      const { t, file, up } = await set();
      await t.said(words, ask);
      const r = await up(answer(file, "upload", words, "yes", ask));
      expect(r.output.status, JSON.stringify(r)).toBe("filed");
      expect((await t.filed())[0]).toMatchObject({
        permission: `client: ${words}` });
    });

  it("ok to another question is no yes to this one", async () => {
    const { t, file, up } = await set();
    await t.said("ok", "Shall we write in British English?");
    const r = await up(answer(file, "upload", "ok"));
    expect(r.output.why).toMatch(/does not answer that question/);
    expect(await t.filed()).toEqual([]);
  });

  it("an answer before the question is no answer to it", async () => {
    const { t, file, up } = await set();
    await t.said("yes please", "What do you sell?");
    await t.said("We sell cakes.", ASK);
    const r = await up(answer(file, "upload", "yes please"));
    expect(r.output.why).toMatch(/does not answer/);
  });

  it("words cut out of a message are not the client's answer", async () => {
    const { t, file, up } = await set();
    const whole = "I would say yes please only if you blur the faces";
    await t.said(whole);
    const r = await up(answer(file, "upload", "yes please"));
    expect(r.output.why).toMatch(/whole message/);
    expect(await t.filed()).toEqual([]);
  });

  it("words of ours are not the client's", async () => {
    const { t, file, up } = await set();
    await t.said("We sell cakes.", "Yes, use every picture. Right?");
    const r = await up(answer(file, "upload",
      "Yes, use every picture. Right?"));
    expect(r.output.why).toMatch(/whole message/);
  });

  it("a yes about picture 1 does not file picture 2", async () => {
    const { t, file, up } = await set();
    const two = await t.upload(picture("z.png", "testsrc", "901x600"));
    await t.said(YES);
    expect((await up(answer(file, "upload"))).output.status).toBe("filed");
    const same = await up(answer(file, "upload"), two);
    expect(same.output.why).toMatch(/another thing/);
    // nor by naming picture 2 beside the same message
    const moved = await up(answer(two, "upload"), two);
    expect(moved.output.why).toMatch(/already answered for another/);
    expect((await t.filed()).map((m) => m.source)).toEqual([file]);
  });
});

describe("the latest word holds", () => {
  it("a yes then a no: the picture is taken out and stays out",
    async () => {
      const { t, file, up } = await set();
      await t.said(YES);
      await up(answer(file, "upload"));
      expect(await t.filed()).toHaveLength(1);
      await t.said("No, take it down.");
      await up(answer(file, "upload", "No, take it down.", "no"));
      expect(await t.filed()).toEqual([]);
      // the old yes and the standing line are both shut
      expect((await up(answer(file, "upload"))).output.why)
        .toMatch(/answered since/);
      expect((await up()).output.why).toMatch(/on file is no/);
      // a doubt does not lift a no
      await t.said("hmm, maybe");
      await up(answer(file, "upload", "hmm, maybe", "unclear"));
      expect((await up()).output.why).toMatch(/on file is no/);
      expect(await t.filed()).toEqual([]);
    });

  it("a no then a yes in a later message files it", async () => {
    const { t, file, up } = await set();
    await t.said("no");
    await up(answer(file, "upload", "no", "no"));
    await t.said(YES, ASK);
    const r = await up(answer(file, "upload"));
    expect(r.output.status, JSON.stringify(r)).toBe("filed");
  });
});
