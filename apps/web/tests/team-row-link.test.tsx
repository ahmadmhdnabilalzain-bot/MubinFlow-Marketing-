// A matter about a waiting row leads to that row's own answers, and is
// never marked done.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Item } from "../src/components/team/item";

vi.mock("../src/app/team/queue/actions", () => ({ move: async () => {} }));

const item = (id: string, kind: string) => ({ id, kind, client: "c1",
  at: "2026-12-20T09:00:00.000Z", state: "open", reasons: [], log: [] });
const html = (i: object) => renderToStaticMarkup(<Item i={i as never}
  me={{ id: "u1", name: "u", owner: false }} lang="en" from="list" />);

describe("a team matter about a row", () => {
  it.each([["c1/row-waits/talk-held/run o-9/build x", "row-waits"],
    ["c1/reply-waits/run o-9/build x", "reply-waits"],
    ["c1/tried-three-times/run o-9/build x", "tried-three-times"]])(
    "%s links to the row and offers no done", (id, kind) => {
      const out = html(item(id, kind));
      expect(out).toContain(`href="/team/queue#row-${
        encodeURIComponent("run o-9/build x")}"`);
      expect(out).not.toContain('value="done"');
    });

  it("leaves any other matter its done", () => {
    expect(html(item("c1/triage/x", "triage"))).toContain('value="done"');
  });
});
