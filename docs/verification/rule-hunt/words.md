# Rule hunt: words, language, social and ads

Unit W-RULE-HUNT. Rules are taken only from `org/owner-noes/`,
`org/settled/` and the cards of `org/ledger-scope.json`. Under each rule,
"breaks" are the ways a page could break it without its words, written
before looking.

## Words and claims

- W1 superlatives (settled words: superlatives): best, first, leading only
  with proof in the claims log. Breaks: an example headline with a rank; a
  hook formula "the only ... in Dubai"; a template bio "#1".
- W2 invented figures and quotes (card 3g; 4hl; settled README figures).
  Breaks: an example with a result number, a review quote, a client count,
  "studies show"; a template that fills a number when none is filed.
- W3 compliance claims (settled: compliance-claims; card 4pj). Breaks:
  "certified", "approved by", "meets the law" offered as a trust line.
- W4 stock words, vague buttons (settled: banned-stock-words,
  cta-vague-labels). Breaks: an example button "Learn more"; sample copy
  using a listed word.
- W5 dashes, exclamation marks, AI word, lengths (settled: dashes,
  exclamation-marks, ai-word, ad-image-headline, static-headline-words,
  printed-words-by-piece; 4to, 4kl). Breaks: a model caption with several
  marks; "AI-powered" as selling line; a 12-word ad headline example.
- W6 rivals named (4zf, 4yb, settled: naming-rivals). Breaks: comparison
  table by brand; "better than X" hook; alternatives page pattern.
- W7 no promise about people's jobs (4zg). Breaks: "no need to hire",
  "replaces your marketing team".
- W8 cost, seats, models never told to a client (4bn, 4bh). Breaks: report
  template listing tools or agent hours.

## Language

- L1 asked every order, no default, none added or dropped (5bf, README).
  Breaks: "write in English", "add an Arabic version", "bilingual by
  default", a template with both languages fixed, English assumed when
  silent.
- L2 formal Arabic unless the client asks a dialect (4rh, 4um). Breaks:
  Khaleeji hooks as default, "sounds local", dialect by platform or age,
  Arabizi examples.
- L3 no Arabic in pictures (4qg) and no translated logo (4pu). Breaks: an
  image prompt with Arabic text; a transliterated wordmark step.
- L4 no human Arabic reviewer; unchecked Arabic is not shown (4cx, 4me,
  4wa). Breaks: "ask a native speaker", "client proofreads the Arabic".
- L5 Emirati dress and dialect not generated (4um, settled README).
  Breaks: a casting or prompt example in kandura; an Emirati voice.

## UAE only

- U1 4fq: no other country's law, calendar, regulator, market or dialect.
  Breaks: GDPR, FTC, Ofcom, EU or US rule as ours; Black Friday dates of
  another market; Saudi, Egyptian or British holidays; currency examples in
  dollars or pounds as the client's; "in the US" benchmarks as targets.

## Package and posting

- P1 two packages only: 16 and 30 pieces; 30 = 6 static, 8 carousels, 16
  videos (4hi, 4wn). Breaks: a sample calendar with another count or mix
  sold as a package; a third tier.
- P2 one piece is one post, same content on all platforms (4cl, 4df, 4uk).
  Breaks: a repurposing plan counting each platform; per-platform content.
- P3 cadence inside a package is the package count (settled: weekly-cadence).
  Breaks: "post daily", "5 to 7 a week" as our plan.
- P4 stories share every piece (4ul). Unused does not carry (4j). One free
  round; silence approves after 48 hours (5ba, 4ry). Breaks: "unlimited
  edits", "rolls over", "wait for written approval".
- P5 captions, hashtags, links: at most 5 hashtags; no link in Instagram
  captions (settled platforms). Breaks: "30 hashtags", "link below".
- P6 posting times from the account's own insights, UAE overlay under 40
  posts (settled best-time; 4gq). Breaks: a world table of best times.
- P7 price never stated by an agent (5ca, 4ro); no free offers. Breaks: an
  example proposal with a fee; "free audit" hook as ours.

## No sends, no lists

- S1 no email or WhatsApp campaigns (4uf, 4ho); no client list taken or
  mailed (README). Breaks: a lead magnet that collects emails for our
  sends; "upload your customer list" (custom audience, lookalike);
  newsletter as a deliverable; broadcast; win-back flow; "coming soon".

## Ads and replies

- R1 ad spend is the client's own, never in our price (4gr, 4hn).
- R2 replies only in the ads service, when the client says yes; never in
  WhatsApp or booking chats (4uo, 4gj). Breaks: content package "community
  management"; reply scripts inside the content service.
- R3 replies answered as they arrive; no human waits (4hr). Breaks:
  "batch replies twice a day".
- R4 urgent matter: one holding line, our replies wait (README). Breaks: a
  full public reply drafted for a crisis.
- R5 property ads need the permit; sector permits asked once (4hb, 4gk).
- R6 no call, meeting or monthly review call with the client (4wz).

## Studies

- T1 studies are ways of thinking, never templates: copy no timeline,
  caption or wording (4pk, 4ba). Breaks: "reuse this hook word for word",
  swipe files, competitor caption to adapt.
- T2 never name or copy a rival on client work (4yj, 4zf); outside
  benchmarks with source, period and sample, never a target (settled
  outside-benchmarks).

## Clashes of rules

- `owner-noes/words.json` 4yz says "instead: English"; 5bf (newer, settled
  README) says no default language. 5bf is followed: a page naming a
  default language is mended. Told to the lead.

## Candidate finder (step 3)

`node tools/rule-hunt-words-find.mjs <root> [rule]` lists sentences that
tell an agent to do what a rule may refuse, whatever words they use:
package, claim, send, language, person, replies. A reader judges each
line; the finder drops nothing and fails nothing.


## Proof by planted breaks (step 7)

- First reader: 3 of 5. The candidate finder was then added.
- Second reader, five new breaks: 5 of 5.

## Left for the lead

- Price figures in pages and owner terms while 5ca is being built.
- The open owner question `consumer-ad-arabic` and card 4yz, against 5bf.
- A fictional price and cut-down scope in
  managing-director/frameworks/pricing-models.md, and a "starter" option
  in managing-director/playbooks/pricing-and-packaging.md, against 4wn.
- Swapping posts for explainers inside an order in
  account-manager/examples/request-routing-tharwa.md, against 4wn.
- No rule text was found for "no client customer lists" beyond 4uf, 4ho.

## Not covered

- Candidates were judged from the matching lines and their context; not
  every candidate page was read whole.
- The finder's claim and replies lists were read through word filters.
- Banned stock words were not searched afresh.
