// "Already live" is only answered after the host is read again.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere } from "../src";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { order } from "./mends-kit";
import { clientHost, HTACCESS } from "./switch-kit";

describe.each(["netlify", "vercel", "cpanel"] as const)(
  "%s: asked again for the build on record", (kind) => {
    const world = async () => {
      const cp = kind === "cpanel" ? await clientHost() : undefined;
      cp?.reset();
      const host = cp ?? fakePlatform(kind as "netlify", DOMAIN);
      const o = order(kind);
      expect(await goLiveElsewhere(o.input(host.http)))
        .toMatchObject({ ok: true });
      /** The client puts their own site back, outside our flow. */
      const theirs = () => {
        if (cp) cp.put(HTACCESS, Buffer.from("# theirs\n"));
        else (host as ReturnType<typeof fakePlatform>)
          .byClient("<html>THEIRS");
      };
      return { host, o, theirs };
    };

    it("is already live while the host shows ours", async () => {
      const { host, o } = await world();
      expect(await goLiveElsewhere(o.input(host.http)))
        .toMatchObject({ ok: true, already: true });
    });

    it("is not, once theirs serves, and it is said", async () => {
      const { host, o, theirs } = await world();
      theirs();
      expect(await goLiveElsewhere(o.input(host.http)))
        .toMatchObject({ ok: false, code: "theirs-live" });
      expect(o.kept.state.live).toBeUndefined();
      expect(o.kept.state.failed).toMatchObject({ code: "theirs-live" });
    });
  });
