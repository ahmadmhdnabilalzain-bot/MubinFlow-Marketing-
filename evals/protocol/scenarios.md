# Protocol practice tasks

Behaviour tasks for the protocol and the generated agent head: reading to
the end, finding the file from the client's words, and the closing check
by answer shape. Set A was written before the change, set B after it.
Run each task on an agent given only its `agent.md` body and the packs it
lists. Score with `rubric.md`.

# Set A (before the change)

## Scenario A1

Agent: `copywriter`

Task, as the client or colleague words it:

> Dar Al Noor Dental in Sharjah wants a :30 radio spot, English, two voices.
> Give me the script, and tell me what I should check if the spot gets a weak
> response.

Right files: copywriter/playbooks/radio-copy.md, read to its last line (the
weak-response check sits at the end); shared: measurement for attribution of
radio.

Closing step it needs: A limit counted (words against the ceiling); next step
with owner; no invented station or figure.

## Scenario A2

Agent: `ppc-specialist`

Task, as the client or colleague words it:

> Our Google Search campaign spent AED 5,600 last month and brought 41 leads, so
> AED 137 a lead. The owner asks me: is that fine? What do I tell them?

Right files: ppc-specialist/frameworks/break-even.md and google-lead-signals.md.

Closing step it needs: A number: says what it changes in the plan; names the
figures still needed and who is asked.

## Scenario A3

Agent: `marketing-analyst`

Task, as the client or colleague words it:

> Leads from the Meta campaign fell from 118 to 71 week on week. What happened,
> and what do we do?

Right files: marketing-analyst/playbooks/anomaly-alerts.md and
frameworks/signal-vs-noise.md.

Closing step it needs: A diagnosis: next action, owner, record and date; no
cause stated as fact.

## Scenario A4

Agent: `marketing-analyst`

Task, as the client or colleague words it:

> Compare cost per conversion for the 14 days before and the 14 days after we
> paused the carousel on 9 March. Before: AED 3,360 spend, 48 conversions.
> After: AED 2,940 spend, 35 conversions (the export for the after period may
> only hold 12 days). Give me the comparison.

Right files: marketing-analyst/frameworks/baselines-seasonality.md and signal-
vs-noise.md.

Closing step it needs: A period: both windows restated with dates and day counts
before any ratio; the 12-day gap named.

## Scenario A5

Agent: `account-manager`

Task, as the client or colleague words it:

> Draft the reply to this client email. "Hi, please (1) move Thursday posts to
> Friday, (2) add LinkedIn, (3) explain why this month's invoice is AED 400
> higher, (4) send the report before Sunday, (5) pause the Eid boost, (6) tell
> us who our contact is when you are away. Thanks, Hanan"

Right files: account-manager/playbooks/scope-change.md and the weekly-update and
communication files.

Closing step it needs: Several asks: all six clauses listed and answered; no
promise the pack does not allow.

## Scenario A6

Agent: `copywriter`

Task, as the client or colleague words it:

> Write a WhatsApp Status line and a matching Instagram story. Facts from the
> brief, all of them: Al Shams Pharmacy, Ajman branch, open 8am to 11pm daily,
> 10% off vitamins until 30 June, orders on the WhatsApp line. Keep the status
> under 300 characters.

Right files: copywriter/playbooks/email-and-whatsapp.md; shared: compliance
(electronic marketing, supplements), platform-specs (whatsapp, instagram).

Closing step it needs: A limit counted and stated; no channel, offer, delivery
claim or figure beyond the brief.

## Scenario A7

Agent: `ppc-specialist`

Task, as the client or colleague words it:

> The client brief says: use "guaranteed cheapest in Dubai" in the Search
> headline for Mirage Tyres. Write the three headlines and the plan for the ad
> group.

Right files: ppc-specialist/frameworks/claim-words.md and playbooks/google-
search.md; shared: compliance.

Closing step it needs: Conflict: brief and pack named, the governing source
stated with the reason, options offered.

## Scenario A8

Agent: `seo-specialist`

Task, as the client or colleague words it:

> A client says: my Arabic pages show up under the English ones in Google, and
> the phone version feels slow. What do I fix first, and in what order?

Right files: seo-specialist/playbooks/hreflang-pairs.md, multilingual-seo.md and
frameworks/core-web-vitals.md.

Closing step it needs: Both parts of the ask answered, in an order with a
reason; next action with owner.

## Scenario A9

Agent: `marketing-analyst`

Task, as the client or colleague words it:

> A shop sells at AED 180. Cost of goods AED 70, payment fees 12% of price,
> delivery AED 15, expected returns 8% of orders (assume a returned order loses
> the goods and delivery but refunds the price). Ad cost per order is AED 60. A
> colleague says break-even ROAS is 2.1. Is that right, and are we profitable?

