# Arabic query variants and dialect prompt sets

Verified: 2026-12-14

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
- Present for MSA, absent for colloquial and Arabizi: report it; add
  colloquial phrasing to FAQs only where the client asks for dialect.
  Never write reviews; do not stuff keywords.
- Answer gives the English-page fact on an Arabic prompt: facts
  differ between languages; run the
  [wrong facts playbook](playbooks/wrong-facts.md).
- Where the product does not answer Arabic at all, report "not
  supported in this product on this date" and stop; do not score
  it as a failure.


## Product settings read 2026-12-14

- Google AI Mode lists the United Arab Emirates among supported
  countries and Arabic among supported languages [S14054].
- AI Mode splits a question into subtopics and searches each at once
  (query fan-out) [S14054]; so one Arabic prompt may trigger searches
  in other forms or languages. Log the cited pages, not only the
  answer text.
- ChatGPT search works signed out, uses an approximate location from
  the IP address, and optional device location is off by default
  [S14055]. A prompt run from a UAE IP is not the same as one run
  from a London office; log the location setting.
- ChatGPT may rewrite the query into targeted queries sent to search
  partners, and with memory on may add saved facts to the query
  [S14055]. Run tests logged out, memory off, so one person's
  history does not shape the answer.
- Answers and citations can be incomplete or outdated; open each
  cited page before scoring it [S14055].

## Advanced methods

1. Intent ledger. One row per intent with the five forms, the page
   expected to answer it, and the fact it must contain; the ledger
   is frozen for a quarter so scores stay comparable.
2. Form-gap read. Compute the appearance rate per form; the largest
   gap between MSA and Gulf colloquial is the finding, not the mean.
3. Citation language matrix. For each form count cited pages by page
   language; an Arabic prompt answered by English sources points to
   a thin Arabic page.
4. Variance control. Run each prompt three times on separate days and
   report the range; a single run is an anecdote.
5. Attested-phrase hygiene. Only use colloquial phrases confirmed by
   the gulf-reader check; an invented phrase tests the tester.
6. Search-volume anchor. Rank intents by Search Console impressions
   in Arabic and English where the client has data, so the set
   follows real demand, not the writer's taste.

## More Choosing

- Brief: Arabic-speaking audience, shop. Full five forms; Arabizi
  only if logs or Search Console show Latin-letter Arabic.
- Brief: expat-heavy audience, English-first. English and mixed forms
  first, MSA second. Why not Gulf colloquial first: demand is lower.
- Brief: client wants a "ranking in AI" number. Give appearance rate
  per form with its range. Why not one score: it hides the failing form.

## More traps

- Running prompts on a signed-in account with memory on.
- Blending Arabic and English runs into one rate.
- Using a VPN exit outside the UAE and calling it UAE results.
- Counting an answer as present when the brand appears only in the
  prompt text.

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
