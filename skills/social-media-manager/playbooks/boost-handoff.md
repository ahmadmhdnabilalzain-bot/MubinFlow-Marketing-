# Playbook: choose what to boost and hand it to the PPC Specialist

## Trigger

Weekly report review, or a campaign that needs paid reach. You choose
candidates; the PPC Specialist owns the paid campaign.

Ads management service (it makes no organic posts, 4un): take the
client's own wish from the interview first, if it named one. If not,
choose the offer, the aim and the destination (the booking link or
WhatsApp chosen at intake); a post or reel the content service already
published may be boosted. Ad spend stays on the client's own ad account.

## Inputs

`social-report`, `publishing-log`, `budget-allocation`, creator usage
rights, client approval.

## Steps

1. List candidates: posts at least 1.5 times the job median after
   48 hours with clean comments [judgment]. Done when each shows its
   metric.
2. Screen: claims the client approved for paid use; sector ad rules checked (for
   clinics, regulator approval is needed before healthcare ads run; for
   TikTok, prohibited categories [S86]); music and talent cleared for
   paid use; creator partnership ad access granted.
3. Check technical fit: scheduled LinkedIn Page posts cannot be
   promoted until published [S25]; Instagram partnership ads accept up
   to two sponsor tags. [S54]
4. Write the boost brief: post link, objective, audience in plain
   words, region, language, duration, the metric that judges it, the
   copy to keep, the creative to rotate, what to avoid, who approves
   for the client.
5. Hand over with a date; keep organic comments moderated; tell the PPC
   Specialist of any complaint under the ad.
6. After the run, log organic versus paid performance in the next
   report and decide whether to repeat.

## The demand throttle

A service that can only take so many jobs must stop buying demand
before the cap, not at it. Write the throttle with the boost brief.

1. Capacity C: the extra jobs a week the team can take without the
   wait getting worse (the dispatcher's number, from the log).
2. Run-rate r: extra jobs a day the paid and organic work brings,
   read from the codes ([proof](../frameworks/proof-and-holdout.md)).
3. Lag L in days: the time to stop the ads and for in-flight clicks to
   turn into jobs (usually one to two days).
4. Trigger = C - (r x L). When the extra jobs in the week reach the
   trigger, stop paid and swap to waiting-list copy.

Method: C minus r times L, in whole jobs, rounded down; recompute when
r or L moves; stop paid before the number, never at the cap.
Worked (invented plumbing firm): C is 48, r is 5 a day, L is 2 days.
Trigger = 48 - 10 = 38 extra jobs in the week. At 38 the PPC
Specialist pauses the paid sets; the organic posts switch to
waiting-list copy ("booking for the week of <date>; leave your
number"); the WhatsApp first reply says the same. If r rises to 7 a
day, the trigger becomes 34 (48 - 14).

### When run-rate and lag are not known

On a first boost there is no history. Use these defaults [judgment]
and replace each with a measured figure as it arrives.
- C unknown: do not start. Ask the dispatcher for the number; a boost
  with no capacity figure is not handed over.
- r unknown: assume the full capacity could arrive in 5 days, so r =
  C / 5 a day. Start paid at a quarter of the planned daily spend, and
  raise it by at most 20 per cent, once in 7 days, only while the week's
  count is under half the trigger.
- L unknown: assume 2 days, the top of the usual range.
- Default trigger = C - (C / 5 x 2) = 0.6 C. Worked: C is 48, so r is
  9.6 (call it 10), L is 2, trigger = 48 - 20 = 28.
- After 3 days of data: r = the highest day's jobs so far; L = the
  longest click-to-job time seen, or 2 if none yet. Recompute. If the
  daily peak was 7 and the longest lag 1.5 days, trigger = 48 - 10.5 =
  37 (rounded down).
- Never let the trigger sit above 0.9 C, even when the data look
  calm; a quiet first week does not predict the next.

- Named person: the client's dispatcher says when the count is
  reached; the PPC Specialist flips the switch; you swap the copy.
- Waiting-list copy and the neutral WhatsApp line are signed off and
  released before launch, so the swap is a switch, not a draft.
- Never promise a time the dispatcher cannot keep: no "in 40
  minutes" when the median is longer; promise a window or a day.
- Restart is the dispatcher's word and the client's release.
- Log the stop, the count and the minute.

## Decision points

- A post that earns reach but has no conversion path: boost only to
  warm audiences with a fix to the call to action.
- Dark posts or edited versions: use the Graphic Designer and Copywriter
  for a new asset; do not edit signed-off assets in place.

## Quality gate

Client approval covers paid use; budget and audience match the allocation.

## Failure modes

- Boosting a post with unmoderated hostile comments.
- Boosting what is only popular, not useful.

## Effort

One hour per boost.
