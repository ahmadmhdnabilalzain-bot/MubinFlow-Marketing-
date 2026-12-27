// Every setting the app reads from its environment: name, what it is for,
// whether it must be there, and what is off without it. Never a value.
// docs/deploy/settings.md is this list, written out; a test keeps them
// the same and finds a setting the code reads that is not here.

/** `always`: nothing starts without it. `production`: a host that must
 * have its tools (MARKETING_OUTSIDE_TOOLS=required, as the image sets)
 * takes no work without it. `optional`: a part is off. */
export type Need = "always" | "production" | "optional";
export type Setting = { name: string; what: string; need: Need;
  off: string };

type Row = [name: string, what: string, off: string];
const rows = (need: Need, list: Row[]): Setting[] => list.map(
  ([name, what, off]) => ({ name, what, need, off }));

const ALWAYS = rows("always", [
  ["DATABASE_URL", "address of the PostgreSQL database (or the variable "
    + "the configuration's database.urlEnv names)", "nothing runs"],
  ["MF_JOBS_ROOT", "folder of the jobs, where model calls are metered; "
    + "the image's start script sets /var/lib/marketing/jobs",
  "every chat turn is refused, and no maker or model door is connected"],
]);

const PRODUCTION = rows("production", [
  ["MARKETING_SECRETS_KEY", "master key that seals clients' tokens",
    "tokens stay in one process and are lost at a restart"],
  ["MARKETING_ORDERS_DIR", "folder of the order files (absolute path); "
    + "with staging on, the web app needs it too",
    "no website order moves; no reminder or close runs"],
]);