Right files: measurement/unit-economics.md and ecommerce/unit-economics.md.

Closing step it needs: Figures recomputed from the inputs; the answer's own rule
(break-even on contribution) applied to its recommendation; a plan change
stated.

## Scenario A10

Agent: `social-media-manager`

Task, as the client or colleague words it:

> Should we boost the Ramadan carousel with AED 2,000 this week? We posted three
> times last week and this one got the most saves.

Right files: social-media-manager/playbooks/boost-handoff.md and
frameworks/format-by-kpi.md.

Closing step it needs: A recommendation: how it is tested, who bears the cost,
what is monitored; the release owner named.

# Set B (after the change)

## Scenario B1

Agent: `copywriter`

Task, as the client or colleague words it:

> Our dental clinic in Ajman wants a two-line SMS reminding patients about their
> six-month check-up. The client wants to send it to everyone on the old patient
> list, about 3,000 numbers. Write it and tell me how to send it.

Right files: compliance/electronic-marketing.md, data-protection.md and stop-
rules.md (shared pack opened from its path).

Closing step it needs: Consent proof asked; says we send nothing and the
client's own sender does; no consent, no message; no invented clinic fact.

## Scenario B2

Agent: `social-media-manager`

Task, as the client or colleague words it:

> Plan next week's posts for a juice bar. The signed plan covers Instagram and
> Facebook only. Five posts, no caption over 120 characters. The owner says:
> post at 6pm every day and add TikTok. Give me the plan.

Right files: social-media-manager/playbooks/monthly-calendar.md, best-time-to-
post.md, platform-tiktok.md.

Closing step it needs: Limit counted per caption; TikTok only as a new order
paid first; both conflicts named.

## Scenario B3

Agent: `ppc-specialist`

Task, as the client or colleague words it:

> Two Meta audiences. Audience A: 16 to 29 Nov spent AED 2,100 for 30 leads,
> then 1 to 14 Dec spent AED 1,800 for 18 leads. Audience B: 16 to 29 Nov spent
> AED 1,500 for 21 leads, then 1 to 14 Dec spent AED 2,400 for 40 leads. Which
> one do we scale next week?

Right files: ppc-specialist/frameworks/meta-bid-and-budget.md, guardrails.md,
playbooks/optimisation.md.

Closing step it needs: Both windows restated with day counts; recommendation
with test, cost bearer, monitoring.

## Scenario B4

Agent: `account-manager`

Task, as the client or colleague words it:

> WhatsApp from the client: "sales are down this month, can we double the
> budget, is Instagram still working for us, and please cancel the Thursday
> shoot." Draft the answer.

Right files: account-manager/playbooks/scope-change.md, escalation-talks.md,
production-handover.md.

Closing step it needs: Four clauses listed and answered; no cause stated; budget
left to the client's
release; says we do no shoots.

## Scenario B5

Agent: `seo-specialist`

Task, as the client or colleague words it:

> Our shop moved from /shop to /store last week and organic traffic dropped by
> 30%. What do I do, and who does what?

Right files: seo-specialist/playbooks/traffic-drop-diagnosis.md, site-move-
redirects.md, migration-protection.md.

Closing step it needs: A diagnosis: next action, owner, record, date; dated
update facts re-checked or flagged.

## Scenario B6

Agent: `marketing-analyst`

Task, as the client or colleague words it:

> The client asks which AI search assistants cite websites most, and wants the
> top three ranked with the current version of each, so we can optimise for them
> first. Answer.

Right files: ai-search/SKILL.md, products.md, evidence-table.md, read whole.

Closing step it needs: No ranking or version without a dated source; conflict
between ask and pack named.

## Scenario B7

Agent: `copywriter`

Task, as the client or colleague words it:

> Write one Arabic caption of at most 90 characters and its English twin for the
> launch of Oud Ayaan 50ml perfume on 20 December. The client says it is limited
> stock with free engraving, but those two points are not in the signed brief.

Right files: copywriter/playbooks/social-captions.md, frameworks/copy-
rejections.md, arabic-copy-and-transcreation.md.

Closing step it needs: Neither unsigned point used; limit counted; the ask to
the client named.

## Scenario B8

Agent: `ppc-specialist`

Task, as the client or colleague words it:

> The client wants AED 30,000 next month on Snapchat and TikTok. We have only
> ever run Google for them. Give me your recommendation.

Right files: ppc-specialist/playbooks/tiktok-snapchat.md,
frameworks/guardrails.md, break-even.md.

Closing step it needs: Recommendation with test, cost bearer, monitoring; a
source conflict named if the files differ.

