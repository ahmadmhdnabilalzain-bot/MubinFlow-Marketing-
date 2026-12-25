# Framework: instant navigation and passkey login

Verified: 2026-12-10

## When to use

A site with slow next-page loads that visitors reach by tapping, or a
store or portal with customer accounts and SMS or password logins.
Skip for a one-page site. Both are enhancements: the site must work
without them.

## Speculation rules (prerender)

Analytics, consent and the back button are in [navigation speed](
navigation-speed-and-field-data.md).

Chrome can load a likely next page in the background so that it opens
at once. A rule says which links, and an eagerness setting says when:
"conservative" acts on pointer or touch down, and "moderate" acts after
a 200 millisecond hover on desktop, or on pointer down; on mobile
Chrome uses viewport heuristics [S210].
1. Start with navigation links the data shows people use next (product
   to basket, service to booking). Done when the rule lists only
   those paths.
2. Use the safest setting first; widen only if the data shows gains.
   Prerendering costs bandwidth and server load, so Chrome advises
   prerendering only when the page is very likely to be opened [S210].
3. Never prerender pages that change state on load: logout, add to
   basket by link, one-time offers, payment pages.
4. Delay code that must wait for a real visit (analytics hits, ads,
   chat openers) until the page is activated; the browser fires the
   `prerenderingchange` event on activation, and search parameters
   such as UTMs matter for client-rendered pages [S210]. Done when a
   test visit shows one pageview per real visit in the tag
   assistant.
5. Measure with real-user data: page timings for prerendered against
   normal loads (the Chrome page has a measuring section [S210]). Keep
   or drop on the numbers.
6. Browsers that ignore the rules lose nothing; check the support
   table on the Chrome page before promising a client the effect.

## Passkeys

Passkeys replace passwords for sign-in [S211]. The key stays on the
person's device and is unlocked by the device lock, so no SMS code is
needed and no password can leak [judgment].
- Where: customer accounts, loyalty portals, staff tools for clients.
  Not for a site with no login.
- Registration: offer after a normal sign-in or order, "use Face ID,
  fingerprint or PIN next time"; keep the password or email-link route
  as a fallback during the change [S211] [judgment].
- Sign-in: offer the passkey through the form's autofill so it shows
  on the username field [S211].
- Done when a test account registers on iOS and Android, signs in with
  autofill, and recovers access if the phone is lost.
- Client reason: fewer SMS one-time codes to pay for and fewer failed
  logins at checkout. Measure sign-in completion before and after
  [judgment].

## Failure modes

- Prerendering a page with a side effect; double counts or emails.
- Passkey as the only route, locking out someone with a new phone.
- Claiming a speed gain from a lab test; use field data.

## Choosing

- **Prerender, prefetch or neither**: prerender a next page only when
  field data shows most visits go there (product to basket); prefetch
  (fetch the document, run nothing) when the path is likely but the page
  has scripts with side effects; neither for a page that is one visit
  in ten, because bandwidth and server load are paid for nothing [S210].
- **Eagerness**: "conservative" for a client on a metered host or a
  heavy page; "moderate" for a catalogue with clear hover paths on
  desktop. Do not start at the widest setting.
- **Passkey first, or email link first**: passkey after a first normal
  sign-in for a shop with repeat buyers; email link for a low-frequency
  portal where people forget they set one up. SMS one-time codes only
  as a last fallback [S211][judgment].
- **Does not fit**: a one-page site, a site with no login, or a build on
  a platform that blocks custom head scripts. Say so rather than add a
  plugin that fakes it.
- **Trap**: counting prerendered loads as visits. A test visit must
  show one pageview per real visit before the data is trusted.