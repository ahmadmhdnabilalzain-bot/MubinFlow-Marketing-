import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error: the site builder tool is plain JavaScript
import { onFileOf } from "../../../../../tools/lib/web-facts.mjs";
import {
  marketingTestimonialsRead, marketingTestimonialsSaid,
} from "../../../src/marketing/services/testimonial-form";
import { CLIENT, SITE, chatRig } from "./intake-chat-kit";

const GOOD = '"Seen the same week." - Sara M. (agreed)';
const MIXED = `${GOOD}; "No consent here" - Ali; «إجابات واضحة.» - مريم (وافق)`;

describe("a testimonial the client gives", () => {
  it("files what the site builder reads, and says what is left", () => {
    const r = marketingTestimonialsRead(MIXED);
    const dir = mkdtempSync(join(tmpdir(), "said-"));
    const file = join(dir, "i.json");
    writeFileSync(file, JSON.stringify({ floor: {
      testimonials: { value: MIXED } } }));
    const built = onFileOf({ intake: { kind: "chat", file } });
    expect(r.filed.map((f) => f.quote)).toEqual(
      ["Seen the same week.", "إجابات واضحة."]);
    expect(r.left).toEqual([
      { text: '"No consent here" - Ali', needs: "agreed" }]);
    expect(built.testimonials.map((q: { quote: string }) => q.quote))
      .toEqual(r.filed.map((f) => f.quote));
  });

  it("asks for each missing part", () => {
    expect(marketingTestimonialsRead("people love us").left[0]?.needs)
      .toBe("quote");
    expect(marketingTestimonialsRead('"Lovely cakes"').left[0]?.needs)
      .toBe("name");
    expect(marketingTestimonialsSaid("none")).toBe("");
    expect(marketingTestimonialsSaid("لا يوجد")).toBe("");
  });

  it("is read back in the chat once it is recorded", async () => {
    const answer = { say: "Thank you.", record: [] };
    const t = await chatRig([() => answer as never, () => ({ say: "Noted.",
      floor: [{ field: "testimonials", value: MIXED }] }) as never]);
    await t.chat.start({ client: CLIENT, order: "o1", website: SITE,
      service: "website" } as never);
    await t.chat.reply(CLIENT, MIXED);
    const st = await t.chat.state(CLIENT);
    const said = JSON.stringify(st.ok && st.record.turns);
    expect(said).toContain("Filed from your answer");
    expect(said).toContain("did they agree");
  });
});
