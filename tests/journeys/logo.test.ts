// The logo journey, with business cards, email signatures and stamps
// (LEDGER 4sy, 5di, 4rk, 4re). Part one walks the real sign-up and
// stops at the first step the code cannot take. Part two builds what
// the code can already make for a logo order, in both languages: the
// business cards, the e-mail signature and the vCard.
import { describe, expect, it } from "vitest";
import { buildBusinessKit } from "../../packages/business-kit/src/index";
import { identity, rawSheet } from "../../packages/business-kit/tests/fixtures";
import { serviceJobs } from "../../packages/host-prod/src";
import { LANGS, Trail, wired, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

describe.each(LANGS)("logo journey (%s)", (lang: Lang) => {
  it("runs from sign-up on, or names the missing step", async () => {
    const t = new Trail("logo", lang, "LOGO-AR");
    const w = await world();
    const up = await signUp(w, "logo-identity");
    if (!up.order) {
      t.stop("sign-up", "LOGO-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}" (sign-up lists `
        + "only the website in MARKETING_SIGNUP_SERVICES)");
    }
    t.did("sign-up");
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    if (unit.includes("no order machine")) {
      t.stop("making", "LOGO-06", "the paid unit ended with no machine "
        + "joined for the service ("
        + "the logo-order hook is pending with W-N"
        + `): ${unit.slice(0, 160)}`);
    }
    t.did("making");
    t.end();
  });
});

describe.each(LANGS)("logo deliverables that exist (%s)", (lang: Lang) => {
  it("makes cards and an e-mail signature in the language, checked",
    async () => {
      const kit = await buildBusinessKit({ identity, sheet: rawSheet });
      const paths = kit.files.map((f) => f.path);
      expect(paths).toContain(`card/1-${lang}.html`);
      // one print card: the front in English, the back in Arabic
      expect(paths).toContain("print/card-1-front-en.pdf");
      expect(paths).toContain("print/card-1-back-ar.pdf");
      expect(paths).toContain("signature/email-signature-1.html");
      expect(paths).toContain("vcard/1.vcf");
      expect(kit.checks.every((c) => c.ok)).toBe(true);
      // the stamp is a deliverable of the package (org/logo-package.json)
      // that no builder makes yet: LOGO-09
      expect(paths.some((p) => /stamp/i.test(p))).toBe(false);
    }, 120_000);
});
