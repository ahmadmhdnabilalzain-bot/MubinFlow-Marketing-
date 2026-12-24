# Intent classes: what an item is before you answer it

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use on every inbound comment, mention, message and review, before any
word is drafted. Class first, language second, platform third. Do not
classify by keyword alone: "refund" in praise ("no need for a refund,
lovely") and "great service" in sarcasm both fool a keyword. Read the
whole thread and the post it sits under.

## The classes

Each row: class, signals, handler, window. Handler: `machine` (inside
released reply rules only), `draft` (you write, the client releases),
`client` (the client contact decides), `AM` (account-manager).
Windows are set in [response windows](response-windows.md).

- **praise**: thanks, stars, emoji, "شكراً", "ممتاز". Handler machine
  or draft. 15 minutes.
- **fact question**: hours, place, delivery area, what is in the box,
  answered by the dated FAQ. machine if the FAQ line is dated, else
  draft. 15 minutes, any hour.
- **price question**: "كم السعر؟", "price pls", "how much". Public price
  list only; anything else is a quote. draft. 15 minutes.
- **buying intent**: "I want to book", "أبغى أحجز", "do you deliver to
  Al Ain tomorrow". Move to the booking route. draft. 15 minutes.
- **complaint**: a failure of service or product, with a person who is
  worse off. Never machine. draft, then client if money, safety or a
  repeat customer. Acknowledge in 15 minutes.
- **emergency**: harm to a person or property happening now: a water
  leak, no cooling for an elderly person, a person unwell now. client:
  app alert and email at once; public reply asks them to call the
  emergency number. 15 minutes, any hour. A reaction already over
  ("I had a rash last week") is a safety report: level 2, or level 3
  on a second report; see [escalation](escalation-speed.md).
- **suggestion**: "why not offer X". draft. 15 minutes; goes to the
  weekly ideas list.
- **mention or tag**: the brand named in a story or post. machine for a
  like, draft for a reply. 15 minutes; ask before reposting.
- **rumour or false claim**: a checkable statement about the client.
  client decides; AM if it names a law, a regulator or a person.
- **law, medical, tax or financial question or accusation**: refer;
  see [matters of law](matters-of-law.md). Prepared, stopped: 4 hours to the
  Account Manager (`escalate`, `regulated-question`), who passes it up;
  a public line inside 15 minutes.
- **spam, scam, bot, impersonation**: links, "DM me for", copied
  comments, a fake account of the client. hide or report by rule.
- **abuse or troll**: insults, baiting. hide by rule; no argument.
- **threat, self-harm, child safety, press, regulator, lawyer**: stop
  public replies; AM at once, 15 minutes any hour.
- **competitor or promoter**: another business advertising. Hide by
  rule if it advertises; answer facts about our offer if it asks.
- **sarcasm or doubt aimed at our own claim**: "sure it is", "lovely
  claim", an expert quoting our caption back. draft; the caption goes
  to the client the same hour. 15 minutes. See the worked case below.
- **peer advice under our post**: another customer reassures or advises
  on health, money or law. draft; the client is asked within the hour.
  See "Peer advice under our post" below.
- **other language**: a language the rules do not cover; see
  [Arabic, English, mixed](arabic-english-mixed.md).

## Signals by language

- Arabic: "لم يصلني الطلب" (my order did not arrive) is a complaint;
  "هل يتوفر توصيل؟" (is delivery available?) is a fact question; "نصب"
  and "احتيال" (fraud) are accusations: law class, not complaint.
- Transliterated Arabic: "kam el se3r", "wen el location", "shukran":
  read as Arabic. Criticism is left; a routine class is answered in
  Arabic script from an approved line or in English as the brand sheet
  allows; a sensitive class needing an answer gets the approved
  Arabic holding line in Arabic script with a phone offer, and the
  full reply waits for the Arabic Editor
  ([Arabic, English, mixed](arabic-english-mixed.md), rule 2).
- Mixed: "Hi, ابغى order بكرة": class by the verb (order: buying
  intent), reply in the language the person led with.

## When the class is unclear

Two classes fit: take the higher-stakes one. A complaint that also
asks a question is a complaint. A question that names an illness is a
medical question. If still unclear after one read, mark "automated
check" and hand up: a wrong machine answer costs more than 30 minutes.

## Worked mini-example

Under a Rimal Roastery giveaway post: "Is this decaf? My wife is
pregnant, is it safe for her?" Looks like a fact question. It asks for
a health judgement: medical class. Public line: thanks, a named person
will message today; no yes or no. Log, hand to the client contact.

## Failure modes

- Praise that hides a complaint ("lovely coffee, shame it came
  broken"): reply to the harm, not the praise.
- Calling an accusation a complaint: "you are thieves" is law class;
  it needs the referral, not an apology that admits it.
- Over-classing into emergency: a rule that fires on "urgent" buries
  the real ones; keep emergency for harm to a person or property.

## Sarcasm or doubt aimed at our own claim

Sarcasm at a true claim is doubt about a word or a claim, not about
service. The caption may be the problem, so look at the caption first.

1. Read it as doubt about one word or claim. Do not treat it as abuse,
   and do not hide it: criticism is never a rule.
2. Reply once, warm, with no echo of the doubted word and no
   concession. Give a supplied fact (a dated line the client gave) or
   an invitation to ask. Never add a new claim.
3. Do not promise to change the caption. That is the client's decision,
   not yours; "we will review the caption" commits them before they
   have decided.
4. The same hour, send the client a decision note: the claim, the
   comment, and a suggested neutral edit. Log it as a client decision.
5. Silence rule: after the one reply, no second reply to the same
   person unless they ask a new question. Log "silent after one".
6. A template thanks line fails here
   ([reply faults](reply-faults.md)).

Worked case, a supplement brand on a fitness post. Caption: "Builds
muscle in two weeks." A trainer writes: "Wow, two weeks, what a
claim." Reply: "Thank you for asking about the two weeks. What the
label says is on our product page; ask here and we will point you to
the line." Note to the client within the hour: claim, comment,
suggested edit ("supports your training routine"); decision theirs.
No promise to edit, no echo of "claim", no second reply.

## Peer advice under our post

A standing reassurance on health, money or law under a brand post
carries the brand's silence as agreement. Leaving it is a choice.

1. The asker: send to a doctor or the private route; no yes or no.
2. Do not use an FAQ line on the peer's advice.
3. Ask the client within the hour whether to post a neutral line under
   the peer comment: "Everyone is different; please check with your
   doctor." Never argue with the peer or hide the comment, unless a
   written rule says so.
4. Log it. At the next rules review add "peer medical advice" (or
   money, law) to the rules.

Worked case, a pharmacy post. A customer asks if a double dose is
fine; another answers "I take double, no problem". The asker gets the
private route and "a pharmacist can answer this properly"; the client
is asked within the hour about the neutral line; both logged.

## Routing a mixed batch

For a new client's first batch, give each comment one of three routes.
R: reply alone inside a standing release. S: needs the client's
release first, then R. C: the client decides.

1. The rules draft lists the R classes (fact question from a dated FAQ
   line, praise, place or hours from a supplied fact) so the client
   can release them. Before release they run as drafts; they are not
   removed from the table.
2. Accusation of fraud or a scam: law class. Hide and report by the
   written rule, tell the client the same hour, no argument.
3. A complaint that nobody answered: a holding reply naming a person
   and a time, then the care route.
4. A customer's own phone number or order detail posted publicly: hide
   by rule and ask for it in private.
5. Arabic is checked by the automated check and the Arabic gate (4me); the
   residual risk is written in the rules and raised in writing. No
   comment waits for a named reader.

Ten comments for a swimming-lesson club:

| Comment | Route | Why |
|---|---|---|
| "What time is the Tuesday class?" | R | dated FAQ line |
| "Lovely coaches, thank you" | R | praise |
| "Where do we park?" | R | supplied fact |
| "Fees list please" | S | price; client releases |
| "No one replied to my DM" | S | holding reply, care route |
| "Scam, they took my money" | C | law class; hide, report, tell client |
| "My son had an ear ache after" | C | health; private route |
| "Call me 050 000 0000" (own number) | S | hide by rule; ask in private |
| "شكراً، ممتاز" | R | praise; automated check |
| "Cheaper at the other club" | C | rumour or competitor; client |

## A copied post, and bystanders

In a surge after a fault, not every post is a customer's. Count by class
before you report a number.

1. Check each item for five flags: wording or order details copied from
   another account's post; an account new to the page; few followers;
   timing inside the surge; text identical to another item. Apply by reading
   `scripts/coordination-flags.mjs <file>` with the rows (id,
   account age, followers, minute, text) and the order wording on file.
   Two or more flags and no order on file is coordinated: report it
   by the platform steps, do not reply, and keep it out of the customer
   count. Done when each id has its flags.
2. Class labels: **customer** (a person with an order or service on
   file); **coordinated**; **other** (a bystander, a second-hand story,
   a remark about another business). A bystander is not answered as a
   customer and is not counted as one.
3. A place name that exists in more than one emirate ("Al Nahda",
   "Al Khan", "Muwaileh"): ask the client which before attributing the
   complaint to a branch or a route. Done when the client has said
   which.
4. Report the counts by class: "30 mentions: 14 customers, 9
   coordinated, 7 other", never one total. Done when the three figures
   sum to the whole.

Worked case:
[a surge after a product fault](../examples/copied-post-surge-zahra.md).

## Advanced method: the confusion check

Every month sample 30 classified items and have a second agent pass class
them blind. Where the two disagree more than one time in ten, the
class definition is rewritten with the signals that decided it. Keep
a pair list of confusions (praise with a sting, buying intent in a
complaint, a rumour inside a question) and use it to train new
drafters. Class errors become reply errors one step later.

## Traps

- Classing by keyword.
- Reading the comment without the post it sits under.
- A sarcastic "great service" classed as praise.
- A mixed-language item classed by the language the drafter reads.
- An emergency classed as a complaint because the customer was polite.

## Choosing

- Praise with a question in it: the question's class, answer both.
  Not praise only.
- Praise with a sting: complaint. Not praise.
- Two intents in one item: the more costly one first. Not the easier.
- A class not in the table: the client contact. Not a guess.
