// A changed ad is told to the client in their own language from lines
// already gated: the line that speaks of approval by silence only where
// silence may approve. The first showing is the plan's own mail, so no
// second mail follows it.
import { describe, expect, it } from "vitest";
import held from "../../../org/client-arabic/held.json";
import { queuedMessages } from "../src/client-messages";
import { adsShownKey } from "../src/ads-preview";
import { at, C, ORDER, own, rig, START } from "./ads-kit";

const ARABIC = /[\u0600-\u06FF]/;
// The piece's own line is held: English in both languages until the
// Arabic gate passes its new words.
const HELD = held.lines.piece.preview.join("").replace("{hours}", "48");

async function changed(regulated: boolean) {
  const r = rig({ regulated });
  r.ports.preview.rewrite = async (_c, _o, old) => old;
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(START);
  r.act({ kind: "revise", creative: "cr-meta", note: "warmer", at: at(1) });
  await r.tick(at(2));
  const all = await queuedMessages(r.records, C);
  return { all, told: all.filter((m) =>
    m.key.startsWith(`ads/${ORDER}/preview/`)) };
}

describe("the mail of a changed ad", () => {
  for (const regulated of [false, true]) {
    it(`is sent once, in both languages (regulated: ${regulated})`,
      async () => {
        const { all, told } = await changed(regulated);
        expect(all.filter((m) => m.key === adsShownKey(ORDER,
          `${ORDER}-plan1`))).toHaveLength(1);
        expect(told).toHaveLength(1);
        if (regulated) expect(told[0]!.ar).toMatch(ARABIC);
        else expect(told[0]!.ar).toBe(HELD);
        expect(told[0]!.en).not.toMatch(ARABIC);
        expect(told[0]!.link).toBeDefined();
        // no silence is promised to a client it can never approve for
        expect(told[0]!.en.includes("hours")).toBe(!regulated);
      });
  }
});
