# New pages (LEDGER 4kl): about, marketing, contact, privacy, terms

Made by in-session subagents (Sonnet): copywriter, arabic-editor,
quality-reviewer. Copy in src/pages/*.js; the marketing line in
src/source.js changed (no "AI").

- Arabic editor: fixes applied (10 small edits: terms wording, one
  repeated word, a vague pronoun, a missing full stop).
- Quality reviewer: fixes-needed, one blocking (the thank-you showed at
  load: CSS display beat `hidden`). Fixed. Notes fixed: the contact
  lede and description no longer promise a reply; the language switch
  keeps ?sector=; the email field is left-to-right in Arabic.
  The "GEOg SEO" read in Arabic is the Arabic "و" between the two
  Latin words in right-to-left order; left as written.
- Held for the owner (quality reviewer Q6): the UAE Data Office
  complaint route; "no cookies", "no automated decisions", "not
  directed at children"; terms: age 18+, law as applied in Dubai,
  Arabic prevails; the accessibility testing statement. Legal text
  should be read by the owner or a lawyer before release.
- Bar checks on all 12 pages and home with the scene forced: PASS.
- Click-through (tools/links.mjs): 16 internal links answer 200 on
  every page, en and ar; the form preselects ?sector=, shows errors,
  shows the thank-you and posts nothing.
- The form posts nowhere (see src/contact.js TODO); delivery waits for
  the owner's inbox. The thank-you promises nothing.

## Round 2 (quality reviewer): PASS
Thank-you hidden at load, errors, ?sector= kept on the language switch,
email left-to-right, no promise of a reply, no AI wording, no phone, no
sideways scroll, 14 URLs 200. Notes: kicker clip in a full-page capture
is the sticky header, not a viewport fault.
