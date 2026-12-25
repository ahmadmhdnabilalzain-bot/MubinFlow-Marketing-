# Playbook: applying search fixes through access the client grants

Use when an audit has found faults and the client has given access to
the site, the search console or the page templates, so the fixes can be
made and not only listed. This playbook decides who may change what,
what is shown before it goes live, how every change is recorded, how it
is undone, and what is never touched. It also covers tracking where the
brand is mentioned without claiming a ranking.

Where the pool already holds the build, it is linked and not repeated:
the change list is `skills/seo-specialist/playbooks/on-page-change-set.md`
with the template `skills/seo-specialist/templates/seo-change-set.md`;
the release path and the way back are
`skills/web-developer/frameworks/staging-and-rollback.md`; redirects
and site moves are `skills/seo-specialist/playbooks/site-move-redirects.md`
and `migration-protection.md` beside it; the access limits are
`skills/client-onboarding/frameworks/access-limits-and-states.md`; the
mention material is `skills/seo-specialist/library/l6/brand-mentions.md`
and `skills/ai-search/entity-and-brand-signals.md`.

Trigger: a brief that says "fix it", "apply the audit", "make the
changes", or a granted login to a content system after an audit.
Inputs: the `seo-audit`, the `seo-change-set`, the access the client
granted in writing and its level, the client's named approver, the
client's own site hours and quiet periods.
Output: a fix register (one row per change), a before-and-after
record, a rollback note per change, a `qa-report`.

Verified: 2026-12-20. Rules of thumb here are our judgement and carry
`[judgment]`; no platform limit or law is stated, so none needs a
source. Nothing here claims a result: a fix is a change made, not a
rank gained.

## 1. Start from what the access says

Read the grant before the audit list. The access note says which
system, which role, who granted it and until when. A fix outside that
grant is not ours to make, whatever the audit finds. If the role
cannot do a fix, write it as a request to the client's own developer
with the exact change, and stop there. Done when each audit line has
one of three labels: **do alone**, **show first**, **request**.

## 2. What may be changed alone

Alone means: no one sees it first and the client's mandate says so.
Only changes that are small, local, reversible in one step and invisible
to a visitor qualify. [judgment]

- A page title or description that is missing, empty or doubled, kept
  to the client's approved wording and name for the brand.
- A missing image description on a picture the client already shows,
  in the page's language.
- A broken internal link pointed at the page it was meant to reach.
- A canonical address that is missing or wrong on a page that has
  none, where the right address is not in doubt.
- A missing language pair link between two pages that exist in two
  languages.
- A structured-data block that is missing for facts already shown on
  the page (name, address, hours), copied from the page, never
  invented.

Each of these must be inside the written mandate. Where the mandate is
silent, the change moves to **show first**. Done when every "alone" row
cites the clause that allows it.

## 3. What is shown first

Shown first means a person at the client sees the exact before and after
and says yes, in writing, before it goes live. The default for anything
a visitor can see or that can move a page out of search. [judgment]

- Any change to the words a visitor reads: headings, body text, calls
  to action, Arabic or English wording.
- Moving, merging or removing a page, or changing an address.
- A redirect, including a pattern that covers many pages.
- Changes to menus, templates, page layout or speed settings.
- Anything about what search engines may fetch or index: the file that
  steers crawlers, noindex tags, the sitemap's contents.
- Changes to a shop's product, stock or checkout pages.
- Any change on a page the client has marked as sensitive or
  regulated, including health, finance and legal pages.

**How it is shown.** One page per change: the address, the field, the
current value, the new value, the reason in one sentence, the check
that will show it worked, the way back. For text, show it rendered, in
both languages when the page has both. Done when the approver's yes is
on file against the change number.

**Staging first.** Where a staging copy exists, the change is built and
tested there as the staging playbook says. Staging must not be open to
search. Where there is none, the change is shown as a mock-up and made
live only after approval. [judgment]

## 4. What is never touched

Not by us, not alone, not with a yes in chat. The client's developer or
the platform owner does these, or they are not done. [judgment]

- Payment, account, user and security settings, and any passwords,
  keys or tokens, which we neither ask for in a message nor store.
- The domain, its records and the certificate.
- Plugins, themes or code updates, unless the maintenance mandate lists
  them.
- Anything that removes content, a page, a user or a backup.
- Customer data of any kind, forms, orders and mail.
- A page that is not in the audit list, however tempting.
- Changes to the client's legal pages and notices.
- Tracking and consent tools, other than a fix the marketing analyst
  has specified in writing.
- Any link-buying, link swapping or mass page creation: not a fix.

If an audit finding needs one of these, it becomes a **request** with
the exact change written, and the register says who was asked and when.

## 5. The change log

One log, kept for every change, made or refused. The change number
runs in order and is never reused. Each row carries:

1. Number, date and hour in UAE time, and who made it.
2. Address of the page, or the setting's name.
3. The field changed, the value before and the value after, kept as
   text, not as a screenshot only.
4. The label (alone, shown first) and, for alone, the clause; for shown
   first, the approver's name and the date of the yes.