const HOST = rows("optional", [
  ["MARKETING_DISK_CLEAN", "`on` removes old temporary files of the job "
    + "folders", "the disk clean only reports what it would remove"],
  ["ELEVENLABS_API_KEY", "the ElevenLabs key; turns the weekly voice check "
    + "on", "the voice check is off"],
  ["MARKETING_HOST_CONFIG", "the host's configuration file (absolute)",
    "give the file as the command's argument instead"],
  ["MF_LOCKS_SERVING", "set by the host itself once it answers /health, "
    + "so no wait on a file's lock holds the process; not set by hand",
  "a lock wait sleeps, as in a one-off command"],
  ["MARKETING_APP_COMMAND", "command that runs the web app as a child; "
    + "use exactly `cd ../../apps/web && NODE_OPTIONS=\"$NODE_OPTIONS "
    + "--import=tsx\" exec node_modules/.bin/next start`",
    "no web pages are served, only /health and the clock"],
  ["MARKETING_RUNNER", "`off` keeps the runner out of `app`",
    "the runner runs"],
  ["MARKETING_WORKER", "`off` keeps the worker out of `app`",
    "the worker runs"],
  ["CLAUDE_CODE_OAUTH_TOKEN", "sign-in of the claude command every model "
    + "step spawns (or a sign-in kept in HOME)",
    "every model step fails unless HOME holds a sign-in"],
  ["MARKETING_OUTSIDE_TOOLS", "`required`: orders wait for missing tools",
    "a missing tool fails the step that needs it"],
  ["ARABIC_TOOLS_DIR", "folder of LanguageTool; the host starts it",
    "the host starts no LanguageTool"],
  ["ARABIC_TOOLS_PYTHON", "Python of the CAMeL tools",
    "the Arabic check uses python3, and fails without CAMeL"],
  ["CAMELTOOLS_DATA", "CAMeL's data folder", "CAMeL has no data"],
  ["LANGUAGETOOL_PORT", "port of LanguageTool on this machine", "8081"],
  ["ARABIC_CAMEL_AT_ONCE", "Arabic word checks run at once", "1"],
  ["LANGUAGETOOL_HEAP_MB", "memory limit of LanguageTool", "768 MB"],
  ["MARKETING_ZIPS_DIR", "folder of the delivery zips; the start script "
    + "sets /var/lib/marketing/zips", "no delivery can be filed or read"],
  ["MARKETING_BUILDS_DIR", "folder of the built sites; the start script "
    + "sets /var/lib/marketing/builds",
  "no live check and no zip delivery"],
  ["MARKETING_HOST_IP", "address a live site must point at",
    "no live check"],
  ["MARKETING_BRAND_DIR", "folder of the brand files for the makers",
    "the makers use each order's own"],
  ["MARKETING_MOTION_MAKER", "the motion maker to join",
    "motion is not offered"],
  ["MARKETING_SOCIAL", "`on` runs the social content order",
    "off. It replaces `MARKETING_SOCIAL_MODEL`, "
      + "which is no longer read"],
  ["MARKETING_SOCIAL_DIR", "folder of the social pictures",
    "social orders are not made"],
  ["MARKETING_SEARCH_OUT", "folder of the search order's reports",
    "search orders are not made"],
  ["MARKETING_SEARCH_CAP_USD", "cap of the search job's model calls", "1"],
  ["MARKETING_SEARCH_JOB", "job the search calls are metered under",
    "INT-search-orders"],
  ["MARKETING_ADS_CAP_USD", "cap of the ads maker's calls", "a default"],
  ["MARKETING_ADS_READ_CAP_USD", "cap of the ads reader's calls",
    "a default"],
  ["MARKETING_PRICES_FILE", "the price table",
    "the repository's own table is used"],
  ["MARKETING_WORKSPACE_LIMITS", "limits of the site workspace",
    "the defaults"],
  ["MARKETING_WRITING_METHODS", "writing methods switched on",
    "the defaults"],
  ["MARKETING_VIDEO_INFLIGHT", "video renders at once", "the default"],
  ["MARKETING_OWNER_REPLY_DAYS", "days the owner has to reply to support",
    "the default"],
  ["SUPPORT_FORWARD_TO", "where support entries are forwarded",
    "nothing is forwarded"],
  ["VAPID_PUBLIC_KEY", "web push key", "push is off"],
  ["VAPID_PRIVATE_KEY", "web push key", "push is off"],
  ["VAPID_SUBJECT", "web push contact (https or mailto)", "push is off"],
  ["MAIL_PROVIDER", "`microsoft` sends by Microsoft Graph",
    "the provider of MAIL_PROVIDER_URL is used"],
  ["MAIL_PROVIDER_URL", "https address mail is posted to",
    "mail stays queued"],
  ["MAIL_FROM", "who the client's mail is from", "mail stays queued"],
  ["MICROSOFT_MAIL_LINKED", "`yes` once the mailbox is linked",
    "Microsoft mail stays queued"],
  ["REFRAME_PYTHON", "Python with OpenCV", "no video reframe"],
  ["CAPTIONS_PYTHON", "Python with the captions packages", "no captions"],
  ["MARKETING_BPY_PYTHON", "Python with Blender's bpy", "no video final"],
  ["MUBINFLOW_BPY_PYTHON", "older name of MARKETING_BPY_PYTHON",
    "the newer name is read"],
  ["MARKETING_SITE_STAGING_ACCOUNT_ID",
    "our Cloudflare account that holds staging sites",
    "no site is staged or launched by code"],
  ["MARKETING_SITE_STAGING_TOKEN", "token of that account",
    "staging waits"],
  ["MARKETING_SITE_REVIEW_USER", "name of the private staging login",
    "staging waits"],
  ["MARKETING_SITE_REVIEW_PASS", "password of the private staging login",
    "staging waits"],
  ["MARKETING_SITE_MAIL_SENDING",
    "`on`: the owner lets live contact forms send",
    "a site with a form does not go live"],
  ["SITE_FORM_INBOX", "mailbox of a built site's contact form; with "
    + "staging on, the web app needs it as the runner has it",
    "a site with a form does not go live"],
  ["MARKETING_SITE_CHROMIUM", "Chromium of the site checks",
    "Playwright's own"],
  ["MARKETING_STUDIO_CHROMIUM", "Chromium of the studio",
    "Playwright's own"],
  ["CHROME_PATH", "Chromium that Lighthouse drives", "no vitals gate"],
  ["LIGHTHOUSE_BIN", "the Lighthouse command", "no vitals gate"],
  ["RERANK_PYTHON", "Python of the knowledge reranker",
    "searches keep word order only"],
  ["MARKETING_PAID_JOBS", "folder that records paid renders not yet "
    + "collected; on a disk that survives a restart",
    "a live host refuses paid renders"],
]);

