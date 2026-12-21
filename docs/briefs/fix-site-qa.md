ROLE: WORKER

# FIX-SITE-QA: a built website must work, not only look right

Goal: the website order's build step refuses a page that throws an
error or has a control a visitor cannot use. Today the build step
(`tools/lib/website-build-maker.mjs`) checks text, clipping, speed,
SEO and pictures, but never opens the page as a user would. The
reader in `packages/site-judge/src/browser.ts` already collects
`pageerror` and console errors; it is used only by proof scripts.

Build a free, automatic gate, `tools/lib/site-qa.mjs`, and call it
from the build step so its faults block the build exactly as
`clipFaults` does. In headless Chromium, at 390 px and 1440 px:

1. any uncaught page error or console error is a fault;
2. any request from the page (script, style, image, font, link
   target on the same site) that answers 4xx/5xx or fails is a fault;
3. every visible link, button, input and summary is checked: it has
   a size of at least 24 by 24 px, `elementFromPoint` at its centre
   returns it or its child (nothing covers it), and a click on it
   does not throw; links with `href="#"` or empty href are faults;
4. every form names an action or a handler the order supplies;
5. keyboard: Tab reaches every control in reading order and each
   shows a visible focus;
6. a small accessibility read: images have alt, controls have
   names, ids are unique, `lang` is set (reuse
   `packages/ui-library/src/audit.ts` if it fits).

Done when: a test (`tools/site-qa.test.mjs`) builds four small pages,
one per fault class (an error, a covered button, a dead link, a
broken image), and each is refused with a named fault, while a clean
page passes; the build step test shows the gate is called; a free
proof run on one existing built page from `lab/` (or a page the
website maker's own fixtures produce) is filed in
`docs/verification/site-qa.txt`. Use the Chromium at
/opt/pw-browsers/chromium-1243/chrome-linux64/chrome.

Rules: no paid model calls. Do not weaken any existing check or
threshold. Lines of at most 80 characters, files under about 300
lines, functions under about 30. British spelling.

Checks: `node --test tools/site-qa.test.mjs`, the website build
tests, `node tools/check-lines.mjs`.

Branch `claude/fix-site-qa`; push there only; no pull request.
Time limit 60 minutes. Report: files changed, test output, the
proof's findings.
