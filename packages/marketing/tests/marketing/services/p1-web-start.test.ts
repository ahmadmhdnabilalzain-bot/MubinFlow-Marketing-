// From the landing page build to a picture: the generation plan of the
// same key may start from the build in progress; the plan written and
// signed, the web developer's `media_make` is accepted.
import { describe, expect, it } from "vitest";
import {
  marketingCanStart,
} from "@payroll/engine/marketing";
import { MarketingServiceId } from "@payroll/contract";
import { said } from "./m2a-kit";
import { ask, make, mkRig, PIECE } from "./mk-kit";

const scope = MarketingServiceId.options.filter((id) => id !== "agency-only");
const doc = (artifact: string, status: string) => ({ artifact, status,
  version: 1, period: "2026-12-01-31d", key: PIECE, clientApproved: true });

describe("the landing page build to a made picture", () => {
  it("lets the plan start while the build is in progress", () => {
    const go = (docs: object[]) => marketingCanStart("generation-plan",
      docs as never, { scope: scope as never, period: "2026-12-01-31d",
        key: PIECE, conditions: ["piece-is-generated"] });
    expect(go([]).ok).toBe(false);
    expect(go([doc("landing-page-build", "draft")]).ok).toBe(true);
  });
  it("then accepts the web developer's make from the signed plan",
    async () => {
      const r = await mkRig();
      const h = await r.run("web-developer", "landing-page-build");
      const a = ask(await h.call("media_make",
        make("still-one", "web-start-1")));
      expect(said(a)).not.toMatch(/^plan-refused/);
      expect(a.ok).toBe(true);
      expect(r.media.log).toHaveLength(1);
    });
});
