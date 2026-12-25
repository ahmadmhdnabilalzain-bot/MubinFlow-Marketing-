// A page behind a sign-in is refused, never worked around: no account
// is made, nothing is typed, no other address is tried. The look says
// so, in words the agent can write down as what it did not see.
import type { Page } from "playwright-core";
import { readSignIn } from "./measure";

const LOGIN = new RegExp("(^|/)(log-?in|sign-?in|signin|sso|auth|authwall|"
  + "accounts/login|account/login|session/new|wp-login\\.php)(/|$|\\.)", "i");

/** What to tell the agent when a page is behind a sign-in. */
export const WALL_WORDS = "write \"not seen: behind a sign-in\" for this "
  + "page; do not look for a way round it";

/** Why the page is behind a sign-in, or null if it is not. */
export async function signInWall(page: Page, status: number,
  asked: string): Promise<string | null> {
  if (status === 401 || status === 403) return `the page answered ${status}`;
  const here = new URL(page.url()).pathname;
  if (LOGIN.test(here) && !LOGIN.test(new URL(asked).pathname)) {
    return "the page sent the look to a sign-in page";
  }
  const s = await page.evaluate(readSignIn).catch(() => null);
  if (s?.password && (s.dialog || s.words < 250)) {
    return "the page shows a sign-in form" + (s.dialog
      ? " over its content" : " and little else");
  }
  return null;
}

const CHALLENGE = new RegExp("just a moment|verify (that )?you are (a )?"
  + "human|are you a robot|attention required|access denied|checking "
  + "your browser", "i");

/** A bot check shown in place of the page, or null. */
export async function botCheck(page: Page) {
  const seen = await page.evaluate(() => ({ title: document.title,
    words: (document.body?.innerText ?? "").slice(0, 600) }));
  return CHALLENGE.test(seen.title) || (seen.words.length < 300
    && CHALLENGE.test(seen.words))
    ? "a bot check, not the page: not read" : null;
}

/** Why the page is no reading of the site: an error answer or a bot
 * check; null when it is one. */
export async function unread(page: Page, status: number) {
  return status < 200 || status >= 300
    ? `the page answered ${status}: not read` : botCheck(page);
}
