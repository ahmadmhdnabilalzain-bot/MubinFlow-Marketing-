# The search finds by meaning: proof

Made by `node tools/meaning-proof.mjs --write`. The answer counts
when a right section is among the first five.

- word search alone (the old fallback): 1 of 20
- whole search (words, two meaning models, reranker): 7 of 20

## Why it ran on words only

The pieces are Python ones (tools/rerank-requirements.txt) with models
pinned by revision and SHA-256 (tools/model_pins.py) and an index built
by tools/build-embeddings.mjs. Only the production image did any of
it: no setup step here or in GitHub. The search then warned and went
on with words, by design, and nothing read the warning.

## What runs where

- a machine: `pnpm install` (or `npm run search:setup`); the first
  index build takes about half an hour and runs in the background
- GitHub: the `search` job of check.yml sets up and runs this proof
- hosting: packages/host-prod/deploy/Dockerfile, as before
- a real making or reviewing step stops with the reason when a stage
  cannot run (after one retry); other steps record it on the run, and
  the pool proof lists those runs

## The questions

- m01 (website): words missed, whole missed
  "nothing on the client's pages may look bought off the shelf"
  answer: website-guide/owner-guide-2.md
- m02 (website): words found, whole found
  "how far can a hairline go before the screen stops drawing it"
  answer: creative-director/frameworks/minimum-line-widths.md
- m03 (website): words missed, whole found
  "a card that reflows by the room its column gives it, not the window"
  answer: space/breakpoints-and-containers.md
- m04 (website): words missed, whole missed
  "parcels refused unpaid at the door: what should our experiment watch"
  answer: cro-specialist/uae.md
- m05 (logo-and-identity): words missed, whole missed
  "will the symbol still read when tiny and printed in a single ink"
  answer: logo-designer/SKILL.md
- m06 (logo-and-identity): words missed, whole found
  "facts we must not print for a company until it vouches for them"
  answer: what-we-never-state.md
- m07 (logo-and-identity): words missed, whole missed
  "an invented woman in local traditional clothing on a hoarding"
  answer: out-of-home/restricted-content-flags.md
  answer: out-of-home/review-checklist.md
- m08 (social-content): words missed, whole found
  "somebody stole the Insta login, how do we get it back"
  answer: library/m6/account-recovery.md
- m09 (social-content): words missed, whole missed
  "the founder wants the post to jump out more, what do they mean"
  answer: account-manager/frameworks/feedback-translation.md
- m10 (social-content): words missed, whole missed
  "words to show at the very start of a video so it gets found"
  answer: copywriter/frameworks/social-search-words.md
- m11 (seo-geo): words missed, whole found
  "can we spin up a near-identical little page per neighbourhood"
  answer: seo-specialist/checklists/seo-geo-rubric.md
  answer: seo-specialist/frameworks/arabic-english-search-craft.md
- m12 (seo-geo): words missed, whole missed
  "pay people to praise us so that chatbots recommend the shop"
  answer: ai-search/third-party-citations.md
- m13 (seo-geo): words missed, whole found
  "a chatbot repeats an untruth about us: how to hide the old page"
  answer: ai-search/playbooks/wrong-facts.md
- m14 (social-campaigns): words missed, whole missed
  "a flood of furious replies under our advert, what happens first"
  answer: community-manager/playbooks/run-a-comment-crisis.md
- m15 (social-campaigns): words missed, whole missed
  "may we text everyone on an old list who never agreed to hear from us"
  answer: compliance/electronic-marketing-choosing.md
- m16 (social-campaigns): words missed, whole missed
  "the buyer asks us to knock something off the price before signing"
  answer: negotiation-scope.md
  answer: present-strategy.md
- m17 (ugc-photo-video): words missed, whole found
  "need the person's signature before their face is in our footage"
  answer: compliance/people-consent-in-media.md
- m18 (ugc-photo-video): words missed, whole missed
  "copy somebody's speaking voice with software for the narration"
  answer: compliance/people-consent-in-media.md
- m19 (ugc-photo-video): words missed, whole missed
  "does a person who films reviews for money need official authorisation"
  answer: compliance/advertiser-and-creator-permits.md
- m20 (ugc-photo-video): words missed, whole missed
  "must viewers be told a computer made a scene that never happened"
  answer: compliance/ai-generated-content.md

## Still weak

The answer key was written before any meaning result was seen and
was not widened afterwards, so it is narrow: a right passage not in
it counts as a miss. A miss here is a search still to improve.
