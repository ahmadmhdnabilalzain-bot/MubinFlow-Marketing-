// A paid ads order whose form is changed: what the client agreed stays in
// force until their yes to the new form; a lower budget binds at once;
// and the page says the change waits for them.
import { MARKETING_NO_LIST_SHOWN } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { adsBudgetStanding, adsFormSaved } from "../src/ads-form-page";
import { chatYes, formOf, order, ownChat } from "./ads-budget-kit";
import { CLIENT } from "./kit";

const REF = `${CLIENT}/paid-social`;
/** Another platform and another emirate than were agreed. */
const other = (aed: number) => ({ ...formOf(aed), emirates: ["sharjah"],
  platforms: [{ platform: "meta", adAccount: null }],
  accounts: { "meta-page": "yes" } });

async function paid() {
  const w = await order("paid-social",
    (h, id) => chatYes(h, id, formOf(6000)));
  await w.pay();
  const chat = await ownChat(w.h, w.order, 6000);
  const form = async () => (await w.config()).form!;
  const ticks = async () => (await form()).platforms
    .map((p) => p.platform);
  const save = async (fields: object) => expect(await adsFormSaved(w.h,
    CLIENT, w.order, fields, w.s.closePage)).toMatchObject({ ok: true });
  const standing = () => adsBudgetStanding(w.h, CLIENT, w.order);
  return { ...w, chat, form, ticks, save, standing };
}

describe("a paid order whose form is changed", () => {
  it("runs as agreed until their yes, then as the new form",
    async () => {
      const w = await paid();
      expect(await w.ticks()).toEqual(["x"]);
      await w.save(other(6000));
      expect(await w.ticks()).toEqual(["x"]);
      expect((await w.form()).emirates).toEqual(["dubai"]);
      expect(await w.standing()).toMatchObject({ say: "waits",
        aed: 6000 });
      const yes = await w.chat.approve(REF, MARKETING_NO_LIST_SHOWN);
      expect(yes.ok ? "" : yes.message).toBe("");
      expect(await w.ticks()).toEqual(["meta"]);
      expect((await w.form()).emirates).toEqual(["sharjah"]);
      expect((await w.standing())!.say).toBe("inForce");
      await w.h.close();
    }, 90_000);

  it("caps at a lower figure at once, the rest still as agreed",
    async () => {
      const w = await paid();
      await w.save(other(2000));
      expect(await w.ticks()).toEqual(["x"]);
      expect(await w.agreed()).toBe(2000);
      expect(await w.standing()).toMatchObject({ say: "waits",
        aed: 2000 });
      // raised again with no yes: the lower figure still binds
      await w.save(other(9000));
      expect(await w.agreed()).toBe(2000);
      await w.h.close();
    }, 90_000);
});
