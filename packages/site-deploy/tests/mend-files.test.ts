// On a host of files: the same, where the one thing written is our block.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere }
  from "../src";
import type { HttpRequest } from "../src/http";
import { failsWhen, innerPage, order } from "./mends-kit";
import { clientHost, HTACCESS, theirs, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());
beforeEach(() => cp.reset());

const rules = () => cp.disk.get(HTACCESS)?.toString() ?? "";
const switched = (_r: HttpRequest) => rules().includes("# BEGIN MubinFlow");

describe("cPanel", () => {
  it("a run stopped just after go-live, inner page at fault: taken out",
    async () => {
      const o = order("cpanel"), was = theirs(cp);
      const http = failsWhen(cp.http, innerPage);
      await goLiveElsewhere(o.stops(http, switched))
        .catch(() => undefined);
      expect(rules()).toContain("# BEGIN MubinFlow");
      expect(await settleElsewhere(o.input(http)))
        .toMatchObject({ code: "put-back" });
      expect(rules()).not.toContain("# BEGIN MubinFlow");
      expect(theirs(cp)).toBe(was);
      expect(o.kept.state.live).toBeUndefined();
      expect(o.kept.state.switch?.unproved).toBeUndefined();
    });

  it("a way back stopped with our block out: the next one finishes",
    async () => {
      const o = order("cpanel"), was = theirs(cp);
      await goLiveElsewhere(o.input(cp.http));
      await rollbackElsewhere(o.stops(cp.http, (r) => !switched(r)))
        .catch(() => undefined);
      expect(rules()).not.toContain("# BEGIN MubinFlow");
      expect(o.kept.state.live).toBeDefined();
      expect(await rollbackElsewhere(o.input(cp.http)))
        .toMatchObject({ ok: true });
      expect(o.kept.state.live).toBeUndefined();
      expect(theirs(cp)).toBe(was);
    });

  it("a launch recorded with nothing to go back by is left as it is",
    async () => {
      const o = order("cpanel");
      await goLiveElsewhere(o.input(cp.http));
      const { place: _p, switch: _s, ...old } = o.kept.state;
      o.kept.state = old;
      const live = old.live, file = rules(), writes = cp.state.writes;
      expect(await rollbackElsewhere(o.input(cp.http)))
        .toMatchObject({ ok: false, code: "unmatched-release" });
      expect(o.kept.state.live).toEqual(live);
      expect(rules()).toBe(file);
      expect(cp.state.writes).toBe(writes);
    });

  it("an unread switch recorded without its checks is not called live",
    async () => {
      const o = order("cpanel"), was = theirs(cp);
      await goLiveElsewhere(o.stops(cp.http, switched))
        .catch(() => undefined);
      const { checks: _c, forms: _f, ...old } = o.kept.state.switch!;
      o.kept.state = { ...o.kept.state, switch: old };
      expect(await settleElsewhere(o.input(cp.http)))
        .toMatchObject({ code: "put-back" });
      expect(o.kept.state.live).toBeUndefined();
      expect(theirs(cp)).toBe(was);
      expect(await rollbackElsewhere(o.input(cp.http)))
        .toMatchObject({ ok: false, code: "nothing-to-roll-back" });
    });

  it("a failed build is not put up by itself after a way back",
    async () => {
      const o = order("cpanel"), was = theirs(cp);
      await goLiveElsewhere(o.input(cp.http));
      cp.state.stale = true;
      expect(await goLiveElsewhere(o.input(cp.http, "Two")))
        .toMatchObject({ ok: false });
      cp.state.stale = false;
      expect(await rollbackElsewhere(o.input(cp.http)))
        .toMatchObject({ ok: true });
      expect(await goLiveElsewhere(o.input(cp.http, "Two")))
        .toMatchObject({ ok: false, code: "held" });
      expect(theirs(cp)).toBe(was);
      expect(rules()).not.toContain("# BEGIN MubinFlow");
    });
});
