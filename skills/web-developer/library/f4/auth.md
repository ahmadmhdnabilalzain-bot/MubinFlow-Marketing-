# Authentication and user accounts

Verified: 2026-12-13 (OWASP, NIST, RFC 9700, MDN, UAE PASS pages read;
scrypt timed here).

Use when: a site needs sign-in (a customer area, bookings, members, an editor
login), a social or UAE PASS login, passkeys, or a review of how a build handles
sessions. Not for: CMS roles inside a platform (use the platform), consent (see
[consent and data layer](../../frameworks/consent-and-data-layer.md)).

Map: whether to build from "Do not build it"; passwords from
"Passwords"; sessions from "Sessions"; OAuth from "OAuth and OpenID";
passkeys from "Passkeys"; UAE PASS from "UAE PASS"; account screens
from "Account screens"; the choice from "Choosing".

## Do not build it

- Rule: use the platform's login (Shopify customer accounts, WordPress
  users), a managed provider, or a maintained library. A hand-built
  login is the most common source of account takeover in small
  builds. [judgment]
- Build your own only when the three conditions hold: no platform
  login fits, the client accepts the on-call duty, and an independent
  security review by a second agent passes it.

## Passwords

- Rule: store a password only as a slow, salted hash. OWASP names
  Argon2id, scrypt, bcrypt or PBKDF2 and rejects fast hashes such as
  SHA-256.
  Minimum Argon2id setting: 19 MiB memory, 2 iterations, 1 degree of
  parallelism. [S5450]
- Length: NIST requires at least 15 characters when the password is the
  only factor, allows shorter (at least 8) with a second factor, and
  says a verifier should allow at least 64 characters. [S5451]
  OWASP repeats the same 8 and 15 thresholds. [S5448]
- Do not force composition rules or periodic changes; check a new
  password against a list of breached passwords instead. [S5451]
- Error messages: reply the same way whether or not the account
  exists, on login, reset and sign-up, so attackers cannot list
  accounts. [S5448]
- Ran here: Node's `scryptSync` with N=2^17, r=8 took about 290 ms on
  this machine, the order of cost to aim for in a login (measure on
  the real host; too slow lets a login flood exhaust the CPU).
- Rate limit by account and by address, add a delay or a challenge
  after repeated failures, and never lock an account in a way that
  lets an attacker lock out the owner. [judgment]
- Trap: a reset link that does not expire or can be reused. Make it
  single-use, short-lived (about 15 to 60 minutes) and tied to the
  account. [judgment]

## Sessions

- Rule: a session id is random, long and opaque, kept in a cookie with
  `Secure`, `HttpOnly` and `SameSite` set; `HttpOnly` stops scripts
  reading it, which limits what an XSS attack can steal. [S5449]
- Renew the session id after any privilege change (login, role
  change). [S5449]
- Set an idle timeout and an absolute timeout; pick by risk (a
  booking list: hours; an admin: minutes). [judgment]
- Starting point: server-side sessions in a store (database or cache)
  so you can end them. Use signed tokens (JWT) only when you accept
  that they cannot be revoked before they expire, and then keep them
  short. [judgment]
- Trap: tokens in `localStorage`; any script on the page can read
  them. Use a cookie.
- Trap: cookies shared across subdomains with different owners (a
  campaign microsite on a client subdomain).
- Trap: CSRF on cookie sessions. Use `SameSite=Lax` or `Strict` plus
  an anti-forgery token on state-changing requests.

## OAuth and OpenID

- Rule: use the authorization code flow with PKCE for every client,
  match redirect URIs by exact string (ports aside), and never use the
  implicit grant. RFC 9700 is the current best-practice document.
  [S5452]
- Starting point: a maintained library or the provider's SDK; store
  the tokens on the server; request the smallest scopes.
- Trap: open redirect through a loose `redirect_uri` allow-list. List
  full URLs. [S5452]
- Trap: treating an email from a social login as verified without
  checking the provider's `email_verified` claim; this enables account
  takeover by merging accounts. [judgment]