const WEB = rows("optional", [
  ["MARKETING_HOST", "`prod` makes the web app use this host (set for "
    + "the child by `app`)", "the file host"],
  ["MARKETING_RUN_FOLDER", "run folder of the web app's file host",
    "not used on the production host"],
  ["MARKETING_SERVICE_FOLDER", "folder of the service's files",
    "the run folder"],
  ["MARKETING_REPO_ROOT", "where the repository is", "found from the app"],
  ["MF_REPO_ROOT", "the same, for asset rights", "found from the app"],
  ["APP_ORIGIN", "public address of the app, for links",
    "links point at localhost; no support link"],
  ["MARKETING_BASE_PATH", "path the app is served under", "/marketing"],
  ["NEXT_PUBLIC_BASE_PATH", "the same, fixed when the app is built",
    "/marketing"],
  ["SUPABASE_URL", "sign-in provider's address", "nobody can sign in"],
  ["SUPABASE_ANON_KEY", "sign-in provider's publishable key",
    "nobody can sign in"],
  ["MARKETING_OWNER_EMAILS", "who sees the owner pages", "nobody"],
  ["MARKETING_OPERATOR_EMAILS", "who sees the operator pages", "nobody"],
  ["MARKETING_OPERATOR_CLIENT", "the operator's own client id",
    "a default"],
  ["MARKETING_OPERATIONS_EMAIL", "invited to a client's host accounts",
    "no address is named to the client"],
  ["MARKETING_VERSION", "the code version that runs",
    "the host's commit is read; with none, only a client's answer lets a "
    + "stopped paid step try again"],
  ["MARKETING_OWNER_JOBS", "the owner's job list file", "the run folder"],
  ["MARKETING_PAYMENTS", "switches payments on", "no payment is taken"],
  ["MARKETING_PAY_HOLDER", "name the payments are taken in",
    "no checkout"],
  ["MARKETING_STRIPE_KEY_REF", "name of the Stripe key's secret",
    "no checkout"],
  ["MARKETING_STRIPE_WEBHOOK_REF", "name of the webhook's secret",
    "no payment is verified"],
  ["MARKETING_PAY_SECRET", "secret of the scripted payment (test)",
    "a test value"],
  ["MARKETING_SIGNUP", "`scripted` sign-up (test)", "the real one"],
  ["MARKETING_SIGNUP_DEMO_TIERS", "demo tiers (test)", "real tiers"],
  ["MARKETING_AUTH", "`scripted` sign-in, refused in production",
    "the real sign-in"],
  ["MARKETING_DEV_SIGNIN", "development sign-in, refused in production",
    "off"],
  ["MARKETING_CHAT", "`on` lets the agents hold the chats",
    "off. It replaces `MARKETING_CHAT_MODEL`, "
      + "which is no longer read"],
  ["MARKETING_CHAT_STANDIN", "stand-in chat (development)", "off"],
  ["MARKETING_CHAT_STANDIN_SECONDS", "stand-in reply delay (development)", "0"],
  ["MARKETING_CHAT_STANDIN_HANG", "stand-in hung turns (development)", "0"],
  ["MARKETING_SCENE_STANDIN", "stand-in scene (development)", "off"],
  ["MARKETING_ADS_FIXTURE", "recorded ads door, refused in production",
    "off"],
  ["MARKETING_OWNER_FIXTURE", "owner page fixture (development)", "off"],
  ["MARKETING_CONNECT", "`scripted` connections (test)", "the real ones"],
  ["MARKETING_LIMITS", "`memory` keeps rate limits and whom each upload "
    + "link was given to in one process",
  "both are kept in the database, for every process"],
  ["MARKETING_TRUSTED_HOPS", "proxies in front of the app", "none trusted"],
  ["MARKETING_STAGING_HOSTS", "hosts a private preview may live on",
    "no preview link is accepted"],
  ["MARKETING_PREVIEW_FOLDER", "folder of preview files", "no previews"],
  ["MARKETING_PREVIEW_KEY", "key that signs preview links", "no previews"],
  ["MARKETING_MODEL_FOLDER", "folder of 3D models shown", "none shown"],
  ["MARKETING_TUNE_FOLDER", "folder of tuning pages", "none shown"],
  ["MARKETING_SITE_HOST_IP", "address of the site host", "not named"],
  ["MARKETING_SITE_HOST_CNAME", "name of the site host", "not named"],
  ["MARKETING_INVOICE_CONTACT", "contact printed on invoices",
    "no contact line"],
  ["MARKETING_PUSH_FILE", "push devices file (file host)", "in memory"],
  ["MARKETING_HEALTH", "what the health page shows", "quiet"],
  ["MARKETING_MAINTENANCE_RETRY_SECONDS", "retry hint in maintenance",
    "a default"],
  ["MF_VISUAL_EVIDENCE", "where visual evidence is read", "a default"],
  ["HTTPS_PROXY", "outbound proxy of the web app's page reader",
    "pages are read directly"],
]);

export const SETTINGS: readonly Setting[] = [...ALWAYS, ...PRODUCTION,
  ...HOST, ...WEB];
