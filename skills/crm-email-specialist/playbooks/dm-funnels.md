# Playbook: social commerce and DM funnels

**Advice only for funnels and campaigns: not a service we sell.** Comment
and DM replies are sold inside paid ads: within 15 minutes, any hour,
from the client's reply sheet. WhatsApp chats are not answered.

Verified: 2026-12-10

Trigger: a client wants comments, story replies, ads or link-in-bio to
start an automated direct-message (DM) conversation that ends in a
sale, a booking, a lead or a WhatsApp opt-in.

Inputs: the post or ad and its goal, the client's offer and approved
claims, `brand-guidelines`, `community-rules`, the CRM and its fields,
the [lead-source taxonomy](../frameworks/lead-source-taxonomy.md), the
team that will answer humans (named), opening hours.

Who owns what: the social media manager owns the content and the call
to comment; the community manager owns moderation, replies and shop
questions; this role owns the funnel logic, consent record, limits,
hand-off to the CRM or WhatsApp, and the measurement. Name those packs
in plain text in the spec; write nothing for them.

Limits and platform rules are in
[DM platform limits](../frameworks/dm-platform-limits.md); read it
first. The agent cannot run a DM tool. It writes the spec; the client's
operator builds it and automated readers test it
([build hand-off](platform-build-handoff.md)).

## Steps

1. Fix the one job and the exit. One funnel, one outcome: an order, a
   booked consultation, a qualified lead, a WhatsApp opt-in. Write the
   exit as a CRM event (`dm_order_click`, `dm_booking`,
   `dm_whatsapp_optin`). Done when the exit is one line and has an
   event name.
2. Choose the entry. Comment keyword on a post or reel (private reply),
   story reply or mention, DM keyword, Click-to-Direct ad, profile
   button. Use a comment keyword for reach posts, an ad entry when you
   buy the audience (its window lasts up to seven days [S90]), a DM
   keyword when you already have the conversation. Done when the entry
   and its window length are written.
3. Design the keyword. One keyword per post, in the language of the
   post, with the other language as an alias (`GUIDE`, `دليل`). Match
   on contains, ignoring case, diacritics and the hamza forms
   (`أ إ ا`), and add the Arabizi spelling people use. Avoid words
   people use anyway (`YES`, `INFO`, `OK`). Add two negative rules:
   skip a comment that is only the keyword in a tag chain, and skip
   accounts that already have the reply. Done when 20 real comments
   from the client's last posts are replayed against the rules and 18 or more
   match as intended [judgment].
4. Write the handshake. A private reply is one message per comment
   [S91], so the first message does three things only: say who is
   writing and that it is automated, say what comes next, and offer a
   button or a one-word reply. The person's tap opens the window for
   the rest [S91]. Done when the first message is under 300 characters
   in each language and ends on a button.
5. Write the link-in-DM step. Send the link only after the tap. Use the
   client's own domain or a short link on it. Add UTMs per post:
   `utm_source=instagram`, `utm_medium=dm`, `utm_campaign=<post id>`,
   `utm_content=<keyword>`, matching the taxonomy. The link opens in
   an in-app browser: test checkout, login and WhatsApp deep links there
   and on both phone operating systems. Done when the page loads under
   three seconds on mobile data and the UTMs reach the CRM fields.
6. Qualify with at most three questions, each answered by a button.
   Ask for a phone number or email only at the step that needs it and
   say why. Never ask for health, payment or identity-document details
   in a DM. Done when every question changes the next step; a question
   that changes nothing is deleted.
7. Capture consent. Promotion beyond the thing asked for needs its own
   opt-in, in the thread, in plain words: "Reply YES to get our offers
   here on Instagram". Offers by WhatsApp or email need that channel's
   own opt-in, collected on the channel or a form
   ([consent](consent-and-preferences.md)). Record: the person's
   Instagram-scoped id, time, post id, keyword, exact wording version,
   channel. Done when the consent row exists for a test person and a
   later export shows source and date.
8. Write hand-over rules. A person takes over when: the person types
   `human`, `agent` or `موظف`; two replies in a row fail to match;
   a price, refund, complaint, medical or legal question; a negative
   word list hits; the order value is above the client's limit. Name
   who answers, their hours and the reply time you promise. Outside
   hours, say when the person will answer and keep that promise. A
   person who needs more than 24 hours uses the Human Agent window
   [S90]. Done when the hand-over test passes on five trap messages.
