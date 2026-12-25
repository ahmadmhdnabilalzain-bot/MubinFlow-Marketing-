# Tools the copywriter operates

Verified: 2026-12-14

Use for what each tool does for the role, what to set, what limits to
respect. Limits for ad fields live in
[platform specs](../platform-specs/SKILL.md); read them there on the day.

## Grammar, style and readability

- **Spell and grammar checkers**: set the language to English (UK). Use them for
  typos, not for voice; they push toward generic text. For Arabic, a checker
  catches spelling and spacing but not naturalness; the Arabic gate (4me) is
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
- **Assistants for drafting**: allowed for options and structure; every
  fact is verified against its source. Keep the claims log as the
  record.

## Keyword and search tools

- **Keyword Planner and similar**: you do not own the keyword choice;
  read the `keyword-map`. Use query data for wording, not volume
  alone.
- **Search results pages and autocomplete**: read the top results to
  see the format that wins and the entities they cover.
- **Search Console** (via the SEO Specialist): queries, clicks,
  impressions for your pages; use the query list to rewrite titles.
  Google may rewrite titles and snippets and sets no fixed length
  [S4][S5]. Read 14 December 2026: there is no limit on a title, and
  the title link is cut to fit the device width; Google chooses it
  from several sources [S17510].
- **SERP preview**: paste title and description to see truncation;
  confirm in the live result.
- **Arabic keyword tools**: check variants in the tool the SEO Specialist uses;
  verify spellings through the Arabic gate (4me) [judgment].

## Ad platform copy fields

Ask the PPC Specialist or Social Media Manager for the current
field list. The figures below were read on the dates shown; check
`platform-specs` on the day.

- **Google responsive search ads**: 3 to 15 headlines of 30
  characters and 2 to 4 descriptions of 90, two paths of 15; assets
  combine in any order, so each stands alone; text that must show in
  every ad goes in headline 1 or description 1 (headline 2 is Search
  only) [S36610], pinning is not recommended for most advertisers
  [S17500][S11]. Editorial rules
  apply to every asset [S7].
- **Meta ads**: primary text, headline and description fields, with
  truncation that varies by placement; read the preview; policy rules
  on attributes and health apply [S12][S13]. Read 14 December 2026:
  Facebook feed image ad, primary text 50 to 150 characters, headline
  27 [S20120]; Instagram feed, primary text 125, headline 40
  [S17518]; Reels primary text 44 [S20122]. These are Meta's
  recommended lengths, not hard stops.
- **LinkedIn single image ads**: introductory text 150 characters to
  avoid truncation (3,000 maximum, 10 emojis), headline 70 (200
  maximum), description 100 (300 maximum); the description shows only
  on small images or off the feed, so never put the offer there
  [S20121]. A figure is set in a pack file only here; other files link.
- **TikTok and LinkedIn ads**: policy-specific; claims need support
  [S18][S20]. TikTok in-feed, read 14 December 2026: a Spark Ad uses
  the organic caption, 4 lines shown; other captions carry no links,
  @ or hashtags; display name 20 characters [S20123].
- **Google Business Profile posts and product text**: short, factual;
  accuracy supports ranking and trust.
- **WhatsApp Business templates** (advice only; the client submits and
  sends them): authored in WhatsApp Manager or via
  API; each template needs a category (marketing, utility or
  authentication); only approved ones send [S16]. Read 14 December
  2026: utility must be non-promotional and tied to the user's order,
  account or service; a generic survey is not utility; mixed content
  is marketing. A template chosen as utility that WhatsApp judges to
  be marketing is approved as marketing, and a review can be asked
  for within 60 days [S17509]. What the API lets a program do: create
  and submit templates, read status.

## Email tools

We send no campaign or bulk email for anyone; this is advice for the
client's own tool.

- Klaviyo, Mailchimp or the client's tool: write in the editor's
  preview at mobile width; add preheader and plain-text part; check
  dynamic fields with fallbacks.
- Bulk-sender rules: Gmail and Yahoo require one-click unsubscribe and
  low spam-complaint rates [S21][S22]. Read 14 December 2026: spam rate
  under 0.3% for all senders; 5,000 a day to Gmail adds DMARC and
  one-click unsubscribe with a visible link [S17507]; Yahoo wants
  unsubscribes honoured within 2 days [S17508]. The client's own tool
  sets headers; advise the visible unsubscribe copy.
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

## Choosing

- Copy for a promotion on WhatsApp: write it as marketing; do not
  disguise it as utility to dodge the category [S17509].
- A search ad that must carry a legal line: pin it to description 1,
  not headline 3, which may not show [S17500].
- A title for search: write to the 55 to 60 character limit and the meta to 150
  to 155 (`docs/standards/seo-geo-bans.md`, item 87).
- Email under 5,000 a day to Gmail: the same 0.3% bar applies [S17507].

## Pitfalls

- Pinning the same line to every slot, which removes the test [S17500].

- Pasting text from a document into an ad tool and losing curly quotes
  or non-breaking spaces; re-check counts.
- Auto-correct changing brand names or Arabic spelling.
- Assistant-written text with invented citations: verify each.

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: 120 looks a task at the client's pages; at a rival's own website
  only a loop guard of 300 (4za); a failed look counts; 45 seconds a look;
  up to four pictures. Only the client's own site, a link given at intake,
  and a rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at no
  rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## What a senior opens, and how this agent gets the same result

The agent's own tools are `site_look`, `web_search`, `web_fetch`,
`platform_read` and the artifact tools; it runs no commands (where a page
says to run a check, the step loop runs it on your text) and opens
no logged-in app. For each tool a human senior uses, the route:

- **Figma or another design file**: not available. Work from the
  exported frame list or wireframe spec; return a string table keyed
  to frame names; the designer places it
  ([UX writing](frameworks/ux-writing-and-content-design.md)).
- **Platform search boxes and autocomplete** (Instagram, TikTok,
  YouTube): where the client offers it, their own user types the seed
  phrases and sends the completions with the date; the agent can read
  public pages with `web_search`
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
  generated presenter or voice (the
  ElevenLabs pack) does, or the client's own team, and the agent judges
  the take from a transcript. No shoot or creator can be ordered yet.

Website and landing-page copy: read the
[website guide](../website-guide/SKILL.md) (copy rules, never list) before
drafting or judging a page.
