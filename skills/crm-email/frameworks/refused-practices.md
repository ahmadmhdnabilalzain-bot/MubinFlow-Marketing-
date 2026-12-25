# Framework: refused practices in email, SMS and WhatsApp

Verified: 2026-12-10

## When to use

When a client, a brief or a tool suggests a tactic from this list, or
a draft contains one. The rule: refuse the tactic, give the reason in
one sentence, offer the lawful alternative, and tell the account
manager. These tactics are deceptive, outside consent, or against
sender rules, and no client approval changes that.

## The list

1. **Bought, rented or scraped lists, and data appends.** Adding emails
   or phone numbers to contacts who never gave them. UAE rules need
   prior consent for marketing messages [S47]; senders with high spam
   rates lose inbox placement [S1]. Instead: opt-in forms, lead
   magnets, events with a written consent line.
2. **Fake thread subjects ("Re:", "Fwd:") and fake sender intimacy.**
   Pretending a mass send is a reply or a personal note from the
   founder. Instead: an honest subject; a personal note only when a
   person wrote and sent it.
3. **Fake urgency and scarcity.** A countdown that resets for each
   open, "only 3 left" when stock is not low, a sale "ending tonight"
   that runs again tomorrow. Price claims fall under consumer rules in
   the compliance pack [S22]. Instead: a real end date, shown once and
   kept.
4. **Fake proof.** Invented reviews, screenshots of chats or results
   that never happened, stock photos presented as customers, borrowed
   testimonials. Instead: real, dated, permissioned proof, or none.
5. **Hidden, delayed or conditional unsubscribe.** A link in tiny grey
   text, a login needed to leave, a two-step form. Large senders
   require one-click unsubscribe and a spam rate under 0.3 per cent
   [S1]. Instead: a visible link, a header, one click.
6. **Pre-ticked consent and bundled consent.** One box that grants
   email, SMS and WhatsApp together, ticked in advance. Instead: one
   unticked box per channel, with the purpose in words.
7. **Personality or sensitive-trait guessing** from purchases or
   opens, used to choose offers (see
   [segmentation](../playbooks/segmentation-personalisation.md)).
   Instead: stated preferences.
8. **Bought engagement.** Paid or incentivised opens and clicks, or
   engagement pods of staff clicking to lift reputation. It corrupts
   the data you steer by and misleads mailbox providers. Instead:
   sunset inactive contacts ([frequency](frequency-sunset.md)).
9. **Marketing sent as a service message.** A "your order" template
   that also carries a sale, or a WhatsApp utility template used for
   an offer. Instead: send the offer as a marketing message to those
   who opted in.
10. **Spoofed or look-alike senders.** Sending as another brand or from
    a domain that fails authentication. Instead: your own domain with
    SPF, DKIM and DMARC (see
    [deliverability](../playbooks/deliverability.md)).
11. **SMS to numbers without prior consent.** TDRA acts against
    entities sending marketing SMS without it [S47]. Instead: opt-in
    by keyword or form; honour opt-outs.

## Failure modes

- Treating a refusal as the end: always offer the lawful alternative.
- A tool that "enriches" contacts adds data nobody consented to; ask
  where the data comes from before connecting it.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Warm-up networks and engagement pools

Never use a service that sends to swap addresses or fakes opens and
replies to build a sender name. It games the providers' own signal, it
breaks the consent rule, and a provider that notices will punish the
domain. Warm a domain only by the real-engagement ramp in
[volume ramp](volume-ramp.md).
