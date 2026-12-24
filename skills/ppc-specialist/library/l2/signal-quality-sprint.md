# Playbook: a signal quality sprint for Google and Meta

Trigger: Smart Bidding or Meta delivery is erratic, conversions
disagree with the CRM, EMQ is low, or leads convert offline. Output is
a fixed set of signals and a before-and-after log. Related: [tracking
incident and overspend](../../playbooks/tracking-incident-and-overspend.md),
[discrepancies](../../frameworks/discrepancies.md).

Map: steps from "Steps"; the gate from "Quality gate"; the hand-in from
"Hand-in".

## Inputs

Access to Google Ads conversions, Meta Events Manager, the site tag
manager, the CRM export, the form and WhatsApp routes, and consent
text. References: [offline import](offline-conversion-import.md),
[Meta Conversions API quality](meta-capi-quality.md),
[Google lead signals](../../frameworks/google-lead-signals.md).

## Steps

1. Record the baseline: Google primary conversions per week; Meta
   EMQ and coverage per key event; CRM leads per week.
2. Compare three counts for the same week (platform, analytics, CRM);
   a gap over 20% is a defect to explain [judgment].
3. Google: confirm auto-tagging, click ID capture, daily upload,
   time zone, new actions secondary [S9120][S9122].
4. Meta: event ID matches on every key event; IP and user agent are the
   visitor's; `fbc` stored; delay under 2 hours [S9150][S9152].
5. Fix in order of volume; one fix, one test event, one log line.
6. Wait one full learning cycle (7 days or the platform's own
   learning notice) before judging.
7. Promote secondary actions to primary only when steady for 2 to 3
   weeks [S9122].
8. Record after-values and the cost per qualified lead.

## Quality gate

- Every fix was tested with a real event.
- Consent and the privacy notice cover the data sent; a field not
  clearly covered is held back.
- The three counts now sit within 20% [judgment].
- No hashing shortcut that exposes plain personal data.

## Hand-in

Baseline and after table, the list of fixes with dates, what is
still open, the next check date.

## Choosing

- Google-only sprint: fits a lead site on Search with CRM stages.
- Meta-only sprint: fits a shop or lead site spending mostly on Meta.
- Both: fits an account that runs both and shares one CRM.
- Full measurement rebuild: does not belong here; use the
  [tracking check](../../playbooks/tracking-check.md) and the
  measurement pack.

Failure modes: fixes batched so no cause is known; primary actions
switched early; consent ignored; a lift read in 3 days.
