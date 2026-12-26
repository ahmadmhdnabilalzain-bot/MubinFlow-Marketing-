// What is ours is never sent to a client: a fenced block, raw data, a
// folder or file of the repository, a path of a machine, the id of a
// seat or the name of a tool. Words that only look alike pass: a client's
// own files, web addresses, "apps/websites", "24/12", "AED/month".
import { MARKETING_AGENTS } from "./marketing-org";
import { MARKETING_TOOLS } from "./marketing-tools";

const SHOWN = [/```|~~~/, /\{\s*"[^"\n]*"\s*:/, /^\s*\[\s*[{"]/];

/** The tools of the model sessions, beside the contract's own. */
const SESSION = ["knowledge_search", "web_search", "web_fetch",
  "read_page", "artifact_submit", "artifact_read", "task_update",
  "mf_locale", "mf_session", "page_view", "submit_guide", "web_open",
  "web_look", "web_find", "google_listing", "take_back"];

/** Seat ids and tool names no client writes: those of more than a word. */
const NAMES = [...SESSION, ...Object.keys(MARKETING_TOOLS),
  ...MARKETING_AGENTS.map((a) => a.id)].filter((n) => /[-_]/.test(n));

/** Is `name` in `text` as a word of its own. */
const named = (text: string, name: string) => new RegExp(
  `(?<![A-Za-z0-9_-])${name}(?![A-Za-z0-9_-])`).test(text);

const WEB = /^(https?:\/\/|www\.|[a-z0-9-]+(\.[a-z0-9-]+)+\/)/i;
const MACHINE = /(^|=)(\/(home|root|tmp|var)\/|[a-z]:\/)/i;
// our code and our records, by their endings and their names
const OUR_FILE = /(^|\/)([\w.-]+\.(mjs|cjs|ts|tsx|jsonl)|(order|held)\.json)$/i;
const FOLDERS = "(tools|packages|org|skills|apps|docs|jobs)";
// below a folder of ours: two names, one of our own, a file or a job
const BELOW = new RegExp(`(^|/)${FOLDERS}/(`
  + "[\\w.-]+/[\\w.-]+|[\\w.-]+\\.(mjs|ts|js|json|md|ya?ml)|"
  + "(lib|src|contract|marketing|runner|host-prod|web)(?![\\w-])|"
  + "(INT-|[A-Z]-\\d)[\\w-]*)");
const IS_AGENT = new RegExp(`(^|/)(skills|jobs)/(${
  MARKETING_AGENTS.map((a) => a.id).join("|")})(?![\\w-])`);

/** A path or file name of ours, or of the machine: never a web one. */
const ourPath = (token: string) => {
  const t = token.replace(/\\/g, "/").replace(/[.:!?،؟]+$/, "");
  return !WEB.test(t) && [MACHINE, OUR_FILE, BELOW, IS_AGENT]
    .some((r) => r.test(t));
};

/** True where `text` shows our workings; `tools` are the names the
 * writer had besides (only those no client would write count). */
export const marketingShowsInternals = (text: string,
  tools: readonly string[] = []) => SHOWN.some((r) => r.test(text))
  || [...NAMES, ...tools.filter((n) => n.includes("_"))]
    .some((n) => named(text, n))
  || (text.match(/[^\s"'()<>,;،]+/g) ?? []).some(ourPath);
