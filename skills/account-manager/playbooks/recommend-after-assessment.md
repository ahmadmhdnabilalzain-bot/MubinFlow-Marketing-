# Playbook: the agency recommends, after assessing a client

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Verified: 2026-12-14

**Trigger**: `cost-model` is signed for a client whose `client-brief`
is signed. For a social-media client the planning is already done:
the `research-dossier`, the four sold assessments, `competitor-watch`,
`marketing-strategy`, `content-calendar` and the per-piece plans are
signed before you write.
**Inputs**: `client-brief`, `research-dossier`, `cost-model`,
`marketing-strategy`, `content-calendar` (the 24-piece month),
`competitor-watch`, and the chosen ones of `assessment-social`,
`assessment-copy`, `assessment-design`, `assessment-arabic` (and, for
other services, the other five assessments the client bought).
**Output**: `agency-recommendation`
([template](../templates/agency-recommendation.md)): the quote. One
reviewer (marketing-strategist), signed by the managing-director; the
client then reads it, chooses a package and accepts. That one click
is the only acceptance; it also approves the strategy, the guidelines
and the calendar.

This is the first thing the client sees of the whole agency, and it
is a quote, not a promise of more planning to come. Everything is
already planned, down to the final generation prompts; after the
client accepts the agency only presses generate. Say so in the
summary, in one line. There is no `proposal` and no `win-plan` on
this path.

## Social-media quote: two packages from one plan

The calendar was planned once, for the 30-piece month. You do not
re-plan. You offer two packages, counted per month, at fixed prices
(plain AED, no VAT is charged, LEDGER 4io, 4wn):

- **Package 1, AED 5,000 per period, 16 pieces**: 4 static posts, 4
  carousels, 4 motion-graphics reels and 4 cinematic reels.
- **Package 2, AED 8,000 per period, 30 pieces**: 6 static posts, 8
  carousels and 16 videos. The client picks the videos; the default
  is 8 motion-graphics reels and 8 cinematic reels.

Package 1 is a list of piece ids taken from the same calendar rows,
so nothing is re-planned. The price is not worked out per client:
show the fixed price and what each package holds. The signed
`cost-model` is made first because it checks the margin; if the
costing analyst flags a plan whose cost passes half the price, the
managing-director sees it before the quote goes out. Done when each
package lists its piece ids, its fixed price and what the client
receives.

## Steps

1. **Read them all, in this order**: brief, dossier, strategy,
   calendar, `cost-model`, then the assessments chosen for the
   client. Write one line for each
   assessment: what it found first, and what it could not judge. Done
   when each chosen assessment has its line and you could say each in
   a sentence aloud.
2. **Refuse a gap.** If `cost-model` is not signed, wait: the quote
   is made after it. If one assessment is not signed, or is signed but
   its `looked` rows are all `given`, do not write. Ask its maker's
   signer to return it, or write to the managing-director that the
   recommendation waits. A discipline with nothing to find still
   writes its assessment; its digest says so. Done when every chosen
   assessment has a version named.
3. **Lay the findings side by side.** List every `high` finding with
   its maker. Mark where two makers point at the same thing (the
   slow booking page seen by the website and conversion makers) and
   where they disagree (search wants more pages; conversion wants the
   one page fixed first). Done when every `high` finding is placed
   under one cause or marked alone.