9. Write the stop rules. `STOP`, `إيقاف`, `unsubscribe` or a block ends
   the funnel for that person and tags the contact; nothing is sent
   again. Send each person at most one funnel per post. Pause the funnel
   when complaints, blocks or "spam" replies pass the client's limit
   (start at 2 per 100 conversations [judgment]), when stock or
   capacity is gone, or when Meta restricts the account. Done when the
   pause switch has a named holder and a tested path.
10. Plan capacity. Hours to clear the comments = keyword comments / 750
    [S93]. Human minutes = hand-over share x conversations x minutes per
    conversation. If the human minutes exceed the team's day, lower the
    reach (do not boost the post) or switch the funnel to a waiting
    message. Done when the plan states peak comments, clear time and
    human hours.
11. Test on a test account with a role on the app: 12 cases (each
    keyword and alias, a wrong word, an emoji, a double comment, a
    non-follower, an Arabic reply, a hand-over trigger, a stop word, a
    link tap on each phone system, a late reply after 24 hours, a
    deleted comment). Read the Arabic thread right to left, with
    numbers and AED amounts correct. Done when all 12 pass with
    screenshots.
12. Release. A new funnel is prepared for the client's release, with the
    spec, the test screenshots, the consent wording and the capacity
    plan. A standing release covers a repeat of an approved funnel on a
    new post with the same offer and audience, nothing else.
13. Read. For 48 hours watch replies, taps, link clicks, hand-overs,
    stops and complaints. After a week read the exit event, not
    DMs sent: DM count is a cost, not a result
    ([metrics](../frameworks/metrics-after-mpp.md)).

## Cost and limits

- Tool fee: usually per contact or per month; read the live page the
  day you quote it [unverified].
- Break-even: orders needed = tool fee and human cost / contribution
  per order. Rimal's contribution is AED 53.59 an order, so a
  funnel costing AED 1,000 a month, whatever its fee, needs 19 orders
  from it to cover itself (1,000 / 53.59 = 18.7).
- Contacts in the tool grow with every commenter: archive people who
  stopped, bounced or never tapped after 90 days [judgment].

## Worked example: Rimal Roastery, a V60 reel

Goal: first orders from a brewing reel. Keyword `RECIPE` with the alias
`وصفة`. First private reply: "Hi, this is Rimal's assistant (an automated
reply). Tap to get the V60 recipe card." The tap opens the window. The card
follows with the starter-bundle link (`utm_content=recipe`). Question one:
"Beans or capsules?" by button, used to choose the link. Consent: "Want our
new roasts by WhatsApp?" opens a form that takes the number and the WhatsApp
opt-in, stored as `dm_whatsapp_optin` with the wording version. Hand-over: any
question on delivery date or a refund goes to Omar's inbox, 09:00 to 18:00. No
discount is offered in the DM: a discount needs the client's approval and
permit check ([compliance](../../compliance/SKILL.md)). The reel brings 3,000
keyword comments; clear time is 4 hours (3,000 / 750), so the post's caption
says "your recipe arrives within a few hours".

## Worked example: Sahaab Skin Clinic

A clinic's keyword `LASER` sends only text Dr Reem approved, plus the
booking link. No result, price promise or "before and after" appears
in the DM. A question about pregnancy, medicines or a rash goes to
Faisal the same day and is never answered by the funnel. A "comment to
win a free session" post is a sales promotion: stop and check the
permit first.

## Quality gate

Entry, keyword list, first message, link with UTMs, consent wording
and CRM fields, hand-over and stop rules, capacity plan, 12 test
results, release gate and holder of the pause switch.

## Output

A funnel spec in the client file, attached to the `lifecycle-map`
sign-off request.

## Failure modes

- A viral post: the queue runs for hours and people comment again.
- Keyword collisions between two live posts.
- A link that works in a browser but not in the in-app browser.
- The funnel answers a medical or refund question.
- Contacts added to the newsletter because they commented.
- A giveaway keyword with no permit.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
