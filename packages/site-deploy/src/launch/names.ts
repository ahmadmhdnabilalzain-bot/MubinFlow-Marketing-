// What a launch makes, by name, and the settings it needs, by name
// only. Staging stands on our account; live on the client's.
export type Stage = "staging" | "live";
export type Names = { project: string; script: string; database: string;
  keys: string };

export function namesOf(job: string, stage: Stage): Names {
  const slug = job.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "").slice(0, 40);
  const project = stage === "live" ? `mf-${slug}` : `mf-staging-${slug}`;
  return { project, script: `${project}-form`,
    database: `${project}-form`, keys: `${project}-form` };
}

export const STAGING_SETTINGS = ["MARKETING_SITE_STAGING_ACCOUNT_ID",
  "MARKETING_SITE_STAGING_TOKEN", "MARKETING_SITE_REVIEW_USER",
  "MARKETING_SITE_REVIEW_PASS"] as const;
export const SENDING = "MARKETING_SITE_MAIL_SENDING";

type Env = Record<string, string | undefined>;
export const missingSettings = (env: Env, names: readonly string[]) =>
  names.filter((n) => !env[n]);

/** The sender: a subdomain kept for sending, never the domain whose
 * mail records the client already has. */
export const senderOf = (domain: string) =>
  `website@send.${domain.replace(/^www\./, "")}`;

export type PlanInput = { job: string; hasForm: boolean; env: Env;
  domain?: string | undefined; access?: boolean; inbox?: boolean };

const resources = (n: Names, form: boolean) => [`Pages project ${n.project}`,
  ...(form ? [`Worker script ${n.script}`, `D1 database ${n.database}`,
    `KV namespace ${n.keys}`, "tables counts, seen, beat, held",
    "hourly job"] : [])];

/** The dry run: what would be created, and what is missing. */
export function planLaunch(i: PlanInput): string[] {
  const live = namesOf(i.job, "live");
  const missing = [...missingSettings(i.env, STAGING_SETTINGS),
    ...(i.access ? [] : ["the client's Cloudflare access (secure form)"]),
    ...(i.domain ? [] : ["the client's domain (hosting answer)"]),
    ...(i.hasForm && !i.inbox ? ["SITE_FORM_INBOX"] : []),
    ...(i.hasForm && i.env[SENDING] !== "on" ? [`${SENDING} (owner)`] : [])];
  return ["staging, on our account:",
    ...resources(namesOf(i.job, "staging"), i.hasForm),
    "live, on the client's account:", ...resources(live, i.hasForm),
    ...(i.domain ? [`custom domain for ${i.domain}`,
      ...(i.hasForm ? [`mail sender ${senderOf(i.domain)}`] : [])] : []),
    ...(missing.length ? ["missing:", ...missing] : ["nothing is missing"])];
}
