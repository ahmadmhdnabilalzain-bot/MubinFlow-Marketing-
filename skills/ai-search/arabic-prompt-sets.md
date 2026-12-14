# Arabic query variants and dialect prompt sets

Verified: 2026-12-10

Read when building the fixed prompt set for an Arabic or bilingual
client, or when an Arabic answer differs from the English one. The
rules for pages are in [Arabic and bilingual](arabic-and-bilingual.md);
logging and scoring are in [Measurement](measurement.md).

## Why a separate set

- Google runs AI Mode in Modern Standard Arabic [S39]; no first-party
  page says how Gulf colloquial or Latin-letter Arabic is handled, so
  test it rather than assume [judgment].
- An answer engine may reply in English to an Arabic prompt or the
  reverse, and cite different sources per language. Score each
  language apart; never blend [judgment].

## Build the set: 5 forms of one question

For each intent (30 to 60 intents for a full client; 10 for a
pilot [judgment]), write:

1. English, plain ("best laser hair removal clinic in Dubai").
2. Modern Standard Arabic, written as a person would type.
3. Gulf colloquial, in Arabic script (each phrase attested in Gulf use through
   the gulf-reader's attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`); do not machine-convert MSA).
4. Arabizi (Arabic in Latin letters and digits: "7abibi", "3ala").
5. Mixed: Arabic sentence with an English brand or category word,
   which is how many Gulf users type [judgment].

Add three modifiers where they fit the client: emirate or neighbourhood
(Jumeirah, Al Reem), price or "open now", and a female-address or male-address
form where the service is gendered. Done when each intent has all five forms,
the Arabic has passed the attested-usage check, and the sheet records the links
and dates.

## Running it

1. Fix the conditions: product and mode, location setting (a UAE
   IP or a UAE city), logged-out, new session, device. Log them.
2. Run each prompt three times on different days; answers vary
   [judgment]. Record the cited URLs, the named brands, the
   language of the answer and any wrong fact.
3. Score per language: appearance rate (share of runs where the
   client is named or cited), citation rate, first-position
   rate, wrong-fact count. Compare against two named
   competitors.
4. Done when the report shows the five forms side by side and
   names which form fails first.

## Reading the result

- Cited in English, absent in Arabic: the Arabic page is thin,
  missing, or lacks the Arabic brand name; fix the page, not the
  prompt [judgment].
- Present for MSA, absent for colloquial and Arabizi: add the
  colloquial phrasing to FAQs and reviews; do not stuff keywords.
- Answer gives the English-page fact on an Arabic prompt: facts
  differ between languages; run the
  [wrong facts playbook](playbooks/wrong-facts.md).
- Where the product does not answer Arabic at all, report "not
  supported in this product on this date" and stop; do not score
  it as a failure.

Guidance for marketers, not legal advice.


## Choosing the set size

- Brief: pilot or a pitch. 10 intents, five forms each, one run per
  prompt, labelled "pilot, not a baseline".
- Brief: retained client. 30 to 60 intents, three runs on separate
  days, monthly report per form.
- Brief: gendered service (clinic, salon). Add the address-form
  modifier to every intent; answers can differ.
- Brief: tight budget. Drop Arabizi first only if logs and Search
  Console show no Latin-letter Arabic queries; never drop MSA or
  Gulf colloquial for an Arabic-speaking audience [judgment].
- Why not buy a tracker for this: trackers' prompt lists are their
  own and rarely hold colloquial or Arabizi forms.
