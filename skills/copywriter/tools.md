# Tools the copywriter operates

Verified: 2026-12-06

Use for what each tool does for the role, what to set, what limits to
respect. Limits for ad fields live in
[platform specs](../platform-specs/SKILL.md); read them there on the day.

## Grammar, style and readability

- **Spell and grammar checkers**: set the language to English (UK). Use them for
  typos, not for voice; they push toward generic text. For Arabic, a checker
  catches spelling and spacing but not naturalness; the attested-usage check is
  the check.
- **Readability scoring** (Flesch-style): a smoke alarm. The Flesch
  formula weights word and sentence length only and is built for
 English. Do not set targets on it; it is no help for Arabic [judgment].
- **Style guide checklists**: the house style in
  [British house style](frameworks/british-house-style.md); the
  client's own guide overrides.
- **AI-text detectors**: never use as a gate; one study found them
  biased against non-native English writers [S50]; another found
  them neither accurate nor reliable [S51].
- **Assistants for drafting**: allowed for options and structure; a
  person verifies every fact. Keep the claims log as the record.

## Keyword and search tools

- **Keyword Planner and similar**: you do not own the keyword choice;
  read the `keyword-map`. Use query data for wording, not volume
  alone.
- **Search results pages and autocomplete**: read the top results to
  see the format that wins and the entities they cover.
- **Search Console** (via the SEO Specialist): queries, clicks,
  impressions for your pages; use the query list to rewrite titles.
 Google may rewrite titles and snippets and sets no fixed length [S4][S5].
- **SERP preview**: paste title and description to see truncation;
  confirm in the live result.
- **Arabic keyword tools**: check variants in the tool the SEO Specialist uses;
  verify spellings through the attested-usage check [judgment].

## Ad platform copy fields

Ask the PPC Specialist or Social Media Manager for the current
field list; this pack does not restate limits.

- **Google responsive search ads**: 3 to 15 headlines and 2 to 4
  descriptions, with the character limits in `platform-specs`; assets
  combine in any order, so each stands alone; asset ratings suggest,
  not decide; heavy pinning is discouraged [S11]. Editorial rules
  apply to every asset [S7].
- **Meta ads**: primary text, headline and description fields, with
  truncation that varies by placement; read the preview; policy rules
  on attributes and health apply [S12][S13].
- **TikTok and LinkedIn ads**: policy-specific; claims need support
  [S18][S20].
- **Google Business Profile posts and product text**: short, factual;
  accuracy supports ranking and trust.
- **WhatsApp Business templates**: authored in WhatsApp Manager or via
  API; each template needs a category; templates are reviewed
 automatically and only approved ones send [S16]. What the API
  lets a program do: create and submit templates, read status. Pitfall:
  a utility-looking template with promotion is categorised as
  marketing [S16].

## Email tools

- Klaviyo, Mailchimp or the client's tool: write in the editor's
  preview at mobile width; add preheader and plain-text part; check
  dynamic fields with fallbacks.
- Bulk-sender rules: Gmail and Yahoo require one-click unsubscribe and
  low spam-complaint rates [S21][S22]; the CRM Specialist sets headers,
  you supply the visible unsubscribe copy.
- Vendor subject-line studies are correlational or give no method
  [S23][S24]; test locally.

## Testing tools

- Platform A/B features and experiments: one variable at a time,
 hypothesis and metrics fixed first [S48]. Sample-size
  calculators take the baseline and the smallest effect worth
  detecting [S47]; avoid peeking [S46].

## Collaboration and file handling

- Deliver `copy-deliverable` as one document with versions; keep Arabic
  in UTF-8 and check that pasted Arabic keeps its order and no
  invisible characters break it.
- Share design notes with the Graphic Designer: counts, line breaks,
  RTL order.
- Use the client's CMS preview for pages; do not paste unreviewed text
  into live systems.

## Pitfalls

- Pasting text from a document into an ad tool and losing curly quotes
  or non-breaking spaces; re-check counts.
- Auto-correct changing brand names or Arabic spelling.
- Assistant-written text with invented citations: verify each.

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## What a senior opens, and how this agent gets the same result

The agent's own tools are `site_look`, `web_search`, `web_fetch`,
`platform_read` and the artifact tools; it runs no commands and opens
no logged-in app. For each tool a human senior uses, the route:

- **Figma or another design file**: not available. Work from the
  exported frame list or wireframe spec; return a string table keyed
  to frame names; the designer places it
  ([UX writing](frameworks/ux-writing-and-content-design.md)).
- **Platform search boxes and autocomplete** (Instagram, TikTok,
  YouTube): the client's own user types the seed phrases and sends the
  completions with the date; the agent can read public pages with `web_search`
  and `web_fetch`, which are not the app's own search
  ([social search](frameworks/social-search-words.md)).
- **TikTok Creative Center, YouTube Studio, Instagram insights**: the
  first is a public page the agent may try to read; the others are
  account-holder views, so ask for an export.
- **Google Docs suggestions and comments, tracked changes**: not
  available; show changes as a before-and-after table with a reason
  per row ([mentoring](playbooks/mentoring-and-editing-writers.md)).
- **Term bases and translation memory** (CAT tools): not available;
  keep the client's term list as a table in the deliverable and apply
  it by hand.
- **Subtitle files** (SRT, VTT): the agent writes the text and the
  breaks; the `edit` package loads and times the file.
- **Calendar and scheduling tools**: not available to the copywriter;
  the date status line per asset is the hand-off
  ([seasonal copy](playbooks/seasonal-copy.md)).
- **Speaking the line**: the agent cannot voice or time a read; a
  creator, the client's own face, a generated presenter (the
  ElevenLabs pack) or an agency person does, and the agent judges the
  take from a transcript.
