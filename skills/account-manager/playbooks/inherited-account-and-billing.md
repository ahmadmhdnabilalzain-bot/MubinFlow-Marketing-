# Playbook: an inherited account, shared logins and moving ad billing

Verified: 2026-12-13. Trigger: a client comes from another agency; the old
agency sends a document with logins, or its card pays the ads "until the
end of the month". When you need X, read from: the first message, step 1;
billing, step 4; the sign-off line, the end. Read on to the end.

Inputs: the `access-checklist` (built by the onboarding agent, signed off
by you), the contract, the old agency's hand-over note. Output: a signed
`access-checklist`, a billing cut-off in writing, and a client-update line.

## Steps

1. **Write to the client first, today.** Say what you will not do and what
   you ask instead: "We do not use shared logins. Please remove the old
   agency, keep two admins of your own, and press Connect in the app."
   Done when the request names each platform and what the client's yes allows.
2. **Ask the old agency, in writing, through the client**, for a list of
   every platform, who owns it and who holds access. Do not ask for a
   password or a code. Done when the list is received or chased on day 3.
3. **Verify, then ask for removals.** Check through the connection what we
   can see. Ask the client to review each user list and remove people
   they do not know, the old agency last, after ours works. Done when the
   user list matches the `access-checklist`.
4. **Move the billing in this order.**
   a. Read the campaigns: daily and lifetime budgets, end dates, payment
      method in use. Read only; change nothing. Done when a dated list
      exists with spend a day in AED.
   b. The client's admin adds its own payment method to each ad account
      and sets it as primary [S45].
   c. Only then is the old agency's card removed: an account must keep a
      primary method and a card goes only while another is linked [S44].
   d. Write the cut-off: the date after which the client's card pays, and
      who settles spend already charged to the old card.
   e. If an ad account sits inside the old agency's own portfolio or
      manager account, the client asks for its release, or opens its own
      and the work is rebuilt. Check the platform's help page the same day
      for the route it allows [unverified].
5. **Ask the client what happens to the month-end ads.** Run, pause or end
   is the client's choice, in writing. If we are asked to keep running
   them, it is a `request-routing`. We never pay for media or hold it.
6. **Close the credential risk.** The client changes any password that was
   in a shared document, deletes the document, and turns on two-factor
   sign-in. Log the event without the credential.
7. **Sign off the `access-checklist`** only when each row shows the client
   as owner of record, named users, no shared login and no password in any
   document. Return it otherwise, with the rows that fail.

## Decision points

- The old agency will not release an asset it owns: tell the Managing
  Director the same day with the options (rebuild, wait, escalate through
  the client) and the cost of each.
- The client wants us to "just log in with what they sent": decline in
  one sentence and send the sharing steps again.
- Spend runs on a card we cannot see: ask the client for the billing
  summary; do not pause another role's channel yourself.

## Client wording, short

"Thank you for the hand-over. We do not use shared logins; they hide who
changed what. Please press Connect for each platform in the app, and
add your company card as the primary payment method. When both are done,
you can remove the old card. Which of the ads running to month end do you
want to keep? We will confirm by email today."

## Quality gate

Access as the client's Connect press gave it; the client's card primary
before the old card
goes; cut-off date written; month-end choice written; no credential in any
file.

## Failure modes

- Removing the old agency's access before ours works, which locks the
  client out. Detect: no verified login in the log.
- Taking the card off first, which stops the ads. Detect: the primary
  method list shows one entry.
- Treating "it ran fine for them" as a baseline. Detect: no dated export.

Next step: you send the first message today; the onboarding agent updates
the checklist; billing cut-off is confirmed by the client by the agreed
date.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
