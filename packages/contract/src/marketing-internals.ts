// Words that show our own workings are never sent to a client: a fenced
// block, raw data, the name of a tool or the path of a file of ours. An
// honest "apps/websites" or "jobs/careers page", and a web address, pass.
import { MARKETING_TOOLS } from "./marketing-tools";

const SHOWN = [/```/, /\{\s*"[^"\n]*"\s*:/, /^\s*\[\s*[{"]/];

/** The tools of the model sessions, beside the contract's own. */
const SESSION = ["knowledge_search", "web_search", "web_fetch",
  "read_page", "artifact_submit", "artifact_read", "task_update",
  "mf_locale", "mf_session", "page_view", "submit_guide", "web_open",
  "web_look", "web_find", "google_listing"];
const NAMES = [...SESSION, ...Object.keys(MARKETING_TOOLS)]
  .filter((n) => n.includes("_"));

const WEB = /^(https?:\/\/|www\.|[a-z0-9-]+(\.[a-z0-9-]+)+\/)/i;
const MACHINE = /^(\/(home|root|tmp)\/|[a-z]:\/)/i;
const FILE = /\/[\w.-]*\.(mjs|cjs|js|ts|tsx|json|md|yaml|yml|sh|py)$/i;
const OURS = /(^|\/)(tools|packages|org|skills|apps|docs|jobs)(\/[\w.-]+){2}/;

/** A path of a file of ours, or of the machine: never a web address. */
const ourPath = (token: string) => {
  const t = token.replace(/\\/g, "/").replace(/[.:!?]+$/, "");
  return !WEB.test(t) && (MACHINE.test(t) || FILE.test(t) || OURS.test(t));
};

/** True where `text` shows our workings; `tools` are the names the
 * writer had besides (only those no client would write count). */
export const marketingShowsInternals = (text: string,
  tools: readonly string[] = []) => SHOWN.some((r) => r.test(text))
  || [...NAMES, ...tools.filter((n) => n.includes("_"))]
    .some((n) => text.includes(n))
  || (text.match(/[^\s"'()<>,;]+/g) ?? []).some(ourPath);
