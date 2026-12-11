# Playbook: LinkedIn (company page and executive profiles)

Verified: 2026-12-06

## Trigger

A client sells to businesses, hires, or has a senior person who is
the public voice (Tharwa Advisory: Hessa, managing partner). Start
here before planning LinkedIn posts or letting a tool post for anyone.

## Inputs

`content-pillars`; `copy-deliverable`; `design-deliverable`; the list
of executives who will post, with their consent in writing.

## Facts to plan with

- A post holds up to 3,000 characters; longer text belongs in an
  article. [S21]
- Document posts (the carousel format on this network): 100 MB, 300
  pages, formats PDF, PPT, PPTX, DOC, DOCX. [S22]
- Images: 5 MB each, 1080 px wide recommended, up to 20 in one post.
  [S23]
- Page video: 3 seconds to 10 minutes, up to 5 GB, MP4 among the
  supported types; MOV is no longer supported. The help page was last
  updated years ago, so test an upload before promising a length. [S24]
- Page posts can be scheduled from 1 hour to 3 months ahead; events,
  multi-photo posts, reshares and polls cannot be scheduled, and a
  scheduled post cannot be promoted until it is live. [S25]
- LinkedIn says it is upgrading feed ranking with sequence models and
  language models that read what a post is about and how a member's
  interests move; it names profile details and engagement history as
  inputs. [S26] It publishes no weights and no Page versus profile
  reach figure; treat claims about either as [judgment].

## The hook on LinkedIn

LinkedIn's video tips say to show what you want seen in the first 10
seconds, because attention drops after that; many members watch with
sound off, so burn in subtitles; 7 to 15 second videos saw up to a
300 per cent lift in completion (LinkedIn's own data, 2025, method not
given). It suggests testing one variable at a time: length bands (short
with a loop or cliffhanger; about 30 seconds with the point in the
first 5; a minute or more for story or teaching) and an introductory
line that calls out the audience. [S177] For text, the hook is the two
lines above the "see more" cut. A named audience ("If you run a
finance team in DIFC...") is the opening LinkedIn itself suggests, fit
for B2B only. The 10-second window is the platform's, not the hook
rate window; read both. [judgment]

## Steps

1. Split the work: the company page publishes proof and news; each
   executive profile publishes opinion and lessons in first person.
   Done when each voice has a written scope of three topics.
2. Plan two to three page posts and two executive posts a week for a
   four-week test [judgment]. Done when the calendar shows who
   posts what and each executive has approved their own posts as the
   client's approver.
3. Choose the format by job: document post for teaching (one idea per
   slide, 8 to 12 slides), text post for a view, video of 30 to 90
   seconds for a person speaking, poll only when the answer will be
   used. Done when each post has a format reason in the calendar.
4. Write the first two lines for the "see more" cut; check them on a
   phone. Done when the promise sits above the cut.
5. Publish through the native scheduler or the approved tool. An
   executive's account is posted from by the executive or by an
   assistant with consent; never from a shared login. [S31]
6. Comment on peers' posts as the executive for 15 minutes a day;
   replies in the first hour carry the post (practice, [judgment]).
7. Log it in the `publishing-log`. Done when the live URL is logged.

## Decision points

- Executive will not post: do not ghost-post as them without their approval
  and consent; run a company page plus employee reposts instead.
- Audience is below 1,000: reach comes from the executives' network
  and comments, not page followers.
- Regulated claims (tax, audit, investment): every post carries the
  date it applies from and no promise of outcome; the client's
  expert signs it.

## Automation boundaries

LinkedIn's agreement bans bots and scripts that scrape, message or
inflate engagement, and its help page bars third-party software that
automates activity. [S31][S32] Scheduling inside the native tool or an
approved API partner is fine; auto-commenting, auto-connecting and
auto-DM are out. The Community Management API is a vetted product with
a development tier (500 requests per app and 100 per member) and a
standard tier needing review. [S29] Limits are per 24 hours, reset at
midnight UTC, and the numbers are shown in the developer portal. [S30]
The Posts API supports text, image, video, document, article,
multi-image, poll; it does not scrape links for previews. [S28]

## Quality gate

[Pre-publish checklist](../checklists/pre-publish.md); executive
client approval recorded; claims dated.

## Output

`publishing-log` entries; weekly numbers in the `social-report`.

## Failure modes

- Page posts only, no human voices: low reach; detect by flat
  impressions and zero comments for four weeks.
- Engagement pods: LinkedIn may restrict accounts for inflating
  engagement [S31]; refuse them.
- Reposting the same article link with a one-line caption.

## Effort

Three to four hours a week per executive voice for planning,
commenting and logging.

## Arabic and dialect: what the platform says (checked 2026-12-11)

- LinkedIn's guidance on Arabic or dialect: not found. A search on
  2026-12-11 returned no LinkedIn Help page; not reached. Use Modern
  Standard Arabic for formal posts `[judgment]`.

No platform gives dialect advice; the dialect choice is ours
(`copywriter` dialect files). Search summaries only; re-read the
official page before quoting. Arabic lines stay `[4cx pending]`.
