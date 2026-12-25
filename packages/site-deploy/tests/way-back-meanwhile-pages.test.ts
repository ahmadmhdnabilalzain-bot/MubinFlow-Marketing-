// Cloudflare Pages: a client who publishes while we go back keeps theirs
// live, and it is said.
import { describe, expect, it } from "vitest";
import type { Http } from "../src/http";
import { rollbackSite } from "../src/launch/rollback";
import { namesOf } from "../src/launch/names";
import type { LaunchState, Released } from "../src/launch/state";
import { fakeCloudflare } from "./fake-cloudflare";
import { CLIENT, opts } from "./kit";

const { project } = namesOf("demo-1", "live");
const API = "https://api.cloudflare.com/client/v4/accounts/theirs/pages";

async function world() {
  const cf = fakeCloudflare();
  await cf.http({ method: "POST", url: `${API}/projects`, headers: {},
    body: JSON.stringify({ name: project }) });
  const released = (words: string, stamp: string): Released => ({
    deployId: cf.byClient(project, words), stamp, fingerprint: stamp,
    url: "https://www.demo.example", at: "2026-12-23T00:00:00Z" });
  const previous = released("<html>OURS 1", "1");
  const state: LaunchState = { previous, live: released("<html>OURS 2", "2") };
  const kept = { state };
  const back = (http: Http) => rollbackSite({ options: opts(http),
    job: "demo-1", host: { client: CLIENT, accountId: "theirs",
      ref: "secret:site-host:abcd1234" }, state: kept.state,
    save: (s) => { kept.state = structuredClone(s); } });
  return { cf, kept, back, live: () => cf.projects.get(project)!.live };
}

describe("cloudflare: theirs lands as we go back", () => {
  it("is put back and said", async () => {
    const { cf, kept, back, live } = await world();
    let theirs = "";
    const out = await back(async (r) => {
      if (!theirs && r.url.endsWith("/rollback")) {
        theirs = cf.byClient(project, "<html>THEIRS");
      }
      return cf.http(r);
    });
    expect(out).toMatchObject({ ok: false, code: "theirs-live" });
    expect(live()).toBe(theirs);
    expect(kept.state.live).toBeUndefined();
    expect(kept.state.failed).toMatchObject({ code: "theirs-live" });
  });

  it("with nothing of theirs, the way back is made", async () => {
    const { cf, kept, back, live } = await world();
    const to = kept.state.previous!.deployId;
    expect(await back(cf.http)).toMatchObject({ ok: true });
    expect(live()).toBe(to);
    expect(kept.state.live?.deployId).toBe(to);
  });
});
