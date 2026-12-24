# Playbook: SEO governance, living playbooks and training

Trigger: a client team edits the site without SEO rules; an SEO incident
(accidental noindex, broken redirect); onboarding of a client's
developer, editor or marketer; a new junior or a draft from another
role to review; each quarter. Inputs: change log, past incidents,
`seo-audit`, `seo-change-set`, the client's team list. Output: a
client SEO playbook (one to three pages), role training notes, an
incident runbook, and review notes for a person's draft.
Verified: 2026-12-14.

## What a senior does

Make good SEO the default by process, so it does not depend on one
person remembering. The measure of success is fewer preventable
incidents and fewer reworks, not more documents.

## Part 1: the living SEO playbook (per client)

A short standard the client's team can follow. Contents:
1. Scope and owner: who keeps it, the review dates, the version.
2. Rules by topic, each with the reason and a test:
   - URLs and redirects: stable, hyphenated, lower case; every change
     needs a mapped 301 and the change log entry. [S49][S12]
   - Titles, descriptions, headings: the pattern and the length guide
     (width, not a limit). [S34]
   - Indexing: who may change robots.txt, noindex, canonical and
     sitemaps (the web-developer after a ticket and the review).
   - Content: brief, byline, review date, sources, internal links,
     Arabic written natively.
   - Images and media: file names, alt text, size budget.
   - Structured data: the types each template emits.
   - Languages: hreflang pairs, no auto redirect.
   - Speed: the field budget per template.
3. The pre-launch gate: the [change-set
   review](../checklists/change-set-review.md) applies to every release that
   touches templates, redirects, robots or content at scale.
4. The incident runbook: for accidental noindex, robots blocking, a
   failed certificate, a staging site indexed, a hack
   ([recovery](penalty-security-recovery.md)): first check, who to message,
   how to fix, what to log.
5. A RACI table: responsible, accountable, consulted, informed for
   each change class (robots, redirects, templates, copy, links,
   profile edits, tracking).
6. Access hygiene: Search Console and analytics users by role (owner,
   full, restricted); remove leavers and former agencies; two owners
   at least. Done when a quarterly access audit is in the calendar.

Keep it to three pages; link to deeper files. A rule nobody can test is
removed.

## Part 2: keeping it current

- Facts about Google change: review the documentation updates page and
  the status dashboard each month; re-date what changed. [S36][S33]
- Tag any volatile fact with a verified date; re-check before quoting.
- Log each rule change with date, reason and source in the playbook's
  change section.
- After a major Google change, brief the client's team within a week.

## Part 3: training by role

Short written modules (45 to 60 minutes to work through), each with a
checklist and one exercise; no live session or call:
- Developers: status codes, redirects, canonicals, rendering and
  hydration ([JavaScript](javascript-rendering-diagnostics.md)),
  sitemaps, the performance budget, using `curl` and URL Inspection to
  prove a fix. Exercise: find the cause in a broken staging page.
- Content team: intent and page types, the brief, first-paragraph
  answers, E-E-A-T signals, refresh habits, Arabic rules. Exercise:
  edit one page against the brief.
- Designers: information architecture, crawlable navigation, heading
  order, image weight. Exercise: annotate a wireframe.
- Account managers and owners: what SEO can and cannot promise, how to
  read the report, how to ask for changes. Exercise: answer "when will
  we be number one?"
- New SEOs and juniors: audit method, evidence rules, reading Search
  Console, report writing, escalation.
Check understanding with a small task and a rubric.

## Part 4: mentoring and review

When reviewing a draft audit, keyword map or change set from another
role or a person:
1. Read for the decision first: is there a clear call and a priority?
2. Check evidence: every finding has a URL, a count or an export, the
   method, the date.
3. Check reasoning: cause and effect named; uncertainty stated.
4. Check safety: nothing that breaks spam policies or touches a live
   site without a release.
5. Give feedback in three parts: what works, what is missing, the next
   step. Record the verdict on the document's Reviews line (agree,
   change, or object). Never rewrite the work silently.
6. Spot-check the same things again on the next piece to see the
   learning.

## UAE notes

Staff turnover and agency changes are common; the playbook and the
access list protect continuity. Include Arabic content rules and the
local profile and directory owners. Many clients' site editors are
operations staff (a dispatcher, an office manager): write for them,
short and in the language they use.

## Tools and how this agent gets the result

- Docs, wikis and training decks: the agent writes the playbook and
  notes as artifacts or documents; the client's team publishes them to
  the
  client's wiki (Notion, Confluence, Google Docs). [tools](../tools.md)
- Video walkthroughs (Loom or similar): the client may record its own,
  from the agent's script.
- Training is written: the agent supplies the module, exercise and
  answer key. No meetings, calls or live sessions.
- Access audits: the client's owner-level user runs them; the agent
  prepares the list to check.


## Settings read from Google, 2026-12-14

- Search Console roles: Owner (full control; at least one verified
  owner must exist; delegated owners need no token), Full user (view
  all data and some actions), Restricted user (simple view rights), and
  Associate (acts for the site without opening the account) [S14040].
- Only owners grant permissions, so name two owners on the client
  side, and give the agency a Full user role unless it must verify or
  manage users [S14040].
- Publication dates, robots rules and canonicals are the three places
  where an editor's habit can break SEO; make them template fields
  that editors cannot free-type [S14039][S14026].

## Advanced methods

1. Permission map. A table of who can edit templates, robots.txt,
   redirects, tags and sitemaps, and who approves each.
2. Incident runbook. For noindex, robots block, certificate expiry and
   redirect loop: detection, first fix, owner, time target, and the
   check that proves the fix.
3. Pre-release gate. A 10-line checklist run on staging: title,
   canonical, robots, hreflang, structured data, status, redirects,
   internal links, images, speed.
4. Training by role: editors (titles, headings, links, dates),
   developers (rendering, status codes, redirects), marketers
   (UTM, reports); a written module each with a one-page sheet.
5. Draft review rubric: intent fit, evidence, internal links, title,
   facts checked, Arabic checked; score each 0 to 2.
6. Quarterly drill: break one staging page on purpose and time the
   detection.

## Choosing

- Brief: client team edits live templates. Lock robots and canonical
  fields, add a release gate, train developers first.
- Brief: agency has Owner access on a client property. Move to Full
  user and keep the client as owner.
- Brief: a junior's draft. Use the rubric; return with named fixes, no
  rewrite.
- Brief: one-person client. A one-page playbook only.

## Failure modes

- A 40-page playbook nobody opens. Detect: no edits, no questions.
- Rules with no owner. Detect: no RACI row.
- Leavers with live access. Detect: audit finds former agencies.
- Training once, then forgotten. Detect: the same incident twice.
- Feedback that rewrites the work. Detect: no teaching in the notes.

## Worked example: Daleel Home Care

Mariam and two dispatchers edit WordPress pages. After an editor
turned on "discourage search engines" during a plugin update, indexing
fell for ten days. The agent writes a one-page "before you edit" sheet:
never touch the visibility setting; changing a page's address needs a
ticket; check the page in the live URL inspection after edits; a
screenshot goes to the change log. It adds a weekly indexed-pages
alert and an access audit. Result measured by absence of repeats over
the next two quarters.

## Effort

Initial playbook 1 to 2 days; each training module 2 to 4 hours to
prepare; quarterly review half a day [judgment].
