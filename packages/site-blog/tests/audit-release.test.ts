import { describe, expect, it } from "vitest";
import { fingerprintOf } from "@payroll/marketing-site-deploy";
import { planBlog } from "../src";
import { AR, approved, SITE, SITE_FILES } from "./kit";

describe("the hash the client releases", () => {
  it("is the one the deploy checks, words and form settings", () => {
    const posts = [approved(AR, "p1")];
    const form = { config: "{}", inbox: "a@d.example" };
    const r = planBlog(SITE, posts, SITE_FILES, form);
    if (!r.ok) throw new Error(r.message);
    expect(r.plan.planHash).toBe(
      fingerprintOf(r.plan.files, form.config, form.inbox));
  });
});
