// Where the client said their site is (LEDGER 5ei): the guide puts the
// section for that host first and keeps every other one. A host the
// guide has no section for gets "any other host" first; no answer
// changes nothing. Nothing is asked of them but these words.
import { GUIDE_PAGES } from "./zip-guide-pages";

/** The client's answers as filed on the job; each may be absent. */
export type GuideAnswer = { host?: string | undefined;
  hostedWith?: string | undefined; hasWebsite?: boolean | undefined };

const NAMED: readonly (readonly [RegExp, string])[] = [
  [/cloudflare/, "cloudflare-pages"], [/github/, "github-pages"],
  [/hostinger/, "hostinger"], [/netlify/, "netlify"],
  [/vercel/, "vercel"], [/cpanel/, "cpanel"],
  [/godaddy/, "godaddy"], [/namecheap/, "namecheap"],
  [/squarespace/, "squarespace"], [/porkbun/, "porkbun"],
  [/tasjeel|aeserver|\baeda\b|^\.ae\b/, "ae"]];

/** The host choices of the hosting question, to a section. */
const CHOICES: Record<string, string> = { cloudflare:
  "cloudflare-pages", godaddy: "godaddy", "uae-registrar": "ae",
cpanel: "cpanel" };

export type GuideHost =
  | { is: "none-yet" }
  | { is: "named"; name: string; known: boolean;
    /** Section ids, the client's own first. */
    first: readonly string[] };

const nameOf = (id: string, said: string) =>
  GUIDE_PAGES.find((p) => p.id === id)?.name ?? said;

/** A registrar's section says where the records are, not how to upload:
 * "any other host" follows it. */
const withUpload = (id: string) => GUIDE_PAGES.find((p) => p.id === id)
  ?.kind === "registrar" ? [id, "any"] : [id];

export function marketingGuideHost(a: GuideAnswer): GuideHost | null {
  if (a.host === "none-yet") return { is: "none-yet" };
  const said = a.hostedWith?.trim() ?? "";
  if (said) {
    const id = NAMED.find(([re]) => re.test(said.toLowerCase()))?.[1];
    return { is: "named", name: said, known: id !== undefined,
      first: id ? withUpload(id) : ["any"] };
  }
  const id = a.host ? CHOICES[a.host] : undefined;
  if (!id) return null;
  const name = a.host === "uae-registrar" ? ".ae"
    : a.host === "cloudflare" ? "Cloudflare" : nameOf(id, a.host ?? "");
  return { is: "named", name, known: true, first: withUpload(id) };
}
