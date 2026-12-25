# Playbook: segmentation and personalisation

**Advice only: not a service we sell.**

Trigger: before a flow or campaign needs a different message for
different people; or when one blast gives flat results.

Inputs: `marketing-strategy`, CRM or store export, `lifecycle-map` stages,
consent data, `measurement-plan` events.

## Steps

1. List the decisions segments must change: offer, timing, channel,
   language, or whether to send at all. Done when each proposed segment
   names the decision it changes. Drop segments that change none.
2. Start with four base cuts, in this order: language and channel
   consent; lifecycle stage; value (RFM or deal size); recent
   engagement. Done when a contact can be placed on all four.
3. Build RFM for e-commerce and repeat services: recency, frequency,
   monetary value, each scored 1 to 5 on quintiles of the client's own
   data. Done when the top, middle and at-risk groups each hold at least
   200 contacts, or are merged. [judgment]
4. Add behavioural cuts from events: viewed category, basket value,
   product line bought, service type, clicked topic. Done when each
   behaviour has a tested event and a freshness window (for example, 30
   days).
5. Add firmographic cuts for B2B: company size, sector, role, free zone
   or mainland, tax registration stage. Done when each field is filled
   for 80 per cent or more of the segment, or a cut is dropped.
   [judgment]
6. Set personalisation depth: name and language always; product or
   service by behaviour; dynamic blocks only where data is fresh. A wrong
   token ("Hi ,") is worse than no token. Done when every token has a
   fallback and a test with an empty value.
7. Check the merge fields for Arabic. Done when all four pass:
   - Latin names: a name field in Latin script (for example "Sara")
     inside an Arabic sentence is shown as the member gave it, never
     transliterated by a rule; the sentence reads right with it, and a
     test row holds one Latin and one Arabic name.
   - Gender: use the member's gender field for imperatives and
     adjectives (feminine "اطلبي", masculine "اطلب"); where the field is
     empty, use the plural or neutral form the style sheet allows,
     never masculine by default.
   - Counted nouns: build all six Arabic forms into the token
     ([merge fields](../library/e3/arabic-merge-fields.md)): 0 "لا نقاط",
     1 "نقطة واحدة", 2 "نقطتان", 3 to 10 and 103 to 110 plural, 11 to
     99 and 100 to 102 singular. Test rows: 0, 1, 2, 3, 11, 100, 103, 111.
   - Every token has a fallback (see step 6) and passes the empty test.
8. Document each segment on the map: rule, size, refresh, owner.
9. Run five acceptance tests on every proposed segment: measurable
   from fields that exist today; big enough to earn its own message
   (see the 200-contact floor in step 3); reachable on a consented
   channel; deliverable (someone can write, translate and approve a
   separate message for it); distinct (its behaviour differs from
   its nearest neighbour). One fail: merge it or drop it. Done when
   each map row shows five passes. [judgment]
10. Name every cluster. A model output (a weighted blend of spend and
    age, a lookalike score) is not a segment until a person names it
    in plain words, writes the rule and the action. Done when the row
    holds name, rule, action and owner; unnamed clusters stay out of
    sends.
11. Find occasions for prospects, who have no history. Read text the
    client owns and may use for this purpose (reviews, support
    tickets, call notes, WhatsApp threads the customer started), names
    removed. Pull the occasion, the time of day, the pressure and the
    task, then write one sentence per hypothesis (for example: a
    night-shift nurse reorders coffee at 6 am). Done when each
    hypothesis rests on at least five separate mentions or is labelled
    "guess to test". [judgment]
12. Fuse the views. Use the data cut (RFM, behaviour) for the existing
    base and the occasion cuts for people with no history; test each
    occasion with one email or ad variant before building a flow. Done
    when every live occasion segment has a test result or an end date.

## Decision points

- Segment under 1,000 for email tests: treat results as directional;
  see [testing](../frameworks/testing-small-lists.md).
- Language: a stored choice; never from a name, a country code or a
  guess. Unknown: the sign-up page's language, then the last reply,
  then a one-tap link ([lifecycle map](lifecycle-map.md)).
- Sensitive attributes (health, religion, finances): do not segment on
  inferred sensitive data; use only what the contact stated for this
  purpose. See [privacy duties](../frameworks/privacy-duties.md).
- Suppress, do not target, customers with an open complaint.
- Refused: guessing a person's personality, mood, religion, health or
  income band from purchases or loyalty data, then using it to pick
  an offer. It is profiling beyond what the contact gave. The UAE data
  law summary bars processing without consent, bar listed
  exceptions [S18], and the consumer-law summary says suppliers may not use
  consumer data for marketing [S22]. Personality-to-offer mapping is
  also unproven. Send any such idea to the compliance owner first
  ([compliance](../../compliance/SKILL.md)). Guidance for marketers,
  not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Quality gate

Each segment has a rule in field operators, a size, a decision, an
owner. A second analyst can rebuild it from the rule alone.

## Output

Segment section of the `lifecycle-map`.

## Failure modes

- Segment explosion: more than about 12 live segments for a list under
  50,000 become unmanageable. [judgment] Merge by decision.
- Stale behaviour: a "viewed" flag never expires. Add windows.
- Personalising with guessed gender or nationality from a name: do not.

## Effort

One day for a first model; half a day per quarterly review.

## Choosing

- Under 2,000 contacts: language, stage, consent only.
- 2,000 to 50,000: add value and engagement.
- Over 50,000 with order data: RFM and product-affinity cuts, each
  tied to a decision.
- Personalisation needs a clean field: if fewer than 90 per cent of
  records hold it, use a neutral fallback.
- Sensitive attribute (health, religion, finances): do not segment on
  it; keep it out of marketing tools.
