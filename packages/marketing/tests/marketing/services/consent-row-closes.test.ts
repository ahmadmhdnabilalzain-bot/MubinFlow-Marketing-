// A row for a reading that failed closes by itself once the clock has the
// words read. It stays only where the answering agent never said what
// they mean for a picture: that silence holds until the client's yes.
import { describe, expect, it } from "vitest";
import { marketingConsentDue, marketingPrint } from "../../../src/marketing";
import { marketingReadSaid }
  from "../../../src/marketing/services/consent-said";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const WORDS = "We bake cakes. Our logo and a product picture.";
const second = async (i: { pictures: string[] }) => ({ sentences: [],
  pictures: i.pictures.map((p) => ({ picture: p,
    says: "not_mentioned" as const, condition: false })) });

async function run(declared: boolean) {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  await t.upload(bytes);
  await t.asked("picture", marketingPrint(bytes));
  const at = t.stamp();
  const first = declared
    ? [{ picture: "*", says: "not_mentioned" as const }] : undefined;
  const open = async () => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => !a.closedAt && a.subject.startsWith("consent words "));
    return l.ok ? l.records.map((r) => r.record.figures) : [];
  };
  // the second reader is down
  await marketingReadSaid({ ...t.r.ports }, { client: CLIENT,
    chat: "intake-chat/website", at, words: WORDS, first });
  const before = await open();
  await marketingConsentDue({ ...t.r.ports, second: second as never },
    CLIENT, new Date(Date.parse(at) + 86_400_000).toISOString(), 72);
  return { before, after: await open() };
}

describe("a row for a reading that failed", () => {
  it("closes by itself once the words are read", async () => {
    const x = await run(true);
    expect(x.before.join()).toContain("The second reading failed");
    expect(x.after).toEqual([]);
  });
  it("stays where the answering agent said nothing of the picture",
    async () => {
      const x = await run(false);
      expect(x.after.join()).toContain("may refuse a picture");
    });
});