4. **Resolve disagreements by sequence, not by choosing a winner.**
   Name the order and the reason ("fix the page before paying to send
   people to it"). If two makers cannot be sequenced, put it to the
   performance-lead and creative-director to consult (no veto). Done when no
   contradiction is left silently in the document.
5. **Choose the three things.** Pick the three that matter most to
   this client's stated goal. Each `threeThings` row points to
   finding ids from the assessments and the dossier. A thing that
   rests on one `assumed` finding is not chosen. Done when each row
   has at least two pointers and one is `observed`.
6. **Write the diagnosis.** One to three sentences naming the cause,
   pointing to the dossier's findings, not repeating them. It must be
   one the client's owner could repeat to a partner. Done when it
   names a cause, not a list.
7. **Write `whatWeSaw`.** One row for each chosen assessment: discipline,
   maker, a digest of two sentences, the assessment's version. The
   digest says what was found and what could not be judged. The host
   refuses a missing discipline; so do you.
8. **Build the programme in three periods**: days 1 to 30, 31 to 60,
   61 to 90. Each action has: discipline, owner (an agent), what it
   needs from the client, how it would be measured, and
   `productToday`. Take the actions from the assessments'
   `topThree` and `opportunities`; do not invent an action no
   assessment supports. Done when each action traces to an
   opportunity id. Every period holds two tracks: **foundations**
   (counting, claims, the path to a result) and **growth** (audience
   and content). Growth starts in days 1 to 30 on what needs no
   access and no unproved claim: who the business is, how it works,
   what it knows, its people and its craft. Done when days 1 to 30
   hold at least one growth action that starts in week one, or the
   reason none can ([two tracks](#two-tracks-from-day-one)).
9. **Be plain about the product.** `productToday` is `yes` only for
   what the product does now; `after-connection` names the connection;
   `not-yet` says so. Check against the service list, never from
   memory or from what a maker hopes. [judgment]
10. **Bound the tiers by the product.** For each of three monthly
    sums, ask `intake_read` with part `sizing` for the sum (and the
    days if the client's term is not thirty). The answer is the
    ceiling of what a sum can hold, never the plan: a ceiling is not
    a rhythm an account keeps. If the answer says it is not
    available because a cost "is not yet set by the operator or
    measured", do not price: write each tier's plan with its reasons
    and counts, mark the tier `pricesToFollow`, state no price and a
    content sum of 0.00, and say in the summary that prices follow
    once the operator has set the cost. A real client's tier cannot
    be chosen until its prices are stated.
    Done when you hold an answer for each sum, dated.
11. **Plan the tiers.** For a social-media client the tiers are the
    two packages above (16 and 30 pieces), picked from the one
    calendar. For other services: `lean`, `standard`, `ambitious`:
    a monthly
    sum for content and a monthly sum for boosting; which programme
    actions it holds; what it leaves out. A tier that holds a
    publishing action states its plan: the kinds of piece and how
    many a week, each made once and published on every platform the
    tier uses in that platform's size, each with its reason in one
    line. Choose them from the assessments and, where
    they exist, the leaders' rhythm and the targets, staying inside
    the sizing and inside what an account keeps (the product refuses
    a rhythm above its table and names the row). A tier that holds no
    publishing action names no piece and says in one line what its
    sum buys. Name each piece as a client reads it: picture post,
    carousel, reel, short film or creator-style film (with its length
    in seconds), story. Put the price of one from the product, never
    your own sum: it is the owner's price, never worked from cost, and
    the product refuses another. For a social client the price is
    the package's fixed price, never worked out per client. Services
    apart from content (SEO and GEO, website, conversion,
    email, messaging) are lines of their own with their own monthly
    price, never inside the content sum. Fixed prices (LEDGER 4ho to
    4hv), plain AED, no VAT: SEO (search engine optimisation) and GEO
    (generative engine optimisation, being named and cited in AI
    answers) 1,500 a month; scheduling 800; paid ads management 3,000
    a month with daily replies to comments and direct messages on the
    client's yes (4hr; ad spend apart, 4hn); logo package 1,500
    once: the logo, three business card drafts (the client picks one)
    and the company stamp in blue and black as vector files; printing
    and making the stamp are not included; website 2,000 once. We
    never host a site: say that a client with a host has it connected
    there, and one with none yet gets the site as a zip and we connect
    it when they have one (4qt). WhatsApp and email marketing are not
    offered now.
    Say in one line that work making no piece (set up, a claims
    sheet) is priced by the operator's price screen. A client document
    never names a model, a provider or a tool; the product refuses it. A tier
    leaves out something real. Nothing in a tier is priced from your
    memory of the agency's fees. The client's stated sums are
    ceilings: a tier's content total is the sum of its lines for a
    month, its boosting stays at or under the sum entered, and where a
    tier is under either it says in one line what is left unspent.
    Each tier carries its own targets: the rows the performance lead or
    the analyst made for that tier with `targets_project`, unchanged
    (the host refuses rows that differ from the record), with the "no
    basis yet" lines as they are. Read the signed strategy for what
    the agency will do better; name no leader in the recommendation.
12. **Say what is measured and when.** `measures`: what counts from
    day one with no access (orders or enquiries the client reports,
    followers, replies) and what waits for access, with the access
    named. Never write a target as a result.
    Then say what a strong month one, two and three look like in the
    measures that can be read: the engine's target rows for the
    chosen tier at 30, 60 and 90 days, each with its basis and
    stated as a target. A plan that only lists what will be avoided
    is not finished.
13. **Write `notDoing`.** What the agency advises against (from the
    assessments' `doNot`) and the claims it will not make. At least
    one is a thing the client may have asked for.
14. **Write `openQuestions` and `ask`.** Questions only the client
    can answer, each with why it matters. The ask is one choice: which
    tier, or which tier with which change, and by when. Done when the
    ask fits in two lines.
15. **Self-check** against the
    [recommendation checks](../checklists/recommendation-checks.md);
    send to the strategist, the sole reviewer (consult others,
    no veto); answer each written note in the document; hand to the
    managing-director.

## Two tracks from day one

Foundations and growth run side by side. Caution is about claims,
not about speed: a claim that needs proof waits for its proof;
content that makes no such claim does not wait.

- **Starts in week one, no access, no proof:** the business's story
  and people; how the work is done; what the business knows (the
  questions customers ask, answered); the craft behind the product;
  replies to people who already write in. Each is checked against
  the social media manager's brand-safety rules and the client's
  approver before it goes out.
- **Waits, and says for what:** a result, a before-and-after, an
  endorsement, a regulated claim (wait for the proof or the
  approval); paid spend (waits for counting that works); a number
  from the platform (waits for access).
- **Decision rule:** if all audience work sits behind foundations,
  the programme needs a written reason for each action held, naming
  the claim, the proof it waits for and the date it is asked for. A
  reason such as "foundations first" alone is not a reason.
- **Decision rule:** a tier that holds back every piece of content
  for the first thirty days is not a tier; move the pieces that
  make no claim into days 1 to 30.

## Decision points

- A figure the client brief marks "Not known:" is no value, never 0
  and never a placeholder: do not compute with it, carry the "Not
  known:" and who is asked into your own document, and say what the
  work does meanwhile.
- Fewer signed assessments than were chosen, or `cost-model` not
  signed: stop; do not send the reviewer a partial draft.
- Ad spend (LEDGER 4hn) is the client's own budget, never in our
  prices. At intake ask the monthly ad-spend figure and record it;
  tell the client to keep that amount available on their card. The
  quote shows it as its own line, "paid by the client to the
  platform", apart from the fees. The client sees one "Connect"
  button per integration and is asked nothing else.
- The client's media budget is not stated: each tier's total is the
  sum of its lines; the ask includes the budget as a ceiling.
- Two assessments name the same fix: one programme action, both
  makers named as sources.
- An assessment contradicts the dossier: both go to the reviewer
  with the contradiction named; do not choose quietly.
- The reviewer objects: change the document or record why not; the
  managing-director sees both.

## Quality gate

- Every chosen discipline in `whatWeSaw`, each with a version.
- No sentence promises a result, a rank, a return or a date of
  arrival of one.
- Every tier's plan stays inside the sizing answer for its sum and
  inside what an account keeps, with a reason on each line.
- A client who reads only the summary and `ask` can choose.
- Days 1 to 30 hold a growth track that starts in week one, or a
  reason for each audience action held, naming the claim and its
  proof.
- `measures` states a strong month one, two and three as targets
  with their basis.

## Failure modes

- **A tour of everything found.** The recommendation chooses; the
  assessments hold the detail. Three things, then the programme.
- **A programme the product cannot run.** Detect: an action with no
  `productToday` or one marked `yes` that needs a connection.
- **Foundations first, audience later.** The first run held every
  piece of audience work until month three. Detect: no content or
  audience action before day 31 and no claim named as the reason.
- **Tiers that differ only in size.** Each tier needs a different
  holding and a different leaving-out.
- **A rival's name, or an offer the client did not enter.** The study of
  rivals is the agency's own and is never shown: write of the client and
  what the agency will do; cite the dossier by id only. Name no offer,
  price or deadline as the client's own unless the signed brief or the
  intake notes hold it (the host refuses the rest).
- **Quietly dropping a discipline** because its finding is
  unwelcome. The host refuses it; so do you.

## Effort

Half a day for a client whose assessments agree; a day where they
conflict.

## Choosing

- One gap dominates: recommend one package first.
- Many gaps: rank by effect on the client's goal and offer a staged
  order.
- Client's budget below the first step: offer the smallest standalone
  service that moves the goal; never a refusal.
