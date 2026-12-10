# Playbook: segmentation and personalisation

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
   - Counted nouns: build the number rule into the token: 0 "صفر
     نقاط", 1 "نقطة واحدة", 2 "نقطتان", 3 to 10 plural, 11 and above
     singular. A test row exists for 0, 1, 2, 3, 11.
   - Every token has a fallback (see step 6) and passes the empty test.
8. Document each segment on the map: rule, size, refresh, owner.

## Decision points

- Segment under 1,000 for email tests: treat results as directional;
  see [testing](../frameworks/testing-small-lists.md).
- Language: use stated preference, then browser or form language, then
  name and phone-prefix guesses as last resort, never as the only
  signal. Send bilingual only when the language is unknown.
- Sensitive attributes (health, religion, finances): do not segment on
  inferred sensitive data; use only what the contact stated for this
  purpose. See [privacy duties](../frameworks/privacy-duties.md).
- Suppress, do not target, customers with an open complaint.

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
