// A change the team did not make: the client reads that the post stands as
// it was, with their own words and the reason beneath.
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MARKETING_AS_IT_WAS_LINE } from "@payroll/contract";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (k: string) => k,
  getLocale: async () => "en" }));

import { Versions } from "../src/components/client/versions";
import { buildFigures } from "../src/server/data/figures-build";
import type { Loaded } from "../src/server/data/figures-load";

const post = { id: "p", platform: "x", kind: "text", words: "w", media: [],
  dueAt: "2026-12-07T09:00:00Z", state: "ready", version: 2,
  withMaker: false, returned: [{ words: "say oat milk",
    at: "2026-12-07T09:00:00Z",
    asItWas: { why: "The menu says plant milk." } }] };

describe("a post given back as it was", () => {
  it("shows the line and the reason under their words", async () => {
    const html = renderToString(await Versions({ post }));
    const at = (x: string) => html.indexOf(x);
    // the shared line says where to ask, and names no person (4qp)
    expect(MARKETING_AS_IT_WAS_LINE.en)
      .toContain("You can ask us about it in your chat.");
    expect(MARKETING_AS_IT_WAS_LINE.en).not.toContain("team");
    expect(at(MARKETING_AS_IT_WAS_LINE.en)).toBeGreaterThan(at("oat milk"));
    expect(at("The menu says plant milk."))
      .toBeGreaterThan(at(MARKETING_AS_IT_WAS_LINE.en));
    // not a new version: it is the one they had
    expect(html).not.toContain("isNew");
  });
});

describe("what a manager types as an answer", () => {
  const AT = "2026-12-20T06:00:00.000Z";
  const INTERNAL = "Internal: client is slow to pay, do not chase this one.";
  const view = (a: "client" | "operator", forClient?: string) =>
    JSON.stringify(buildFigures({ rows: [], startsOn: "2026-10-01",
      standings: [], marks: [], judgements: [], notes: [], titles: new Map(),
      rivals: [], days: new Map(), alarms: [{ client: "fixture",
        kind: "post-behind", subject: "s", raisedAt: AT, answerBy: AT,
        figures: "f", clientWords: "A post is behind.",
        owner: "account-manager", answer: { by: "account-manager", at: AT,
          kind: "action", words: INTERNAL,
          ...forClient ? { forClient } : {} } }] } as unknown as Loaded,
    a, "2026-12-20", AT, 30));

  it("never reaches the client; what is written for them does", () => {
    expect(view("client")).not.toContain("slow to pay");
    expect(view("client", "We are on it.")).toContain("We are on it.");
    expect(view("client", "We are on it.")).not.toContain("slow to pay");
    expect(view("operator")).toContain("slow to pay");
  });
});
