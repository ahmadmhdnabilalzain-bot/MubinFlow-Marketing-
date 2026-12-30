// The operator's figures view shows the words noted on an unanswered row
// and what it still needs; a client's view shows neither.
import { renderToStaticMarkup } from "react-dom/server";
import { createTranslator } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { AlarmsView } from "../src/components/client/figures-more";
import messages from "../src/messages/en.json";

vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async (namespace: any) =>
    createTranslator({ locale: "en", messages, namespace }) }));

const card = { kind: "talk-held", subject: "run o/x", open: true,
  raisedAt: "2026-12-20T09:00:00.000Z", answerBy: "2026-12-21T09:00:00.000Z",
  words: "A matter of yours waits.", escalated: false,
  needs: "go-on" as const, noted: [{ by: "account-manager",
    at: "2026-12-20T10:00:00.000Z", words: "Spoke to them." }] };

const html = async (operator: boolean) => renderToStaticMarkup(
  await AlarmsView({ alarms: [card] as never, operator }));

describe("noted words on the figures page", () => {
  it("shows the operator who, when, the words and what is needed",
    async () => {
      const out = await html(true);
      for (const s of ["Spoke to them.", "Account manager",
        "Still needs: a go on, which buys one more run",
        "A matter waiting on our team"]) expect(out).toContain(s);
    });

  it("shows a client neither", async () => {
    const out = await html(false);
    expect(out).not.toContain("Spoke to them.");
    expect(out).not.toContain("Still needs");
  });
});
