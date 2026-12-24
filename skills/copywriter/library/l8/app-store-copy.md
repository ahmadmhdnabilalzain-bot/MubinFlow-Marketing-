# Playbook: app store copy

Advice only: not a service we sell.

Verified: 2026-12-14

## Trigger

A brief asks for the listing of an app on the Apple App Store or Google
Play. Technical specs (screenshot sizes, rating forms) sit in the
platform specs and app-marketing packs (named in plain text); this file
is the words.

## Inputs

The app's one-sentence job, the three outcomes users report, the
review themes, the competitors' listings, the claims log (a finance or
health app needs its adviser's lines), and the languages shipped.

## What the stores publish

- Apple: promotional text up to 170 characters, editable without a new
  submission; description up to 4,000 characters, plain text; keywords
  up to 100 bytes; the app is searchable by app name and company name,
  so repeat neither in keywords; names of other apps or companies are
  not allowed; "what's new" up to 4,000 characters [S9700]. Name and
  subtitle limits were not shown on the page read: get them from App
  Store Connect on the day.
- Google Play: app name 30, short description 80, full description
  4,000 characters; repetitive or irrelevant keywords can lead to
  suspension [S9701].
- Arabic characters count as bytes for Apple keywords: an Arabic word
  spends more of the 100 bytes than a Latin one.

## Who submits
The copywriter writes and hands over the listing fields; the client's
authorised user submits them. Apple: submitting for review needs the
Account Holder, Admin or App Manager role; the Marketing role manages
artwork and materials, not the submission [S35442]. Google Play:
publishing to production needs the Release to production permission;
editing listing text and graphics is a separate permission, Manage
store presence, and Admin holds all [S35443]. The agency holds no
seat and never logs in as the client. Hand over: fields in the store's
own order, with each limit counted after NFC ([text hygiene](
../../checklists/arabic-text-hygiene.md)); the client's user pastes,
previews and presses submit. Done when the hand-over says who submits
and on what date.

## Steps

1. Pick the one job and the one reader. Done when the listing's first
   line names the outcome, not the category.
2. Write the first screen: Apple promotional text or Play short
   description. It is the headline for the store. Done when it works
   alone.
3. Write the description in blocks: outcome, three features each as a
   benefit with its proof, trust (licence, security, support), how to
   start. Done when no feature is listed without its benefit.
4. Choose keywords from the search terms users type (store search
   suggestions, review wording), not the brand's vocabulary; each
   term once; no competitor names. Done when `store-copy-check`
   passes.
5. Write "what's new" as the user's gain, not the engineer's change.
6. Write screenshot captions as a story in order: one claim each, six
   words or fewer where the layout is tight
   (sizes: platform specs pack).
7. Write Arabic separately; check the right-to-left preview and the
   byte budget.
8. Run the checker, then the claims check.

Apply by reading: `scripts/store-copy-check.mjs apple fields.json "<app name>"`.
It checks lengths, byte budget, repeats of the app name and words of
two characters or fewer, using the limits above.

## Choosing

- A new app: outcome-led first line and three benefits; no long
  history.
- An app with reviews: lead with the review theme users already praise.
- A regulated app (money, health): shorter, with the adviser's lines
  and no outcome promise.
- A game or entertainment app: feeling and example, then features.

Why not a keyword-stuffed description: Play can suspend it and Apple
searches the name already [S9700] [S9701]; the reader leaves.

## Traps

- "The best app" and "No. 1" with no source.
- Rating or download claims copied from a competitor.
- Release notes that read "bug fixes" for every version.
- An Arabic listing translated from English with the wrong keywords.

## Quality gate

- Every field inside its limit with the date read; keywords by bytes.
- First screen stands alone; each feature carries its benefit.
- Claims logged; both languages checked in preview.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
