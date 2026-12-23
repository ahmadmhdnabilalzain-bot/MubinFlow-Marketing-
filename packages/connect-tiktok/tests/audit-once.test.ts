// A post TikTok may already have taken is not started a second time.
import { describe, expect, it } from "vitest";
import { at, fail, json } from "./kit";
import { CLIENT, mkPost, ready, server } from "./pkit";

const UNKNOWN = "outcome unknown: look at the account";
const INIT = /\/(video|content)\/init\/$/;
const lost = () => { throw new Error("socket closed"); };
const down = () => fail(500, "internal_error");
const garbled = () => json(200, "<html>");

describe.each([["no answer", lost], ["a 500", down],
  ["an unreadable answer", garbled]])("after %s", (_n, bad) => {
  it.each([["a pulled film", "short-video", "film.mp4"],
    ["a photo", "image", "a.jpg"]])("%s is not started again",
    async (_w, kind, file) => {
      let inits = 0;
      const srv = server();
      srv.handlers.unshift(at("POST", INIT, () => {
        inits += 1;
        return inits === 1 ? bad() : undefined;
      }));
      const x = await ready(srv);
      const go = () => x.r.connector.publish(x.w, CLIENT,
        { idempotencyKey: "audit-init-0001",
          post: mkPost(kind, [file], "x") } as never);
      expect(await go()).toMatchObject({ ok: false });
      expect(await go()).toMatchObject({ ok: false, message: UNKNOWN });
      expect(inits).toBe(1);
    });
});
