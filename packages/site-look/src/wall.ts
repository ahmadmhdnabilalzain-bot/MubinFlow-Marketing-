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
