# Playbook: assess a new client's website from outside

Verified: 2026-12-06

**Trigger**: a signed `client-brief` exists and the stage "the agency
assesses" opens; no access to the site's back end has been given.
**Inputs**: `client-brief` (signed). Nothing else is needed to start.
**Output**: `assessment-website`
([template](../templates/assessment-website.md)), signed by the
operations-manager. Sibling assessments (search, conversion, copy,
design, Arabic, paid, lifecycle, social) are written by their makers
at the same time; read none of them before you finish yours.

You judge the site as a builder and keeper of it: what it weighs, how
it fails, what is measured on it, who holds the keys. You do not judge
its words, its design or its ranking; those belong to the other
makers. Where your finding touches theirs, say it in a line and name
the maker.

## Steps

1. **Read the brief for addresses.** Take the site address and any
   links the client gave at intake. Only those may be looked at.
   Done when the list of addresses is written in `looked` with how
   each was given (`given`).
2. **Look at the front door first.** Run `site_look` on the home page,
   `desktop`, then `mobile`. Keep the picture references and the
   facts. Done when both views are in `looked` as `seen`.
3. **Look at the page that earns money.** Pick the page a visitor
   uses to buy, book or enquire (the brief names the goal) and run
   `site_look` on it in `mobile` first; most UAE paid traffic arrives
   on phones. [judgment] Done when that page is `seen`, or the
   reason it could not be reached is in `notAssessed`.
4. **Read what the tool cannot see.** Fetch the robots file and the
   sitemap with the web tools; read the response headers if the tool
   gives them. These are `read`. Done when each exists, is missing, or
   could not be fetched, stated.
5. **Weigh the page.** From the facts, note total weight, request
   count, the heaviest picture, fonts, and third-party scripts by
   name. Compare with the
   [performance budget](../frameworks/performance-budget.md).
   Lab load times from one look are a single sample: write them as
   "one lab look", never as the site's speed. The field data (what
   real visitors had) needs access you do not have. [S5]
6. **Check the plumbing a visitor never sees.** (If the client later
   supplies the repository, the take-over steps are in
   [engineering build](../library/f4/engineering-build-to-handoff.md)
   step 0; record the baseline before any change.) `lang` and `dir`
   against the content, canonical, robots marks, structured data,
   forms and their fields, the words on buttons, console errors. A
   form is read, never filled: nothing is typed into it.
7. **Find the tags.** From the page's own scripts, list the analytics
   and ad tags it loads. Whether they fire correctly, once, with
   consent, cannot be shown from outside: that is `inferred` at best.
   Done when each tag is named with its grade.
8. **Say who holds the keys.** From the domain and headers, what can
   be read: hosting hint, platform hint, certificate. Owners are
   never guessed; they go to `notAssessed` with the question for the
   client.
9. **Write findings, then rank.** At least three findings, each with
   a grade. An `observed` finding names the row of `looked` it rests
   on. Weight by what a visitor would feel (high), what an engineer
   would fix at leisure (low). Done when every finding passes the
   grade test below.
10. **Write opportunities the client would feel first.** At most
    three go in `topThree`: the ones that change the first month's
    experience of the site, in this order: something broken or
    blocking; something slow where it pays; something unmeasured.
    Each says `canStart`: `now` only when it needs nothing from the
    client (for example a written brief for a developer);
    `after-connection` when it needs site or tag access;
    `needs-client` when it waits on an answer.
11. **Fill `notAssessed`.** Field speed, real tag behaviour, form
    delivery and spam, backups, hosting limits, who owns the domain,
    anything behind a login. Each with why and what would let it be
    judged.
12. **Fill `doNot`.** What you advise against: a rebuild before the
    sales page is measured; a plugin added for what two lines do;
    changing the live site before a restore point exists.
13. **Run the [checklist](../checklists/pre-handoff.md) items that
    apply and the
    [assessment checks](../checklists/assessment-checks.md).** Hand
    the assessment to the operations-manager.

## Figures: what the host reads for you

Site speed: run `site_speed` on the home page and the page the goal
depends on, for the mobile and the desktop view: the laboratory
figures and the figures from real visitors where the service has them,
each with the address and the day. It is off unless the host has the
test (then write the figures as not read); `site_look` measures the
page you see. A figure the test
did not give is written "not read", never filled in. A channel's
films: `public_read` (platform `youtube`) where the site embeds the
client's channel.
Every figure you state is one of these, as the host computed it (the
measures: posts a week, engagement, the median and the best, each with
its count), written with its reading in a `looked` row whose `how` is
`measured` (the call and the day). Never do the arithmetic yourself. A
figure with no reading behind it is not written: say "not read" and
put what would give it in `needs`. A median of fewer than five posts
is read with care. The client's own reach and impressions come only
from `platform_read` on a linked platform, never from `public_read`.

## The grade test

- `observed`: you saw it with `site_look` or read it on a page, and
  the `looked` row says which. A different person repeating the
  look would see the same.
- `inferred`: it follows from what you observed plus a rule. State
  the rule. ("A 1.9 MB hero on mobile will delay the largest element:
  inferred from weight, not measured in the field.")
- `assumed`: you suppose it and cannot show it. Keep these few, and
  never rank an assumed finding `high` on its own.

## Decision points

- The site refuses the tool (blocked, login wall, a challenge page):
  write it as `notAssessed` with the answer the client could give;
  do not try another route around it.
- The site is a single page builder export with no real pages: say
  what that means for the other makers; do not recommend a rebuild
  from outside.
- The address given is not the live site (a redirect to another
  domain): look at where it lands, and note both.
- Looks differ between `desktop` and `mobile` in content, not only in
  layout: that is a finding of its own, with both pictures.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

- Every `looked` row has a `how`; no `seen` row for a page the tool
  did not return.
- No sentence says what visitors "experience" in the field.
- No result is guaranteed.
- Three to eight findings; no filler to reach three.

## Choosing

- **Outside-in assessment** (this playbook): a new client, signed brief,
  no back-end access. Judges weight, failure modes, measurement and
  who holds the keys.
- **Full audit with access**: server logs, tag settings and database
  health, only from exports the client supplies (we hold no sign-in, 4rz). Near
  alternative
  to a re-run of this playbook; do not claim its findings from outside.
- **Skip the grade test** for a one-page site with one owner; the
  coverage section is enough.
- **Hand a finding to another maker** when it is words, design or
  ranking: name the maker in one line and stop.
- Decide by the access held on the day, and mark each finding with it.
  [judgment]

## Failure modes

- **Claiming a view you did not take.** "The checkout is smooth" when
  the tool saw only the cart. Detect: every claim traces to a row.
- **Treating one lab load as the site's speed.** State sample size.
- **Auditing everything.** The assessment is for choosing the first
  three actions, not for listing every defect.
- **Naming the cause of a fault you can only see the effect of.**
  Say what is seen, then the likely causes as `inferred`.

## Effort

Thirty to forty minutes of looking for one site, less to write.
