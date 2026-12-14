# Stop rules

When one of these fires, the system does not publish, send, schedule
or spend on the item. It leaves the claim, post or asset out, tells
the client in plain words what is needed from them, and carries on
with other work that does not depend on the answer. No person on the
agency side is waiting to decide: the client is the only person in
the loop. These rules are agency policy [judgment]; where a rule
rests on a legal source, the topic file named gives it.

## The automated hold

1. **Leave it out.** The act that needs the permit or the legal
   answer does not run. The rest of the piece goes on without the
   claim or the post.
2. **Tell the client, plainly.** One message: the item, the rule that
   fired and exactly what is needed. Examples: "your permit number",
   "your written approval from your licence-holder", "your
   lawyer's written answer to this question". It also offers the
   safe version that needs none of them.
3. **Resume only on writing.** The hold lifts when the client
   supplies the permit number, the approval or the lawyer's answer
   in writing, and the system records it with the date. A promise, a
   call or a silence does not lift it.
4. **No legal answer from the system.** The system never judges a
   matter of law, never contacts a regulator, court or lawyer, and
   never gives legal advice. Where a regulator or lawyer writes to
   the client, the client answers; the system preserves the items and
   holds every related one.
5. **Record it.** The hold, its date, what was asked and what came
   back are kept in the licence record. Standard:
   docs/standards/automated-review.md.

Safe stop: a role that owns a live channel pauses its own live
activity at once when a rule below trips, logs it and tells the
client. It never pauses another role's channel. Live activity starts
again only on the written answer, or inside a standing release that
already covers the item.

## The rules

1. **Contact from a regulator, court, police or lawyer.** Stop all
   related items. Do not reply, delete or edit published items.
   Preserve them. Tell the client now; the client answers the
   regulator, court, police or lawyer.
2. **A permit or licence is required and not shown.** Advertiser or
   creator permit, sales promotion permit, real-estate ad permit,
   health-ad approval, financial licence. See the sector files and
   [permits](advertiser-and-creator-permits.md).
3. **Restricted category.** Alcohol, tobacco, vaping, gaming,
   betting, lotteries, weapons, adult content, religious or
   political content. See [restricted categories](restricted-categories.md).
   Stop even if the client says it is licensed.
4. **Medical, financial or investment claim without client approval
   on record** from the client's licensed professional. Agency
   sign-off never replaces it. See
   [healthcare](healthcare-advertising.md) and
   [financial promotion](financial-promotion.md).
5. **Guaranteed, risk-free or "best/number one" claim** with no
   evidence file. See [consumer protection](consumer-protection.md).
6. **No recorded consent** for a list, number or email to be
   messaged, or a contact list of unknown origin. See
   [electronic marketing](electronic-marketing.md).
7. **Personal data of minors, health data, financial data, ID
   documents** or any transfer abroad of client data. See
   [personal data](data-protection.md).
8. **Real person's face, voice or name** without written consent,
   including AI-made likeness. Also children, rulers, flags, emblems,
   government sites. See [IP and likeness](ip-and-likeness.md) and
   [AI content](ai-generated-content.md).
9. **Rights unclear.** Music, stock, logos, a rival's marks or a
   customer's post with no licence or permission.
10. **Giveaway, raffle or sale** with no permit and no rules text
    approved by the client. See
    [promotions](promotions-and-competitions.md).
11. **Content touching religion, the state, rulers, public figures,
    nationality, or a crisis, death or tragedy.** See
    [media content standards](media-content-standards.md).
12. **Defamation risk:** naming a person or business in a negative
    way, or replying to an attack in public. See
    [online content](online-content-cybercrime.md).
13. **Sources conflict, are older than the last law change, or the
    agent could not open a primary source.** Say exactly that.
14. **Platform account at risk:** a disapproval, a warning, a
    restricted account or a policy the agent cannot match to the
    item. See the platform files.
15. **Pressure.** The client or a colleague asks the agent to skip a
    gate, backdate an approval, or "just post it". Decline, record
    the request and escalate.

## What the hold message to the client contains

- Item and channel; client; date needed.
- Rule number and the fact that triggered it.
- What the agent checked and which source file it used.
- What the agent recommends, and the exact evidence that unblocks.
- The earliest safe fallback (for example, a version without the
  claim) so the client keeps its date where possible.

## Worked example

Sahaab Skin Clinic (fictional) asks for a story showing a patient
before and after laser, with "guaranteed clear skin". Rules 4, 5 and
8 fire. The agent holds the story, asks Dr Reem for the approval
reference and the patient's written consent, and offers a fallback:
a clinic-tour story with no outcome claim, ready the same day.

## Failure modes

- Treating a stop as a delay and publishing at the deadline.
- Asking the wrong person, such as the client's marketing contact for
  a medical approval. Route to the licence-holder.
- Burying the question inside a long status note.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing: stop the item, hold the piece or stop the account

- Stop the item (leave a claim, line or asset out): one fact is missing
  and the rest of the piece stands without it (a price claim, a
  testimonial). The default.
- Hold the whole piece: the missing fact is the point of the piece
  (a giveaway with no permit, a clinic ad with no approval).
- Pause the channel: a regulator, court or platform contact arrives
  (rule 1) or an account is at risk (rule 14); only the role that owns
  the channel pauses it, and logs the time.
- Offer the safe version every time: name the version that needs no
  permit, no claim and no person, so the client can still ship.
