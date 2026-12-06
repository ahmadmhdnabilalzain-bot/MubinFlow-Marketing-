# Form spam controls

Use when a form is new, receives junk, or sends junk leads to the
CRM and to the sales team's phones.

Verified: 2026-12-06

## Layers, cheapest first

1. **Server-side validation.** Required fields, phone format for the
   market, length limits. Done when a hand-crafted POST with empty or
   oversized fields is rejected.
2. **Honeypot field.** An input hidden with CSS (not `type=hidden`)
   named like a real field, with `tabindex="-1"` and
   `autocomplete="off"`; reject a submission that fills it. Cheap and
   invisible; stops simple bots only. [judgment]
3. **Time check.** Record a server-signed timestamp when the form
   renders; reject submissions faster than three seconds or older than
   a day. [judgment]
4. **Rate limit.** Per IP and per phone number, for example five
   per hour; return a friendly message, not a block page. [judgment]
5. **Challenge.** Cloudflare Turnstile is free with unlimited
   verification requests, 20 widgets and ten hostnames per widget on
   the free plan. [S130] The token is valid for 300 seconds and works
   once, and the widget alone protects nothing: the server must call
   `siteverify` with the secret and the token. [S129] reCAPTCHA
   Enterprise is free up to 10,000 assessments a month. [S131]
6. **Content filter.** Reject submissions with links when the form has
   no link field, or with non-matching scripts (Cyrillic or CJK names
   on an Arabic-English clinic form may be real: flag, do not
   delete). [judgment]

## Choosing

- Start with 1 to 4 on every form. Add 5 when junk exceeds about 5% of
  submissions or any single day shows more than ten junk entries.
  [judgment]
- Prefer an invisible or managed challenge; a visible puzzle can cut
  genuine conversions on mobile. Test form completion rate before and
  after (see [A/B hooks](ab-test-hooks.md)).
- A challenge widget is a third-party script. Count it in the
  [performance budget](performance-budget.md) and name it in the
  privacy text the client publishes.

## Server check, short

```js
// Node 20+, checked with node --check on Node 22.
async function verify(token) {
  const r = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET, response: token }) });
  const { success } = await r.json();
  return success;
}
```

[S129] Reject the submission when `verify(token)` returns false. A used
or expired token returns an error code; ask the person to retry.

## What spam looks like

- Names like random strings; the same phone number across names;
  submissions all within the same second.
- Emails at disposable domains; messages with only a link.
- Real-looking leads that never answer: not spam, a targeting problem;
  report to the ppc-specialist rather than blocking.

## When the standard move is wrong

- A challenge on a phone-first emergency form (Daleel Home Care's
  call-out request) costs jobs. Use honeypot, time check and rate limit
  only; add a challenge only after measured abuse.
- Blocking by country: UAE customers travel and use VPNs; geo-block
  only with a client decision and a documented reason.

## Failure modes

- Spam filters reject real Arabic names because of a Latin-only regex.
  Test with Arabic input before launch.
- Spam still reaches WhatsApp because the button posts directly; move
  the lead through the server, or accept WhatsApp as unfiltered and
  say so in the hand-over.
- Spam counted as conversions: set the conversion to fire after
  server acceptance, not on click. See
  [server-side and dedup](server-side-and-dedup.md).
