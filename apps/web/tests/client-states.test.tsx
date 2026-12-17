// LEDGER 4nt: loading, empty and error states are designed screens,
// not afterthoughts. The client side has a loading screen, an error
// screen and a not-found page, and each empty state names what comes
// next; the messages exist in English and Arabic.
import { existsSync } from "node:fs";
import { prerender } from "react-dom/static";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Empty } from "../src/components/states/empty";
import { PageSkeleton } from "../src/components/states/skeleton";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const html = async (el: React.ReactElement) => {
  const { prelude } = await prerender(el);
  return new Response(prelude).text();
};

describe("states of the client app", () => {
  it.each(["src/app/client/loading.tsx", "src/app/client/error.tsx",
    "src/app/not-found.tsx"])("%s exists", (f) => {
    expect(existsSync(f)).toBe(true);
  });
  it("an empty state has a title, a lead and a test id", async () => {
    const h = await html(<Empty Icon={Inbox} title="Nothing yet"
      lead="It shows here." testId="x" />);
    expect(h).toContain('data-testid="x"');
    expect(h).toContain("Nothing yet");
    expect(h).toContain("It shows here.");
  });
  it("a skeleton is announced once and hides its blocks", async () => {
    const h = await html(<PageSkeleton label="Loading" rows={2} />);
    expect(h).toContain('role="status"');
    expect(h.match(/Loading/g)).toHaveLength(1);
    expect(h).toContain('aria-hidden="true"');
  });
  it.each([["en", en], ["ar", ar]] as const)("%s words exist", (_, m) => {
    for (const k of ["loading"] as const) expect(m.states[k]).toBeTruthy();
    for (const k of ["title", "lead", "again", "ref"] as const) {
      expect(m.states.problem[k]).toBeTruthy();
    }
    for (const k of ["title", "lead", "home"] as const) {
      expect(m.states.missing[k]).toBeTruthy();
    }
    expect(m.me.orders.noneLead).toBeTruthy();
    expect(m.me.waiting.nothingLead).toBeTruthy();
  });
});
