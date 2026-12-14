# Playbook: Instagram Stories

Verified: 2026-12-10

## Trigger

Use when planning the weekly Stories, setting up Highlights, or when
Stories views fall. For feed and reels see
[Instagram](platform-instagram.md); for the video craft see the
video-production pack's Stories methods.

## Inputs

`content-pillars`, `community-rules`, the released calendar, the
account's story insights.

## Facts that shape the plan

- Stories show for 24 hours; Highlights keep a story on the profile
  until you remove it, and only people who can see your Stories see
  Highlights. [S169]
- Story insights: views, viewers, interactions (replies, shares,
  sticker taps, link taps), accounts engaged and profile activity.
  Insights stay for two years; the expired story itself does not.
  [S166]
- Sticker tray: poll, emoji slider, questions, quiz, countdown, link,
  mention, location, product, hashtag, Add Yours, and more; not every
  sticker works on reels or reaches every account. [S163]
- A boosted story must be a single card with no polls, quizzes, music
  or link stickers; location, hashtag, countdown, tappable text and
  a mention sticker are allowed. Keep the paid version plain. [S172]
- The Graph API cannot post link, poll or location Story stickers
  (feed posts, carousels and Reels can carry a caption poll by API:
  see [Instagram specs](../../platform-specs/organic/instagram.md));
  stickered stories go out from the app, released by the client. See
  [platform specs](../../platform-specs/SKILL.md).

- Story captions: the Instagram sticker help page lists a Captions
  sticker in the tray; it does not say how the caption displays
  [S38003]. The publishing reference (updated 28 Sep 2026) lists
  `caption` for "image, video, or carousel" and gives the Story
  request only media, `media_type` and `user_tags`; it does not say
  what the API does with a Story caption [S39600]. For a Story from
  the app use the sticker; for a scheduled Story burn the words into
  the frame and test first. The API facts are in
  [Instagram specs, Stories](../../platform-specs/organic/instagram.md).
  Detail and checks:
  [vertical cutdowns](../frameworks/vertical-cutdowns.md). Story alt
  text is not described on a page read today [unverified].

## Steps

1. Set the weekly jobs: one proof story, one question, one behind the
   scenes, one action (link sticker) as a floor [judgment]. Done when
   each has a slot in `content-calendar`.
2. Write each story as an arc of three to five frames: hook frame,
   one idea, one prompt. The first frame states the topic in text, as
   the audience sees it with the sound off. Done when frame 1 reads
   alone.
3. Pick the sticker by the answer you need: poll for a two-way choice,
   slider for degree, questions for ideas and quotes, quiz for
   myth-busting, countdown for a dated event. One interactive sticker
   per frame. Done when the answer will change a decision.
4. Share a new feed post to Stories only when the frame adds
   something (a question, the reason, a face), not a bare repost
   [judgment].
5. Publish in the account's best slots (see
   [best time](../frameworks/best-time-to-post.md)). The UAE weekend
   is Saturday and Sunday: test weekend mornings against weekday
   evenings in the first two weeks [judgment].
6. Handle replies: a reply arrives as a DM. Answer the same day inside
   the window in [inbox and DMs](inbox-and-dms.md); log the questions
   as content ideas.
7. Refresh Highlights monthly: name by customer question (Prices,
   Booking, Results with consent, Team); retire stale ones; cover
   art in brand colours that survives the circle crop.

## Decision points

- Frame drop-off: if viewers fall by more than half by frame three,
  shorten the arc to three frames and move the point to frame one
  [judgment].
- Poll results and the permit: a poll that gives a prize needs the
  competition check in the [UAE file](../uae.md).
- Patient or child faces: consent first; see the
  [creator and shoot permits](../checklists/creator-and-shoot-permits.md).

## Quality gate

[Pre-publish checklist](../checklists/pre-publish.md).

## Failure modes

- A daily-Story rule for its own sake: three weak frames a day lower
  views. Keep volume to what the client can make well.
- A poll with no use: if the answer changes nothing, drop it.
- Highlights never updated: the profile shows last year's offers.

## Effort

About 3 hours a week for four to five stories, with assets supplied.

## Advanced method: the frame-drop read

Open each story's per-frame view counts and mark the first frame where
views fall by more than half. If it is frame one, the topic line is
wrong; if frame three or later, the arc is too long. Change one thing
the next week, and read at seven days. A story set read only by total
views hides where the arc breaks.

## Traps

- A boosted story with a poll or link sticker: not allowed in the paid
  version; keep it a single plain card [S172].
- Story insights read after two years have gone: export the figures
  you need [S166].
- A Highlight cover that does not survive the circle crop.
- Two interactive stickers in one frame.
- Reposting the feed post as a bare story.

## Choosing

- A myth to bust: quiz sticker. Not a poll.
- A choice between two options: poll. Not a slider.
- A dated event: countdown. Not a plain text reminder.
- A paid story: one clean card. Not the organic stickered story.
- A client who wants a link on every frame: one action frame a week.
  Not a link on every frame.
