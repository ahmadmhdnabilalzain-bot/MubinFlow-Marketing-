# Playbook: the weekly search-term waste review

**Trigger.** Every week for each live Search campaign; twice a week
for the first month, and daily in the first 72 hours
([launch](launch-72h.md)).
**Inputs.** The search terms with spend, clicks and conversions for
the window, `measurement-plan`, the client's brand words, the list of
current negatives, the allowable cost per result from the plan.
**Output.** A short list of proposed negatives, each with its reason
and the spend already seen, inside the weekly `paid-report`.

## The idea

Money leaks where the searcher's meaning and the offer part ways. The
report finds three leaks and proposes a negative for each; you
decide and the client releases. It cannot judge value, only spend
and conversions, so you bring the judgement.

The three leaks: terms that cost money and never converted, terms
whose words show intent the offer cannot meet (jobs, free, course),
and brand words turning up in campaigns that are not the brand
campaign.

## Steps

1. **Pull the window.** Seven days for a busy account, fourteen for a
   quiet one; leave out the last two days when conversions lag
   ([conversion lag](../frameworks/conversion-signals.md)). Done when
   the window and its lag are written beside the numbers.
2. **Set the line before you look.** A term is waste evidence once it
   has spent about twice the allowable cost per result with no
   conversion, and has at least five clicks [judgment]. Set it from
   the plan, not from what the list looks like.
3. **Run the report.** Read three numbers first: spend read, spend
   proposed away, and its share. A share under 5 per cent means the
   account is tidy; over 15 per cent means the structure or match
   types are wrong, and the fix is above the negatives
   ([match types](../frameworks/match-negatives.md)).
4. **Judge each proposal, do not accept the list.**
   - *No conversion.* Ask if the conversion actually counts. A term
     with a form fill that was spam is not a good term; a term with
     none yet may be a call or a WhatsApp chat the tracking misses.
     Check [spam leads](spam-leads-fake-forms.md) before blocking.
   - *Wrong intent.* Safe to block as phrase at campaign level. Read
     the Arabic terms too: the same idea arrives in Arabic spellings
     and transliterated English, and a negative does not match close
     variants, so add each form on its own.
   - *Brand leak.* Do not block blindly. The proposal moves the
     search to the brand campaign; first check the brand campaign is
     live and has budget, or blocking only removes your own sales.
5. **Mark the opposite list.** Terms that converted well in the wrong
   ad group or at a high cost are not waste; they are keywords to add
   as exact in the right group. Waste review that only removes is half
   the job.
6. **Send for release.** Negatives change what real people can see, so
   they ride a `release_request`, as a batch with the reasons. Log the
   date and the terms in the change log; read the effect after a
   week, not the next morning.

## Decisions

- **A converted term is never waste, but it may be bad.** The report
  keeps converted terms off the list. If conversions are page views or
  junk, fix the signal first and rerun.
- **Block narrow before wide.** An exact negative removes one search; a
  broad negative can remove a whole market. Prefer exact, then phrase;
  broad needs a reviewer's check.
- **Do not chase small money.** A term with AED 12 spent on a daily
  budget of AED 600 is noise. The line in step 2 exists so the list
  stays short enough to read.
- **A shrinking list is the goal.** If the same leak returns after two
  weeks, the cause is in the keywords, the match type or an
  automation that broadens them ([automation controls](
  ../frameworks/automation-controls.md)), not in the negatives.

## Quality gate

Each negative has a text, a match type, a level, a reason and the spend
that justified it; nothing converted is on the list unless the
conversion was shown to be false.

## Failure modes

- Blocking a brand word in the campaign that would have caught it.
- Adding English negatives only, in a market that searches in Arabic.
- Reading a week with a holiday as the normal week; check the calendar.
- Trusting "saves" as a forecast. It is spend already seen, not future
  money.

## Effort

Twenty minutes a week once the line is set; an hour in the first month.

## Traps

1. Blocking a term that converts through a call the tracking misses.
2. Adding a negative in one language only.
3. Exact-match negatives that miss plural and close forms.
4. Reviewing a window with the newest two days included.

## Read on the vendor page, 2026-12-14

- Negative keywords do not match close variants: a negative broad
  "flowers" blocks "red flowers" but not "red flower". Add each plural
  and synonym as its own negative. Casing and misspellings are covered
  [S16910].
- Negative broad blocks a search holding all the words in any order;
  phrase blocks the words in order, with extra words allowed; exact
  blocks only the exact words with nothing added [S16910].
- Symbols: only &, accents and * count. A full stop is ignored, a minus
  in front of a word makes it ignored, and a comma or ! @ % ( ) ? is an
  error. "socks & shoes" and "socks and shoes" are different negatives
  [S16910].
- A search longer than 16 words can still show an ad when the negative
  sits after the 16th word [S16910].
- Account-level negatives apply to all eligible Search and Shopping
  inventory, so a blunt word there removes a whole market [S16910].
- The search terms report leaves out terms with too little query
  activity, for privacy, so the report never shows every cost line; the
  total beside the list is the check. Conversions in the report and in
  search terms insights differ by conversion lag [S16911].
- Dynamic Search and Shopping terms show the match type Exact and no
  keyword; do not read that as an exact-match keyword [S16911].

- A leak that returns after you add the negative may be an
  auto-applied recommendation adding broad match keywords again; read
  the account's History tab for auto-apply before adding more
  negatives [S18804].
- Search partner traffic is in the search terms report; the partner
  site list is not. Read the Content suitability placement report for
  sites, then exclude a site rather than a word [S18805][S18806].
- Asset text counts too: callouts and sitelinks cannot repeat ad text,
  so a negative never fixes a repeat policy refusal [S18801].

## Choosing

- Weekly review: fits any account over AED 100 a day. Daily review
  fits only the first 72 hours. A monthly read fits an account under
  AED 1,500 a month.
- Campaign-level negatives: fit intent leaks (jobs, free). Account
  lists fit words that never buy for the client. Ad-group negatives
  fit routing a term to its best group.
