# Measurement evals, D46 (attribution windows, click ids, macros)

Sources are in `skills/measurement/sources.md`. Answers rest on pages
read 2026-12-14.

1. [expert] A client's Snapchat and TikTok reports both claim a
   purchase. Name each platform's default and recommended click and
   view windows and say why the counts cannot be compared.
   Answer: Snapchat 28-day click, 1-day view (its recommended
   default) [S16503]; TikTok web ad groups pick click 1, 7, 14 or 28
   days and view off, 1 or 7 days [S16501]. Windows differ and each
   platform credits itself.
2. [expert] Snapchat now sends 5-second video views to measurement
   partners as clicks. What happens to the partner report's click and
   view shares? Answer: click share rises, view share falls [S16503].
3. [selection] An ad group is live on TikTok with a 7-day click window.
   The client wants 28 days. What do you do? Answer: settings lock at
   publish; build a new ad group [S16501].
4. [expert] Pixel and Events API both send a TikTok `Purchase` with the
   same `event_id` 3 minutes apart. Outcome? Answer: merged into the
   first; same key within 48 hours otherwise keeps the first [S16507].
5. [selection] The server cannot read the browser's `event_id`. Which
   TikTok fallback, and what must the server payload omit? Answer:
   `_ttp` cookie in `user.ttp`, with `event_id` left off; 5-minute
   window [S16507].
6. [expert] How long should a hand-stored `ttclid` live, and how long
   may it be? Answer: 28 days or more; up to 1,000 characters
   [S16506].
7. [selection] A LinkedIn lead form on the site: which id goes in a
   hidden field and where does the cookie live how long? Answer:
   `li_fat_id`; first-party cookie 30 days from latest click [S16505].
8. [expert] A Meta campaign was renamed after launch. What does
   `{{campaign.name}}` return and what does editing the URL parameter
   risk? Answer: the first-published name; relearning [S16509].
9. [selection] Which TikTok macro gives the creative name on a standard
   (not Smart+) campaign? Answer: `__CID_NAME__` [S16510].
10. [selection] Two people and an agency work in one GTM container on
    a regular account. How many workspaces are allowed? Answer:
    default plus two [S16511].
11. [expert] Google Ads Search click and view window ranges per
    conversion action? Answer: click 1 to 90, view 1 to 30 [S16513].
12. [selection] A client compares Meta CTR (all) of 3.1 percent with a
    Google CTR of 2.4. What first? Answer: use link CTR; clicks (all)
    include likes, shares and profile clicks [S16514][S16515].
13. [expert] Which GA4 enhanced events fire on forms and with what
    parameters, and how do they reach a report? Answer: `form_start`,
    `form_submit`; `form_id`, `form_name`, `form_destination`; custom
    dimensions needed [S16516].
14. [selection] A shop asks for the Tabby fee for the margin model.
    Source and shape? Answer: the contract: variable commission plus
    fixed fee per order, gateway included [S16517].
15. [expert] A standard GA4 property passes 1 million events a day for
    weeks. What happens to the daily export and what are the fixes?
    Answer: paused, earlier days not reprocessed; exclude streams and
    events, or use streaming or 360 [S16518].
16. [selection] A clinic books appointments online. Which Meta
    standard event? Answer: `Schedule`, not `Purchase` [S16519].
17. [selection] Name four Meta standard events and the one that lives
    in the base code. Answer: any four of the list; PageView [S16519].
18. [expert] A WhatsApp campaign shows 900 delivered and 610 read
    webhooks. Why might read exceed what delivered implies, and what
    must the read rate use? Answer: a message read on arrival sends no
    delivered webhook; count delivered plus read-only messages
    [S16520].
19. [selection] A client wants one reach figure for three Meta ad sets.
    Answer: do not sum; reach is estimated, per level [S16521].
