import { describe, expect, it } from "vitest";
import { gtmRead } from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const P = { account: "11", container: "22", workspace: "3" };
const tag = { tagId: "5", name: "GA4 config", type: "gaawc", paused:
  false, firingTriggerId: ["2147479553"], parameter: [{ key:
    "measurementId", value: "G-TEST", type: "template" }],
tagFiringOption: "oncePerEvent", fingerprint: "secret-ish" };

describe("tag manager reads", () => {
  it("lists tags, following the page token", async () => {
    const { run, s } = await oauthRig();
    const x = run((r: any) => r.url.includes("/tags")
      ? r.url.includes("pageToken=p2") ? json(200, { tag: [{ ...tag,
        tagId: "6" }] }) : json(200, { tag: [tag],
        nextPageToken: "p2" }) : undefined);
    const r: any = await gtmRead(x.options).tags("c", P);
    expect(r.items.map((t: any) => t.id)).toEqual(["5", "6"]);
    expect(r.items[0]).toMatchObject({ name: "GA4 config", type: "gaawc",
      firingTriggerIds: ["2147479553"], parameters: [{ key:
        "measurementId", value: "G-TEST" }] });
    expect(JSON.stringify(r)).not.toContain("secret-ish");
    const q = apiCalls(x.seen);
    expect(q[0]!.url).toBe("https://tagmanager.googleapis.com/"
      + "tagmanager/v2/accounts/11/containers/22/workspaces/3/tags");
    expect(q[0]!.method).toBe("GET");
    expect(q[0]!.headers.authorization).toBe(`Bearer ${s.access}`);
    expect(x.seen[0]!.body).toContain("tagmanager.readonly");
    expect(r.notRead).toEqual([]);
  });
  it("says when there were more pages than asked for", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.includes("/triggers") ? json(200, {
      trigger: [{ triggerId: "9", name: "All pages", type: "pageview",
        filter: [{ type: "contains", parameter: [{ key: "arg0",
          value: "{{Page URL}}" }] }] }], nextPageToken: "more" })
      : undefined);
    const r: any = await gtmRead(x.options).triggers("c", P);
    expect(r.items[0]).toMatchObject({ name: "All pages", filters: [{
      type: "contains" }] });
    expect(apiCalls(x.seen)).toHaveLength(5);
    expect(r.notRead[0].what).toBe("later pages");
  });
  it("lists accounts, containers, workspaces and versions", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.endsWith("/accounts") ? json(200, {
      account: [{ accountId: "11", name: "Shop" }] })
      : r.url.endsWith("/containers") ? json(200, { container: [{
        containerId: "22", name: "Web", publicId: "GTM-TEST",
        usageContext: ["web"] }] })
        : r.url.endsWith("/workspaces") ? json(200, { workspace: [{
          workspaceId: "3", name: "Default Workspace" }] })
          : r.url.endsWith("/version_headers") ? json(200, {
            containerVersionHeader: [{ containerVersionId: "4",
              name: "v4", numTags: "3", numTriggers: "2",
              numVariables: "1" }] }) : undefined);
    const g = gtmRead(x.options);
    expect(((await g.accounts("c")) as any).items[0].name).toBe("Shop");
    expect(((await g.containers("c", P)) as any).items[0].publicId)
      .toBe("GTM-TEST");
    expect(((await g.workspaces("c", P)) as any).items[0].id).toBe("3");
    expect(((await g.versions("c", P)) as any).items[0]).toMatchObject({
      id: "4", tags: "3" });
  });
  it("reads the live version", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.endsWith("/versions:live")
      ? json(200, { containerVersionId: "4", name: "v4", tag: [tag],
        trigger: [], variable: [{ variableId: "1", name: "Page URL",
          type: "u" }] }) : undefined);
    const r: any = await gtmRead(x.options).version("c",
      { ...P, version: "live" });
    expect(r.version).toMatchObject({ live: true, id: "4" });
    expect(r.version.tags).toHaveLength(1);
    expect(r.version.variables[0].name).toBe("Page URL");
  });
  it("refuses a path that is not numbers, and makes no write", async () => {
    const { run } = await oauthRig();
    const x = run(() => undefined);
    const g = gtmRead(x.options);
    expect(((await g.tags("c", { ...P, workspace: "../x" })) as any).code)
      .toBe("invalid-input");
    expect(x.seen).toHaveLength(0);
  });
});
