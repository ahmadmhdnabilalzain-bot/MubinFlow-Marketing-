# Playbook: should this site be redesigned?

Verified: 2026-12-10

**Trigger**: a client asks for "a new look", a rebuild, or a move to a
new platform, and the case has not been tested. Run before
[scope and estimate](scope-and-estimate.md).
**Inputs**: `client-brief`, analytics and Search Console access if
given, the [site assessment](assess-client-site.md) if it exists.
**Output**: a one-page decision: redesign, repair, or leave, with the
numbers behind it. Goes to the operations-manager with the estimate.

The strategist's redesign-or-not framework (marketing-strategist pack,
frameworks/redesign-or-not.md) holds the business case; this playbook
holds the technical tests and does not repeat it.

A redesign is for performance: being found, converting, and being easy
to update. It is not for novelty. Fixing what exists often beats a
fresh build. [judgment]

## Steps

1. **Ask the five questions.** Can we track visits and outcomes today?
   Can staff edit the site without a developer? Does the site make
   leads or sales? Do we know why people arrive (queries, ads,
   referrals)? Can people find the site (rankings, local listings,
   AI answers)? Done when each answer is yes, no or unknown, with the
   evidence.
2. **Sort the stated reasons.** Right reasons: found by more of the
   right people, converts more of them, editable in-house, a technical
   limit that cannot be fixed (platform end of life, no mobile
   layout, unfixable speed). Wrong reasons: the brand looks old to
   the owner, a year has passed, a competitor redesigned, a manager
   asked. Done when each reason is tagged right or wrong.
3. **Try the repair first.** For each "no" in step 1, name the smaller
   fix: add tracking, add an editor role, rewrite the form, fix the
   speed budget ([performance budget](../frameworks/performance-budget.md)).
   Done when each fix carries its effort and a week count.
4. **Baseline the existing build before touching anything.** If a
   repository is supplied, follow step 0 of [engineering build](
   ../library/f4/engineering-build-to-handoff.md): `git status`, run
   the existing tests, capture the pages at three widths, list the
   defects. Test after each later stage. Never overwrite a working
   site; take a restore point first. Done when the baseline is saved.
   Then: **inventory the assets.** Pages, most
   visited pages, inbound links by page and source, which inner pages
   hold links, the strongest links, queries currently ranked, best
   queries, forms and tags. A rebuild by someone ignorant of search can
   destroy rankings. Done when the inventory is saved with a date and
   handed to the SEO specialist (their migration playbook takes it).
5. **Test the platform the site already runs on** (see the acceptance
   test in [build choice](../frameworks/build-choice.md)). Done when it
   passes or the failing question is named.
6. **Decide.** Redesign when a right reason stands and no repair
   fixes it; repair when the five questions show fixable gaps; leave
   when all five are yes and the wish is cosmetic. Done when the
   decision names the metric the work must move and by when.
7. **If redesign: change one thing at a time.** Do not move domain,
   platform, URLs and copy in one launch; Google advises one change at
   a time and expects ranking changes while pages are reprocessed
   [S209]. Done when the plan lists phases.

## Decision points

- Owner insists on a visual refresh: offer a design-system and
  template refresh on the current platform with URLs unchanged.
- No analytics at all: install tracking first; decide after four
  weeks of data unless the platform is end of life.
- A redesign promised to fix leads when the form and reply time are
  the problem: repair those first.

## Failure modes

- Rebuilding on a new platform and losing URLs, tags and redirects.
- Launching a new look with no baseline, so no one can tell if it
  worked.
- Treating a redesign as a marketing result; it is a means.

## Effort

Half a day to two days.

## Choosing

- **Redesign, repair or leave**: repair when the five questions show
  fixable gaps (tracking, editing, form, speed); redesign only when a
  right reason stands that no repair fixes (end-of-life platform, no
  mobile layout, unfixable speed); leave when all five are yes and the
  wish is cosmetic.
- **Refresh in place, or rebuild**: a design-system and template refresh
  on the current platform with URLs unchanged for a visual wish; a
  rebuild when the platform blocks the outcome.
- **One launch, or phases**: phases (design, then platform, then URLs
  and copy) so a ranking change can be traced to one cause [S209].
- **Baseline first**: no redesign proceeds without four weeks of data
  or the platform at its end of life.
- **Does not fit**: a site with no analytics and a launch next week;
  install tracking and decide after the data.
- **Trap**: counting the owner's taste as a business reason.
