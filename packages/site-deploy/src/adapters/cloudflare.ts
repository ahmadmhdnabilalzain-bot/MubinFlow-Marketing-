// Cloudflare Pages through the v4 API and a zone- and project-scoped
// token. A preview deployment (branch `staging`) is staging; the
// production branch is live; rollback uses the deployment rollback
// call. A direct upload is four calls (pages-upload.ts), then the
// deployment with its manifest. [unverified] The shape was not read
// against a real account; the tests pin what this sends.
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, callJson, obj, str } from "../api";
import type { Http } from "../http";
import { uploadAssets } from "./pages-upload";

export type CloudflareOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.cloudflare.com/client/v4";

export function cloudflareAdapter(o: CloudflareOptions): HostAdapter {
  const acct = encodeURIComponent(o.facts["accountId"] ?? "");
  const proj = encodeURIComponent(o.facts["projectName"] ?? "");
  const auth = { authorization: `Bearer ${o.secret}` };
  const root = `${BASE}/accounts/${acct}/pages/projects/${proj}`;
  const get = async (url: string) => {
    const r = await callJson(o.http, { method: "GET", url, headers: auth });
    if (r["success"] !== true) throw new HostError("refused-by-host",
      "Cloudflare did not accept the request");
    return r;
  };
  const live = async () => {
    const result = obj((await get(root))["result"]);
    if (!("canonical_deployment" in result)) throw new HostError(
      "bad-answer", "Pages did not say which deployment is live");
    const d = obj(result["canonical_deployment"]);
    return { id: str(d["id"]), mark: str(obj(obj(d["deployment_trigger"])
      ["metadata"])["commit_message"]) };
  };
  const canonical = async () => (await live()).id;
  /** Production releases, newest first. */
  const releases = async () => arr((await get(
    `${root}/deployments?env=production`))["result"]).map(obj);
  const to = async (id: string) => obj((await callJson(o.http,
    { method: "POST", headers: auth,
      url: `${root}/deployments/${id}/rollback` }))["result"]);
  return {
    type: "cloudflare",
    async probe(): Promise<Probe> {
      const v = await get(`${BASE}/accounts/${acct}/tokens/verify`);
      if (str(obj(v["result"])["status"]) !== "active") {
        return { state: "failed", platform: "cloudflare", missing: [],
          broad: false, why: "the token is not active" };
      }
      await get(root);
      return { state: "ok", platform: "cloudflare", missing: [],
        broad: false };
    },
    async backup(): Promise<Backup> {
      // what serves production now, not the newest one made
      const { id: ref, mark } = await live();
      return { files: [], liveRef: ref,
        ...(mark ? { liveMark: mark } : {}), limits: ["Pages keeps every "
        + "deployment; the restore point is the deployment now live"],
      notes: [ref ? `deployment ${ref} is the restore point`
        : "no earlier deployment: this is a first launch"] };
    },
    async deploy(files, target, _created, mark, planned) {
      const jwt = str(obj((await get(`${root}/upload-token`))["result"])
        ["jwt"]);
      if (!jwt) throw new HostError("bad-answer", "no upload token");
      const form = await uploadAssets(o.http, jwt, files);
      form.set("branch", target === "live" ? "main" : "staging");
      if (mark) form.set("commit_message", mark);
      // Pages has no call that switches to an upload: this read is the
      // last thing before the one call that goes live
      if (target === "live" && planned !== undefined
        && await canonical() !== planned) throw new HostError(
        "refused-by-host", "another release went live since this one was "
        + "planned, so nothing was published over it");
      const r = await callJson(o.http, { method: "POST", headers: auth,
        url: `${root}/deployments`, body: form });
      const d = obj(r["result"]);
      if (!str(d["id"])) throw new HostError("bad-answer", "no id");
      return { id: str(d["id"]), target, url: str(d["url"]),
        created: files.map((f) => f.path) };
    },
    async rollback(r) {
      const back = r.backup.liveRef;
      if (!back) throw new HostError("refused-by-host", "a first launch has "
        + "no earlier deployment; the pre-launch backup is the baseline");
      // listed before the read, so nothing falls between the two
      const known = new Set((await releases()).map((d) => str(d["id"])));
      // only our own release is taken off production
      const now = await canonical();
      if (now === back) return;
      if (now !== r.deployed.id) throw new HostError("not-restored",
        `production serves ${now || "nothing we can name"}, which we did `
        + "not put there, so it was left alone", now ? [now] : []);
      const made = str((await to(back))["id"]);
      // one of theirs that appeared meanwhile stays the live one
      const theirs = (await releases()).map((d) => ({ id: str(d["id"]),
        mark: str(obj(obj(d["deployment_trigger"])["metadata"])
          ["commit_message"]) })).find((d) => !known.has(d.id)
        && d.id !== made && !(r.backup.mark && d.mark === r.backup.mark));
      if (!theirs) return;
      if (await canonical() !== theirs.id) await to(theirs.id);
      throw new HostError("theirs-live", `a release of yours (${theirs.id}) `
        + "went live as we went back, so it is live again and the way back "
        + "was not made", [theirs.id]);
    },
  };
}
