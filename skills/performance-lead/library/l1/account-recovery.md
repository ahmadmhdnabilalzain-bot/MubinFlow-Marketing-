# Playbook: a suspended or restricted ad account, brief to hand-in

Verified: 2026-12-14. Trigger: an account is suspended, a payment is
blocked, verification is demanded, or ads stop for policy. Inputs:
the platform notice (text and date), the account's change log, the
billing record, the landing pages live in the last 30 days, the access
list. Output: a recovery file: cause, evidence, the appeal text, the
fixed items, the dated plan and the prevention list. Policy detail
for rejected ads is in the compliance pack (`platform-ad-policies-*`,
named only) and the ppc-specialist `disapproval` playbook.

## What the platform says (Google, read today)

- Egregious violations suspend at once with no warning and no return
  to the platform [S9008][S9010]. Repeat violations get a warning at
  least 7 days before suspension; strikes run to a maximum of three
  and none is issued for a first violation [S9008].
- Billing suspensions: promotion code abuse, a chargeback, suspicious
  payment activity, an unpaid balance [S9008]. Unauthorised access also
  suspends the account to stop charges [S9008].
- Appeal: one appeal for each suspended account, through the link in
  the notice; at least 6 months from suspension to appeal; status
  "appeal pending"; a rejected appeal may be repeated; related and
  new accounts can be suspended too; accounts return only in
  compelling circumstances, such as a mistake [S9008].
- Selected advertisers must pass advertiser verification to appeal;
  three failed attempts bar the appeal [S9008]. Status can take up to
  5 business days to update; a legal name change restarts it
  [S9009].
- Circumventing systems (new accounts, cloaked pages, altered
  domains to dodge a ban) is itself an egregious ground [S9010].

## Steps

1. Contain (same hour). Stop other spend that depends on the
   account; check the client's other accounts for the same cause;
   tell the client to secure their own sign-in if access is in doubt. Done
   when the exposure is stated in AED per day.
2. Classify from the notice: policy (which policy), billing,
   security, verification. The route differs. Done when one class is
   named and the notice text is filed.
3. Evidence: the live ad and the page as shown at the time
   (capture it), licences or permits the claim needs, the owner's
   proof of identity and business registration, the payment record.
   Done when each claim in the notice has a document or a "we were
   wrong" line.
4. Fix before you ask: remove or change the page, claim or feed
   cause; fix the related accounts and the linked ones [S9008].
   Done when the page passes the compliance pack's preflight.
5. Appeal once, well: the account, the policy named, what happened,
   what changed, what stops it recurring; plain, true, short.
   Never argue the policy; never ask staff for exceptions
   by other routes. Done when a second agent has read the text
   against the evidence.
6. Wait without rebuilding elsewhere. Do not open a new account to
   keep spending [S9010]. Run the client's demand through channels
   that are unaffected, with the owner told the cost.
7. After return: rebuild campaigns in order of value; read our change
   log and page captures to say whether the cause was on our side or the
   client's page.
   Done when the first week is spend-capped at half the old level.
8. Prevention: fill the list in [billing](billing.md) (roles, two
   admins, cards); a pre-launch policy read per
   [launch readiness](../../playbooks/launch-readiness-gate.md).

## Choosing the route

- Policy suspension, true violation, fixable: fix then appeal once.
  Does not fit: appeal without a change; the same text fails again.
- Policy suspension, a mistake in the platform's reading: appeal with
  the proof of the page as it was. Near alternative: a written note to
  the platform representative, only for large accounts; the written
  appeal stays the record.
- Billing suspension: pay or verify first; the appeal comes after.
  Does not fit: a policy-style explanation.
- Hijacked access: the platform's security form first, then rotate
  every credential; an appeal is not the route.
- Egregious: the account may not return; plan on a new business
  route only if the cause is removed and the owner agrees; never
  evade the ban.
Write why the nearest route would be wrong for this case.

## Quality gate

- The notice text, date and class are in the file.
- Every claim has evidence or an admitted fault.
- The appeal names the policy and the change, in under 250 words.
- No second account has been opened, no workaround used.
- The AED cost of the stop per day and the demand cover are written.
- The prevention list has an owner and a date for each item.
Any "no" sends the file back before the appeal goes.
