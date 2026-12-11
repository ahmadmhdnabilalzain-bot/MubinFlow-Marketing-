// Protected staging (step 6): behind a password, never indexed, and
// proved so by reading it the way a visitor and a crawler would. A
// review login is not host access and is never the host token.
import { createHash } from "node:crypto";
import { type Answer, ok, refuse } from "./answer";
import { enc, str } from "./api";
import type { SiteFile } from "./adapter";
import { type Http, text } from "./http";

/** Files that put a file-based host's staging folder behind a Basic
 * password with noindex. `authFile` is the absolute path to the
 * password file on the host. */
export function protectedStagingFiles(
  user: string, pass: string, authFile: string,
): SiteFile[] {
  const sha = createHash("sha1").update(pass).digest("base64");
  const htaccess = [
    "AuthType Basic", 'AuthName "Review"', `AuthUserFile ${authFile}`,
    "Require valid-user",
    'Header set X-Robots-Tag "noindex, nofollow, noarchive"', ""].join("\n");
  return [{ path: ".htaccess", bytes: enc(htaccess) },
    { path: ".htpasswd", bytes: enc(`${user}:{SHA}${sha}\n`) },
    { path: "robots.txt", bytes: enc("User-agent: *\nDisallow: /\n") }];
}

export type StagingRead = {
  url: string; reviewAuth: string;
};

const NOINDEX = /<meta[^>]+name=["']robots["'][^>]*noindex/i;

/** Reads staging anonymously (must be refused) and with the review
 * login (must be served, with noindex). A page a visitor or a crawler
 * can reach is a stop. */
export async function checkStaging(
  http: Http, s: StagingRead,
): Promise<Answer<{ protectedBy: "password"; noindex: true }>> {
  const anon = await http({ method: "GET", url: s.url, headers: {} });
  if (anon.status !== 401 && anon.status !== 403) {
    return refuse("staging-reachable", "a visitor can reach the staging "
      + "copy (answer " + anon.status + "); it is not released until it "
      + "is behind a password", "retry");
  }
  const seen = await http({ method: "GET", url: s.url,
    headers: { authorization: s.reviewAuth } });
  if (seen.status !== 200) {
    return refuse("staging-unreadable", "the review login does not open "
      + "staging", "retry");
  }
  const hdr = str(seen.headers["x-robots-tag"]).toLowerCase();
  if (!hdr.includes("noindex") && !NOINDEX.test(text(seen))) {
    return refuse("staging-indexable", "staging does not say noindex; "
      + "add the header or the robots meta tag", "retry");
  }
  return ok({ protectedBy: "password" as const, noindex: true as const });
}

/** The mode of the two services staging must not touch live. */
export type TestModes = { payments: "test" | "live" | "none";
  mail: "test" | "live" | "none" };

export function testModesOk(m: TestModes): Answer {
  const live = [m.payments, m.mail].includes("live");
  return live ? refuse("staging-not-in-test-mode", "payment and email on "
    + "staging must be in test mode", "retry") : ok({});
}
