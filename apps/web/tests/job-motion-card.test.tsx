// WL-6: only the client-owner may choose the motion. A member sees why,
// not a form that would be refused.
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

let lang: "en" | "ar" = "en";
vi.mock("next-intl/server", () => ({
  getTranslations: async (ns: string) => {
    const root: unknown = lang === "en" ? en : ar;
    const m = ns.split(".").reduce<unknown>((o, k) => (o as Record<string,
      unknown>)[k], root) as Record<string, string>;
    const t = (k: string) => m[k]!;
    t.has = (k: string) => k in m;
    return t;
  } }));
vi.mock("../src/app/client/job/[job]/actions", () => ({
  approveFinal: async () => undefined, askChange: async () => undefined,
  chooseMotionAction: async () => undefined }));
import { JobMotion } from "../src/components/client/job-cards";

const card = (canChoose: boolean) => ({ open: true, chosen: null,
  offered: ["live-3d" as const], motionOffered: false, canChoose });
const html = async (canChoose: boolean) => {
  const { prelude } = await prerender(await JobMotion({ job: "J-1",
    card: card(canChoose) }));
  return new Response(prelude).text();
};

describe("the motion card by seat", () => {
  it.each(["en", "ar"] as const)("%s: a member gets the reason and no "
    + "form; the owner gets the form", async (l) => {
    lang = l;
    const member = await html(false);
    expect(member).toContain((l === "en" ? en : ar).app.job.motionOwnerOnly);
    expect(member).not.toContain("<form");
    expect(member).not.toContain('type="radio"');
    const owner = await html(true);
    expect(owner).toContain("<form");
    expect(owner).not.toContain("motion-owner-only");
  });
});
