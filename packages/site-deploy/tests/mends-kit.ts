// What the tests of the launch's mends share: an order that keeps its
// state between runs, a fault on one address, and a process that stops.
import type { ElsewhereInput } from "../src";
import type { Http, HttpRequest } from "../src/http";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { DOMAIN, inputOf, siteOf, type Kind } from "./launch-kit";

export type Release = "netlify" | "vercel";
export const failing = { status: 500, headers: {}, body: new Uint8Array() };

/** The one call that makes our release live. */
export const goingLive = (kind: Release, r: HttpRequest) =>
  kind === "netlify" ? r.url.includes("/restore")
    : String(r.body).includes("deploymentId");
/** The one call that goes back to what was there before the first. */
export const goingBack = (kind: Release, r: HttpRequest) =>
  r.url.includes(kind === "netlify" ? "/old/restore" : "/rollback/old");
/** A read of the live inner page. */
export const innerPage = (r: HttpRequest) => {
  const u = new URL(r.url);
  return u.hostname === DOMAIN && u.pathname === "/en/";
};

export const failsWhen = (http: Http, when: (r: HttpRequest) => boolean):
  Http => async (r) => when(r) ? failing : http(r);

export function order(kind: Kind) {
  const backups = memoryBackups();
  const kept = { state: {} as LaunchState };
  /** One run of the order step, on what the last one saved. */
  const input = (http: Http, title = "Demo"): ElsewhereInput => {
    const i = inputOf(kind, http, { files: siteOf(title), backups,
      state: structuredClone(kept.state) });
    return { ...i, save: (s) => { kept.state = structuredClone(s); } };
  };
  /** A run whose process stops as soon as `when` holds after a call:
   * nothing is called or written down after it. */
  const stops = (http: Http, when: (r: HttpRequest) => boolean,
    title = "Demo"): ElsewhereInput => {
    let dead = false;
    const i = input(async (r) => {
      if (dead) throw new Error("stopped");
      const res = await http(r);
      if (when(r)) { dead = true; throw new Error("stopped"); }
      return res;
    }, title);
    return { ...i, save: (s) => { if (!dead) i.save(s); },
      backups: { get: backups.get, put: async (c, k, b) => {
        if (!dead) await backups.put(c, k, b);
      } } };
  };
  return { input, stops, kept };
}
