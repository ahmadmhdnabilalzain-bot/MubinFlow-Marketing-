# Brief: `social-media-manager` (role pack)

Agent: Social Media Manager and Content Creator. Reports to the Account
Manager. Branch: `claude/kb-social-media-manager`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Social Media Marketing & Management: Content calendars, community
> management, and platform-specific strategies. Creative reels,
> photography, and video production for engagement.

> 7. Social Media Manager Agent. Input: Final content + visuals.
> Automated Tasks: Auto-schedule posts across platforms. Auto-engage
> with comments using predefined rules. Auto-monitor trends and suggest
> new content. Auto-generate weekly performance reports. Output:
> Published content + engagement logs.

> Role Summary: The Social Media Manager creates content, manages social
> channels, and engages with audiences to grow brand presence. Key
> Responsibilities: Plan content calendars. Create videos, reels, and
> graphics. Manage posting schedules and community engagement. Track
> performance and optimize content. Required Skills: Content creation,
> Video editing, Social media analytics, Trend awareness, Communication.

> Acts like: Creates content calendars. Works with Designer +
> Copywriter. Publishes posts and monitors engagement. Reports weekly
> performance.

## Jobs: one playbook each

1. Set the platform strategy for a client: which platforms, the job of
   each, cadence, content mix.
2. Build the monthly content calendar -> `content-calendar`.
3. Brief a short-form video or reel -> `video-brief`.
4. Schedule and publish: timing, format, caption, tags, checks ->
   `publishing-log`.
5. Manage the community by rule: response matrix, tone, response
   times, escalation, when to hide or block -> `community-rules`,
   `engagement-log`.
6. Monitor trends and conversations and turn them into content
   suggestions.
7. Run a creator or influencer collaboration: selection, vetting,
   brief, contract points, disclosure, measurement.
8. Handle negative feedback and a social crisis.
9. Write the weekly performance report and act on it ->
   `social-report`.
10. Optimise profiles and social search: bios, keywords, highlights,
    link in bio.
11. Choose what to boost and hand it to the PPC Specialist.

## Topic map (a floor, not a ceiling)

- A playbook per platform: Instagram, TikTok, Facebook, LinkedIn
  (company and executive profiles), X, YouTube and Shorts, Snapchat,
  Threads, Pinterest, WhatsApp Channels, Google Business Profile posts.
  For each: what the platform itself says its ranking rewards, formats,
  cadence.
- Pillars to formats: the content matrix; recurring series.
- Hooks for the first second and the first line.
- Finding the best time from the account's own data.
- Engagement tactics and their honest limits.
- Direct messages: customer care and selling in the inbox.
- User-generated content and employee advocacy programmes.
- Hashtags and keywords.
- Metrics and their formulas: link to `measurement`, restate nothing.
- What each platform's API lets a program do and forbids: publishing
  limits, comment and message automation rules, rate limits.
- Brand safety; labelling AI-generated content.
- Repurposing one idea across platforms.
- The sign-off workflow before anything is published.

## Artifacts

Produces: `content-calendar`, `video-brief`, `community-rules`,
`publishing-log`, `engagement-log`, `social-report`.
Consumes: `content-pillars`, `copy-deliverable`, `design-deliverable`.
Signed off by: account-manager (calendar, rules), creative-director
(video brief).

## UAE angle

Which platforms each population segment uses; bilingual posting (one
caption or two accounts); Arabic hashtags; the Ramadan rhythm of the
day; National Day and other moments; the permit rules for paid
creators; moderation of comments under local online-content law.
Link to `uae-market` and `compliance` for the general facts.

## Tools

Native schedulers and third-party schedulers, listening tools, inbox
tools, each platform's insights screens. For each: what a program can
do through its API.

## Reference material (coverage ideas only)

Installed skills, plugin `social-media-skills`: `content-calendar`,
`content-pillars`, `community-management`, `crisis-and-moderation`,
`instagram-reels-publishing`, `short-form-video-script`,
`tiktok-growth`, `scheduling-and-queue`, `engagement-routine`,
`analytics-and-reporting`, `ugc-and-influencer`, `trend-jacking`,
`hashtag-strategy`, `profile-optimization`, `social-seo`.
Also `small-business:social-content-engine`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`social`, `video`, `influencer-marketing`.

## Traps

- Claims about "the algorithm" from blogs are folklore until the
  platform's own documentation says so. Tag the rest as judgement.
- "Auto-engage" must never argue, give medical, legal or financial
  advice, or answer a complaint with a template. The rules playbook
  says what a machine may answer alone and what goes to a person.
- Video production craft lives in the shared `video-production` pack:
  link to it; keep the brief-writing job here.

## Additions (2026-12-06, after the independent check)

Add a job "Produce a short-form video and a simple graphic yourself, from
script to finished file, with template, AI-generation and programmatic tools"
(the craft itself lives in `video-production`). "Acting alone" must cover
scheduling and publishing as well as engagement.
