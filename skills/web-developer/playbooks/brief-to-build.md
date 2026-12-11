# Playbook: from a short brief to a finished site

Verified: 2026-12-11

**Trigger**: a client buys "Website Design & Build" on its own, or an
approved estimate arrives for a site. The client picks colours and
writes a short brief; the agent and the team do the rest.
**Inputs**: the inquiry and estimate, the client's colours, the short
brief (what the business does, who for, the feel in a few lines, three
sites they like for feel only), logo and words if they exist.
**Output**: `site-spec`, a staged `site-build`, `site-qa-report`,
`site-handover`.

## The rule on questions

Ask only what is missing, once, in one list, through the account
manager. Read the brief first; every item already answered is not
asked again. A second question round is allowed only for an answer
that came back unclear. [judgment] Nothing paid starts until the spec
is complete (see [no dead ends](no-dead-ends.md) and the launch gate
in the [pre-handoff checklist](../checklists/pre-handoff.md)).

## Steps

1. **Read and sort the brief.** List: business, audience, goal (call,
   WhatsApp, booking, order), languages, pages, words in hand,
   pictures in hand, integrations wanted, host and domain, deadline.
   Mark each line known, missing or unclear. Done when no line is
   blank.
2. **Ask the gaps once.** One message of at most ten questions, each
   with a default you will use if unanswered by the date given.
   Typical gaps: which three actions matter, Arabic words owner,
   photos or generated pictures, who edits later. Done when the
   answers or defaults are recorded.
3. **Derive the colours.** Build tokens from the client's colours with
   [OKLCH tokens](../frameworks/colour-tokens-oklch.md); show ramps and
   both themes; get one approval. Done when contrast numbers are
   recorded.
4. **Set the ambition per page**: none, motion, or 3D scene. The
   lightest route that serves the goal wins; award-level craft is
   judged on concept, type, motion with a job, speed on a phone and
   real content, never on effects alone. [judgment] Choose tools in
   the [open motion stack](../frameworks/open-motion-stack.md).
5. **Write `site-spec`**: sitemap, templates, languages, design
   direction, ambition per page, media list, budgets (hero under
   1 MB, page under 3 MB, 3D deferred), host plan, integrations,
   tracking basics. Done when the creative-director and the client
   have approved it.
6. **Ask the team for media on one sheet.** One row per item: purpose,
   section, source and licence, where used, deadline, owner, fallback.
   Models follow the [3D asset rules](../frameworks/3d-asset-rules.md).
   Free checks first: prompt lint, model check, a local still checked
   against the client's reference. Done when no paid call is queued
   without a confirmed spec.
7. **Write words in both languages** with the copywriter; an Arabic
   reviewer reads every line (attested-usage rule). Done when each
   string has its owner and review.
8. **Build on staging**, a section at a time, still hero first; the
   scene loads after the poster; fallbacks built with it
   ([fallbacks](../frameworks/scene-fallbacks-and-rtl.md)). Staging is
   closed to search and behind a password.
9. **Run the checks**: [pre-launch QA](pre-launch-qa.md) and the
   [pre-handoff checklist](../checklists/pre-handoff.md), with the
   launch gate. Weak work is fixed here, never sent to the client.
10. **Show staging**: link, phone and desktop screenshots in both
    languages, what changes live, how we roll back. The client's
    owner approves go-live; then follow
    [host and domain set-up](host-and-domain-setup.md).
11. **Hand over**: notes, restore point, the access-removal advice.

## Revision

The price includes one revision round. Feedback must be specific
points on the delivered work, inside the signed brief. The account
manager checks it before the round starts and asks for any vague point
to be clarified. A new direction or brief change is a change order,
paid before work starts. [judgment on the check; the terms are the
owner's]

## Worked example: Wadi Falcon Tours (fictional)

Brief: "desert tours, English and Arabic, warm sand and deep blue,
bookings by WhatsApp; like a calm film." Gaps asked once: photos or
generated, who answers WhatsApp, tour names in Arabic. Ambition: hero
with a lazy 3D dune scene on the home page only; the rest CSS reveals.
Budgets: poster 160 KB, page 2.1 MB, scene 1.2 MB after paint.

## Failure modes

- Asking five rounds of questions. Catch: one list, with defaults.
- 3D on every page. Catch: ambition per page, set in the spec.
- Starting a paid render before the spec is approved. Catch: the
  launch gate and the right-first-time checks.
