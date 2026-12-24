// A client who publishes between our read of what serves and our one
// call back: theirs is what stays live, and it is said.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere } from "../src";
import type { Http } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { goingBack, order, type Release } from "./mends-kit";
import { clientHost, HTACCESS } from "./switch-kit";

/** `act` happens once, just before the request `when` picks is sent. */
const before = (http: Http, when: (r: Parameters<Http>[0]) => boolean,
  act: () => void): Http => {
  let done = false;
  return async (r) => {
    if (!done && when(r)) { done = true; act(); }
    return http(r);
  };
};

describe.each(["netlify", "vercel"] as const)(
  "%s: theirs lands as we go back", (kind: Release) => {
    const world = async () => {
      const host = fakePlatform(kind, DOMAIN), o = order(kind);
      await goLiveElsewhere(o.input(host.http));
      return { host, o };
    };
    const racing = async (act: (h: ReturnType<typeof fakePlatform>) =>
      string) => {
      const { host, o } = await world();
      let id = "";
      const http = before(host.http, (r) => goingBack(kind, r),
        () => { id = act(host); });
      const out = await rollbackElsewhere(o.input(http));
      return { host, o, out, id };
    };

    it("a new release of theirs is put back and said", async () => {
      const { host, o, out, id } = await racing((h) =>
        h.byClient("<html>THEIR NEW"));
      expect(out).toMatchObject({ ok: false, code: "theirs-live" });
      expect(host.state.live).toBe(id);
      expect(o.kept.state.live).toBeUndefined();
      expect(o.kept.state.failed).toMatchObject({ code: "theirs-live" });
    });

    it("one they had held back and then chose is put back", async () => {
      const { host, out, id } = await racing((h) => {
        const kept = h.byClient("<html>THEIR KEPT", true);
        h.byClientChoice(kept);
        return kept;
      });
      expect(out).toMatchObject({ ok: false, code: "theirs-live" });
      expect(host.state.live).toBe(id);
    });
  });

describe("cpanel: their rules are replaced as we go back", () => {
  it.each([1, 2])("after %i publishes, theirs stays", async (times) => {
    const cp = await clientHost();
    cp.reset();
    const o = order("cpanel");
    for (let n = 0; n < times; n++) {
      expect(await goLiveElsewhere(o.input(cp.http, `v${n}`)))
        .toMatchObject({ ok: true });
    }
    const their = "# their new rules\n";
    const http = before(cp.http, (r) => r.body instanceof FormData
      && (r.body.get("file-0") as File | null)?.name === ".htmfnew",
    () => cp.put(HTACCESS, Buffer.from(their)));
    await rollbackElsewhere(o.input(http));
    expect(cp.disk.get(HTACCESS)?.toString()).toBe(their);
    expect(o.kept.state.live).toBeUndefined();
  });
});
