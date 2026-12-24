// After delivery we hold no access to a client's website and keep no
// watch on it (org/settled/README.md; LEDGER 4qt, 4rz).
import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
} from "../src/marketing-policy";
import { MARKETING_SCREENS } from "../src/marketing-product";

const SITE_FIXES = ["edit-live-site-for-seo", "make-tier-2-site-change",
  "restart-stopped-page-or-form", "roll-back-to-last-release"];

describe("a client's live site", () => {
  it("has no maintenance mandate to release or grant", () => {
    const all = JSON.stringify([MARKETING_STANDING_RELEASES,
      MARKETING_ACTION_CLASSES, MARKETING_SCREENS]);
    expect(all).not.toMatch(/maintenance|under mandate/i);
  });
  it("gets no fix or rollback from us: ours only", () => {
    for (const id of SITE_FIXES) {
      const c = MARKETING_ACTION_CLASSES.find((x) => x.id === id);
      expect(c?.what, id).toMatch(/our own site/i);
    }
  });
});
