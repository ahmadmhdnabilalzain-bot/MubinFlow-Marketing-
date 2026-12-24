# Label the piece

Read for any piece that a generator, an AI edit or a synthetic voice
touched, before it is released. You write the `disclosure-record`;
the client's authorised user sets the toggles and releases (release
level, `LEDGER.md` 4a).

## Trigger

A piece reaches the final check and its plan, attempt record or
creator declaration shows any AI step. Also: a platform rule changes
while a campaign runs (step 9).

## Inputs

`generation-plan`, `video-deliverable` or `design-deliverable` (the
piece and its sign-off record), the attempt records, the creator's
declaration where a creator made it, the rule pages of each platform
the piece will run on.

## Steps

1. **Build the chain.** From the plan and attempt records list every
   tool that touched the piece, in order, with what it did. Add the
   non-AI hops that rewrite the file. Done when each asset id of the
   piece appears with its tools, or `not known: <tool>`.
2. **Classify each asset.** One of: `generated` (made by a model),
   `edited` (a real original changed by a model in a way a viewer
   would notice), `minor` (clean-up, resize, colour, noise), `none`.
   The rule for what counts is in
   [compliance](../../compliance/SKILL.md), file
   `ai-generated-content`; cite it, do not restate it. The piece takes
   the strictest class among its assets. Done when every asset has a
   class and the piece has one.
3. **Stop cases first.** A real person's face or voice without
   consent, a public figure, a national symbol, a minor: the verdict
   is `stop` and the route is the creative director to compliance.
   Done when each is answered yes or no.
4. **Read each rule page.** For every platform and placement
   (organic, paid, boosted creator post) open the platform's page
   and write the action and the date read. Done when no row is
   older than 7 days at release [judgment].
5. **Write the visible label.** Wording in each language of the piece
   ("Made with AI", "مُنشأ بالذكاء الاصطناعي"). Placement rules:
   - inside every crop the piece will be cut to. From a 16:9 master of
     1920 x 1080 the 9:16 centre crop is 608 px wide, the 4:5 crop
     864 px;
   - text at least 3 per cent of the short side high and 4.5:1 against
     its ground (WCAG text contrast [S1]) [judgment];
   - on screen for the whole shot of a generated element, at least 3
     seconds [judgment];
   - outside the zones the platform covers with its own interface.
   Done when each ratio has a row and the label sits inside its box.
6. **Test the label.** Crop test: render each ratio and read the
   label. Re-encode test: encode twice at the lowest delivery
   bitrate, scale to 360 px wide, ask the frames viewer
   `words-on-screen-readable`
   ([the viewer](../frameworks/reading-the-viewer.md)).
   Done when both pass or the failure is written with its row.
7. **Read the marks.** Fill the mark ledger
   ([marks](../frameworks/marks-through-the-chain.md)). Done when every
   hop says kept, dropped or `assumed`.
8. **Set the platform actions for the client.** List the native
   toggles and the caption line for each platform. You set none of
   them. Done when each platform row names who sets it and when.
9. **Watch for a change.** List the pages you read and the day you
   next re-read them: every 7 days while a campaign runs
   [judgment]. When a page changed since the record: hold new
   releases of every affected piece the same day, compare the change
   with each record row, list the live pieces it touches, issue a new
   version of the record, and send both to the creative director and
   compliance. The client decides whether a live piece is edited or
   taken down (release level, `LEDGER.md` 4a).

## Decision points

- Class `minor` for every asset: record `no label due`, with the
  evidence, and still list the pages read. Not a skipped record.
- Realistic person who never existed, in an ad for health or finance:
  hold it and tell the client why; it is avoided, not escalated,
  whatever the platform rule says.
- The platform says it labels paid media itself: still put our
  visible label on a photorealistic person [judgment]; the platform
  may miss it and the viewer should not depend on it.
- A creator will not accept a label: the piece does not run.

## Quality gate

The record has no blank field. Every action cites a page and a date.
The label passed both tests. The client's authorised user is named
for each toggle.

## Output

`disclosure-record`, in the layout of
[the template](../templates/disclosure-record.md). Examples:
[picture](../examples/disclosure-record-picture.md),
[film](../examples/disclosure-record-film.md),
[voice](../examples/disclosure-record-voice.md).

## Failure modes

- Label inside the 16:9 master, outside the 9:16 crop: found by the
  crop test; the fix is a new position, made by the maker.
- Record trusts the credentials: found when the ledger says
  `assumed` and the action says "covered by metadata".
- Rule read from a news summary: found when the page date is blank.
- A rule changes on 2 December 2026 and the record is older: see
  step 9 and the worked rule in the film example.

## Effort

A single picture: 20 minutes. A film with two languages and four
ratios: 60 to 90 minutes. A rule change across a live campaign: half
a day.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Strictest class wins: one `generated` asset makes the piece
  `generated`; why: the label is about the piece a viewer sees.
- Rule page unreadable today (login wall, rendering): mark the row
  `not checked`, hold the platform, release the others; never write
  an action from memory.
- Boosted creator post: read the paid rule, not the organic one.
- A stop case (a real person's face or voice without consent, a
  public figure, a national symbol, a minor): `stop`, route to the
  creative director before any label work.
- Label wording: both languages of the piece; the short form where
  the platform sets a toggle, the visible line where it does not.

## Traps

- A label inside the 16:9 frame only: the 9:16 crop cuts it off.
- A rule row more than 7 days old at release.
- Calling a noise or colour pass `edited` and over-labelling, or
  calling a face swap `minor` and under-labelling.

## Platform rule pages read on 2026-12-14

Read at step 4; the next re-read is due within 7 days of any release.

- **YouTube** (`AI use` field, YouTube Studio, Attributes): required
  when the piece shows a real person saying or doing what they did
  not, alters a real event or place, shows a realistic scene that did
  not occur, or has music as the main focus. Non-realistic or minor
  edits need none. YouTube may add its own label for its GenAI tools,
  C2PA metadata or detected content, so a stripped or kept C2PA mark
  changes what the viewer sees. Disclosure alone does not limit
  audience or earning. [S16310]
- **TikTok** (creator label "Creator labeled as AI-generated"):
  labelling is required for realistic AI images, audio and video, and
  encouraged for fully generated or significantly edited content
  (a person made to do or say what they did not, a face swap).
  Labelling an unaltered piece with it breaches the terms, so a
  `minor` class piece is not labelled. Content made only with TikTok's
  own AI effects is labelled by TikTok. [S16311]
- **Meta** (Facebook, Instagram): the business help page tried
  (`/business/help/320561735107187`) returned "page doesn't exist", so
  no Meta action is stated here; the earlier reading stays and is
  `[unverified]`. Re-read from the Meta ads help centre before a Meta
  release.