5. The check made after, and what it showed.
6. The way back, and whether it was used.
7. The first date the effect can be read (section 7).

Done when a person who never saw the work can rebuild the page as it
was before any single change from the log alone. Keep the log where the
client can read it. The log holds no password, no customer detail and no
figure from the client's books.

## 6. The way back

**Before the first change on a page**, take the restore point: a copy of
the page's current value or the platform's own version history, and
note where it is. For a template or a rule that affects many pages,
use the staging playbook's restore point.

**Undo is a protective action.** Putting a page back to its last
approved state only reduces what is public; do it at once when a check
fails, tell the client's approver the same day, and log it. Putting the
change back again is a new change and goes through section 3.

**One change at a time on one page**, so an undo takes back one thing.
Batch only the changes of one kind on pages of one template, and test a
sample first. [judgment]

**The stop rule.** Stop and undo when: the page stops loading, a form
stops working, a language page stops matching its pair, the page's
address returns an error, search console reports a new error on the
changed address, or the client's approver asks. Done when each stop
reason has been tested once on staging, or named as untestable.

## 7. After the change

- **Check at once.** The address answers, the page renders in both
  languages, the change is present in the page source, and the page is
  still allowed to be read by search engines.
- **Check again at seven days and again at thirty.** Look for new errors
  and for the page still being known to search. Do not read rank or
  traffic from a short window: seasons, Ramadan, school terms and Eid
  move demand by themselves. [judgment]
- **Say what was done, not what it will do.** "Fixed 14 missing page
  titles" is true; "this will lift rank" is not. No promise of a
  position, a number of visits or a date.
- **Read the effect with the measurement rules.** Where a result is
  reported, use the honest wording in the results playbook that follows
  this one, and the method files in `skills/measurement/`.

## 8. Tracking brand mentions without claiming a ranking

A mention is a place where the brand is named, with or without a link:
press, directories, forums, social posts, a customer's page, an answer
from an assistant. Tracking them is a record, not a score.

**What to log, per mention.** Date found, the address or the name of the
tool and the question asked, the exact words naming the brand, the
language, whether it links, whether the facts are right, the source's
kind (press, directory, forum, customer, assistant), and who found it.

**What to log for assistant answers.** The exact question, the date, the
tool and its setting, and the answer kept as text. Answers change
between runs, so a single run is an example, not a rate. Run the same
question set on a fixed rhythm and report how many answers named the
brand out of how many were asked, never a rank. [judgment]

**What to claim.** A mention found is a fact. A rise in mentions is a
rise in what was found, by this method, in this period. Neither says
that search rank, traffic or sales moved, and neither is paid for
unless the client says so in writing. Do not call a mention
"authority" or "ranking signal" in a client report. Say "mentioned in
three directories and one trade article this month".

**What not to do.** Do not buy, swap or request mentions as a tactic
without the client's written approval and a plain account of how it was
asked for. Do not ask a reviewer to change an opinion. Do not edit a
third party's page. Do not use fake accounts. Wrong facts in a mention
go to the owner of that page, politely, with the correct fact and the
evidence, and the register says what happened.

**Next steps for a wrong or missing mention.** A listing with the wrong
phone number or hours is a fix request to that directory's owner. A
mention that states a false fact about the client goes to the client
first; the client decides whether anyone is contacted.

## 9. Examples (invented, UAE)

These are samples for teaching; no client, no figure.

- **A tutoring centre in Sharjah.** The audit finds 14 pages with no
  title. The client's mandate lists titles and image descriptions, so
  these go **alone**, at a quiet hour, in the client's wording; each is
  logged with the restore point. A rewrite of the Arabic course page
  heading is **show first**; the approver says yes on Tuesday and it
  goes live that night.
- **A clinic in Dubai.** A redirect from an old doctors page to a new
  one is **show first**. The staging copy is checked, the approver
  agrees, the change is made; a form on the new page failed on a phone
  and was put back within the hour, then fixed and shown again. The
  client's health pages are marked sensitive: no wording changes at all
  without the clinic's own review.
- **A boutique hotel in Fujairah.** The brand name appears in two travel
  directories with an old phone number. Both owners were asked with
  the right number and the evidence; the register says one corrected
  the number and one did not reply after two requests. No claim is made
  about rank.

## Fits and does not fit

Fits a client who has granted a named access in writing and has a named
approver. Does not fit a client who wants "everything fixed" with no
access note, no approver and no restore point: first agree the grant.
Does not fit work needing the domain, accounts or code of the client's
platform: those go to the client's developer.

## Quality gate

- Every audit line carries one label: alone, show first or request.
- Every "alone" change cites the mandate clause that allows it.
- Every "shown first" change has a written yes against its number.
- Nothing from the never-touch list was changed; none of it was
  asked for by message.
- Each change has a restore point, a logged way back and a check made
  after.
- The log rebuilds any page as it was; it holds no secret and no client
  figure.
- No report promises a rank, a visit count or a date.
- Mention tracking is a dated record of what was found and by which
  method, with no ranking claim and no bought or faked mention.