- Social login in the UAE: choose the providers the audience has
  (Google, Apple; others by audience research). Do not require a
  social account for a purchase.

## Passkeys

- Rule: WebAuthn creates a public key credential with
  `navigator.credentials.create()`; the signature is bound to the
  site's origin, so a fake site cannot reuse it, which stops phishing.
  [S5453]
- Starting point: offer passkeys beside email or phone sign-in; keep a recovery
  route (email link, support) because a lost device must not lock the customer
  out. See also
  [prerender and passkeys](../../frameworks/prerender-and-passkeys.md).
- Trap: registering a passkey with no fallback, then the customer
  changes phone. Allow several credentials per account.
- Depart when: the audience mostly checks out as guests (retail). Add
  a post-purchase "save your details with a passkey" prompt instead
  of a barrier.

## UAE PASS

- Rule: UAE PASS is the national digital identity; its developer
  documentation has an onboarding path and a staging environment with
  staging accounts for integration testing. [S5454]
- Starting point: use it only where the service needs verified
  identity (a government-adjacent service, a regulated onboarding),
  and only after the client's own entity is onboarded; this is the
  client's application to the programme, not ours. Integration is an
  OAuth-style flow, so apply the OAuth rules above. [judgment]
- Trap: promising "UAE PASS login" in a quote. Access depends on
  onboarding approval and the entity type; say "subject to
  onboarding". Contact with the programme is the client's. Never
  claim certification or approval.
- Test only in staging; the live environment needs real identities.
  Guidance for marketers, not legal advice; confirm with the regulator
  or counsel before acting.

## Account screens

Design every state, not only the happy path. [judgment]

- Sign-up: ask for the least (email or phone, one secret). Show a
  "check your email" state with resend (rate limited) and a way to
  correct a mistyped address. The account stays unverified, with no
  access to private data, until the link or code is used.
- Verification: the link or code expires, works once, and says plainly
  when it is spent or expired, with a button to send a new one.
- MFA: offer enrolment after sign-up, not as a wall. Give backup
  codes at enrolment, a second method where possible, and a
  lost-device route that proves identity another way. Test that route.
- Logout: ends the session on the server and clears the cookie, then
  shows a signed-out page. Back must not reveal account pages. A
  "log out everywhere" action lives in security settings.
- Recovery: the reset link is short-lived, single-use and the message
  is the same whether or not the account exists.
- Permission states: a signed-out visitor on a private page sees a
  sign-in prompt with a return path; a signed-in user without rights
  sees "not allowed" with a way to ask for access. Never a blank page
  or a raw 403.
- Account deletion: a visible route in settings, a clear list of what
  is erased and what the law makes the business keep, a re-confirm
  step, and a request passed to the data owner (see
  [data protection](../../../compliance/data-protection.md)). Do not
  promise instant erasure.
- Copy for every state is in each chosen language, and tested in RTL
  where Arabic is one.

## Choosing

- Platform login: fits a Shopify or WordPress shop. Misfit: a custom
  app.
- Managed provider (Auth0, Clerk, Supabase Auth and similar): fits a
  custom app and a small team; prices scale by users (owner approval
  for spend). Misfit: data-location demands the provider cannot meet.
- Library plus own database: fits a team that wants control and can
  patch quickly. Misfit: no one on call.
- Email or WhatsApp code (one-time password): fits low-friction
  sign-in for consumers; add rate limits and a cost cap per message.
- Passkeys: fits repeat customers and member areas. Misfit: as the
  only option.
- UAE PASS: fits services that need verified UAE identity. Misfit: a
  restaurant booking.

## Quality gate

Done when no password is stored except as an Argon2id, scrypt, bcrypt
or PBKDF2 hash; cookies are `Secure`, `HttpOnly` and `SameSite`; the
session id renews at login; errors do not reveal account existence;
login and reset are rate limited; OAuth uses code flow with PKCE and
exact redirect URIs; and the recovery route is tested.
