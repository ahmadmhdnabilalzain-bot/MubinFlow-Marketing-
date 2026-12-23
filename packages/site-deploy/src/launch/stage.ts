// Staging first: the exact build on a private address of our account,
// never indexed, with the same checks the live address gets. The form
// there drops what it takes (preview), so nothing is mailed.
import { cloudflareAdapter } from "../adapters/cloudflare";
import type { Answer } from "../answer";
import { ok } from "../answer";
import { authorised, scrub } from "../credential";
import type { Http } from "../http";
import { fingerprintOf } from "../release";
import { checkStaging } from "../staging";
import { account, bindForm, ensureProject } from "./account";
import { formChecks, formOf, pageChecks } from "./checks";
import { missingSettings, namesOf, senderOf, STAGING_SETTINGS }
  from "./names";
import { basicAuth, forPages } from "./pages-worker";
import { putForm, stop, type Site, type Staged, type Tools }
  from "./state";

export type StageInput = { http: Http; site: Site; tools: Tools;
  stamp: string; env: Record<string, string | undefined> };

async function upload(i: StageInput, token: string, accountId: string,
  review: { user: string; pass: string }) {
  const http = authorised(i.http, token);
  const names = namesOf(i.site.job, "staging");
  const a = account(http, accountId);
  const host = await ensureProject(a, names.project);
  if (i.site.config) {
    await putForm({ http, accountId, names, config: i.site.config,
      code: await i.tools.bundle(i.site.config), stage: "preview",
      inbox: "preview@site.invalid", mailFrom: senderOf("site.invalid") });
    await bindForm(a, names.project, names.script);
  }
  await cloudflareAdapter({ http: i.http, secret: token,
    facts: { accountId, projectName: names.project } })
    .deploy(forPages(i.site.files, review), "live");
  return `https://${host}`;
}

async function faultsOf(i: StageInput, base: string, login: string) {
  const gate = await checkStaging(i.http, { url: `${base}/`,
    reviewAuth: login });
  if (!gate.ok) return [gate.message];
  const read = { base, files: i.site.files, login };
  const form = formOf(i.site.config);
  return [...await pageChecks(i.http, read),
    ...(form ? await formChecks(i.http, read, form, i.tools.random())
      : [])];
}

export async function stageSite(i: StageInput):
  Promise<Answer<{ staged: Staged }>> {
  const missing = missingSettings(i.env, STAGING_SETTINGS);
  if (missing.length) return stop("not-connected",
    `staging waits for the settings ${missing.join(", ")}`, "triage");
  const [accountId, token, user, pass] = STAGING_SETTINGS
    .map((n) => i.env[n]!) as [string, string, string, string];
  try {
    const url = await upload(i, token, accountId, { user, pass });
    const bad = await faultsOf(i, url, basicAuth(user, pass));
    if (bad.length) return stop("staging-failed", bad.join("; "));
    return ok({ staged: { fingerprint: fingerprintOf(i.site.files,
      i.site.config),
      stamp: i.stamp, url, at: new Date(i.tools.now()).toISOString() } });
  } catch (e) {
    return stop("host-error", scrub((e as Error).message, token));
  }
}
