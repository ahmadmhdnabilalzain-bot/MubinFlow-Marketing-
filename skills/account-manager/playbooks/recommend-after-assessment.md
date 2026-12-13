# Playbook: the agency recommends, after assessing a client

Verified: 2026-12-06

**Trigger**: the `research-dossier` and all the assessments chosen for
the client are signed, for a client whose `client-brief` is signed.
**Inputs**: `client-brief`, `research-dossier`, and the chosen ones of
`assessment-social`, `assessment-copy`, `assessment-design`,
`assessment-arabic`, `assessment-search`, `assessment-paid`,
`assessment-conversion`, `assessment-lifecycle`, `assessment-website`.
**Output**: `agency-recommendation`
([template](../templates/agency-recommendation.md)); six reviewers
(marketing-strategist, marketing-analyst, project-manager,
creative-director, performance-lead, operations-manager), signed by the
managing-director; then the client reads it and chooses.

This is the first thing the client sees of the whole agency. It is not
the strategy: the strategy comes after the client chooses. Say so in
the summary, in one line.

## Steps

1. **Read them all, in this order**: brief, dossier, then the
   assessments chosen for the client. Write one line for each
   assessment: what it found first, and what it could not judge. Done
   when each chosen assessment has its line and you could say each in
   a sentence aloud.
2. **Refuse a gap.** If one assessment is not signed, or is signed but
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
   performance-lead and creative-director in the review. Done when no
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
11. **Plan the tiers.** `lean`, `standard`, `ambitious`: a monthly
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
    your own sum: it is the cost times the operator's multiplier, and
    the product refuses another. Services apart from content (search
    optimisation, website, conversion, email, messaging) are lines of
    their own with their own monthly price, never inside the content
    sum. Say in one line that work making no piece (set up, a claims
    sheet) is priced by the operator's price screen. A client document
    never names a model, a provider or a tool; the product refuses it. A tier
    leaves out something real. Nothing in a tier is priced from your
    memory of the agency's fees. The client's stated sums are
    ceilings: a tier's content total is the sum of its lines for a
    month, its boosting stays at or under the sum entered, and where a
    tier is under either it says in one line what is left unspent.
    Every priced line states `monthlyCount` (its weekly count over a
    month: weekly times 30 over 7, whole pieces) and `monthTotal`
    (that count times its price). The tier states `categories` (one
    for each kind and length, with its count in the month and its
    total) and `totalMonthly`: its content sum, each service and its
    boosting sum. The product refuses another figure and names the
    right one.
    Each tier carries its own targets: the rows the performance lead or
    the analyst made for that tier with `targets_project`, unchanged
    (the host refuses rows that differ from the record), with the "no
    basis yet" lines as they are. Read the signed `win-plan` for what
    the agency will do better; it is internal, so name no leader in the
    recommendation.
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
    send to the six reviewers; answer each written note in the
    document; hand to the managing-director.

## The proposal and the study

The client reads a proposal, not an audit. Build it last, from what the
steps above settled.

1. **Weigh every platform.** For each of Instagram, Facebook, TikTok,
   YouTube, LinkedIn, Snapchat, X and Google Business Profile write
   in or out with one line: the audience there for this field in the
   Emirates (the uae-market pack), the client's present accounts, the
   leaders' presence. The smallest option uses at least two platforms
   that are in, the middle at least three, the largest at least four;
   fewer only where the table shows fewer are right, said in one line.
2. **Make each option a mix.** Short films, carousels, single pictures
   and stories on each platform that has them; the smallest option has
   every kind at a lower count; no option is one kind repeated. A kind
   its platforms offer and it leaves out is said, with a reason.
3. **Write the proposal** in this order: the opportunity for this
   business in one paragraph; the three things that cost it customers
   today, each one sentence with what it is worth fixing; the first
   30, 60 and 90 days, three lines; the three options, each at most
   90 words; what we need from you, one line pointing at the
   questions; one next step and its date. At most 450 words before
   the options. The host counts and refuses more.
4. **Write to win.** The client's customer and gain first, our method
   second; plain confident sentences. No list of caveats: what is not
   known goes to the one line "what we need from you". Still no
   guarantee, no promised result, a target only with its basis, no
   model or tool named, no rival named.
5. **The study is an appendix.** Do not rewrite the assessments: the
   host builds the appendix from the signed ones, and the client may
   open it.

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
- Fewer signed assessments than were chosen: stop; do not send
  reviewers a partial draft.
- The client's media budget is not stated: each tier's total is the
  sum of its lines; the ask includes the budget as a ceiling.
- Two assessments name the same fix: one programme action, both
  makers named as sources.
- An assessment contradicts the dossier: both go to the reviewers
  with the contradiction named; do not choose quietly.
- A reviewer objects: change the document or record why not; the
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
- The proposal is within 450 words before the options and 90 words
  an option, reads as a proposal and not as an audit, and the
  platform table weighs all eight.

## Failure modes

- **An audit with a price list.** A proposal that lists what is wrong
  with no gain, or hedges every line. Detect: caveats in the
  paragraphs, the method before the customer. Return it to yourself.
- **Two platforms and one kind.** An option that is pictures on
  Instagram and LinkedIn. Detect: the platform table holds more in,
  or a kind the platforms offer is missing without a line.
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
