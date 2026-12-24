# Playbook: developer-ready handoff and cross-team delivery

Verified: 2026-12-10

**Trigger**: a design is signed off and someone (a developer, the
client's staff, a platform builder) will build it; or a build comes
back for review.
**Inputs**: signed design, tokens and components, the
`landing-page-spec`, copy in both languages, the measurement plan,
the QA checklist.
**Output**: a handoff pack: spec per template, states, content model,
tokens, assets, tracking plan, acceptance list; later a review note.
The client's staff notes are separate: see [hand-over notes](handover-notes.md).

## The pack, item by item

1. **Overview:** goal, pages, platform and plan, deadline, owner.
2. **Tokens and components:** see
   [design system](../frameworks/design-system-and-tokens.md); each
   with states and the Arabic behaviour.
3. **Per template:** the blocks in order, content source per block,
   limits (words, image ratio), breakpoint behaviour (at 320, 390, 768,
   1024, 1440 and 1920), RTL mirror notes.
4. **States:** default, hover, focus, active, disabled, loading, error,
   empty, success for every control; the motion spec if any. See
   [motion design](../frameworks/motion-design.md).
5. **Assets:** exported formats, sizes, `srcset` list, alt text drafts,
   SVG icons with names; fonts with licence and subset.
6. **Behaviour:** form validation rules and messages; tab order;
   what happens offline or on a slow network.
7. **Tracking:** events and parameters from the measurement plan,
   consent category per tag.
8. **SEO:** title, meta, headings, canonical, hreflang, redirects.
   See [technical SEO](technical-seo-changes.md).
9. **Acceptance list:** testable statements. "The primary button is
   at least 44 px tall at 390 px" is testable; "looks good" is not.
10. **Open questions** and who answers each.

## Working with the team

- **Kickoff:** share the pack, agree the definition of done and the
  review dates. Done when each owner has a date.
- **During the build:** answer questions in one place, in writing;
  log each decision; never change a spec by chat only.
- **Copywriters:** supply final copy before layout lock; keep a
  change log of words.
- **Marketers and analysts:** confirm event names and conversion
  definitions before the build.
- **Developers:** ask for a staging link on day two, not at the end.

## Review of the build (design QA)

1. Open staging at 320, 390, 768, 1024, 1440 and 1920 px and a phone
   held sideways, in English and Arabic.
2. Compare with the spec section by section; record deltas as
   page, element, expected, actual, severity.
3. Run the keyboard path, zoom to 200%, and a speed reading
   (`site_speed`, `site_look`).
4. Check tokens: no raw values; fonts and colours measured with
   `site_look` match the system.
5. Run the [pre-launch QA](pre-launch-qa.md).
6. Accept only when every acceptance item passes; log the rest.

Severity: blocker (task fails), major (visible fault), minor (polish).
Ship with no blockers and no majors; minors go to a list with an
owner. [judgment]

## How this agent gets the result

- Figma Dev Mode shows a developer measurements, code snippets and
  statuses; the agent cannot open Figma, so it writes the same facts
  in the spec and reads what the client exports. [S198]
- It reviews staging with `site_look` and `site_speed`; it cannot type
  into a form, so `packages/task-visitor` runs the form test on staging.

## Failure modes

- A picture as the spec: no states, no Arabic, no limits.
- Copy changes after layout lock.
- Review at the end only.
- Tracking added after the build, never tested.

## Worked example: Daleel Home Care

Handoff for the quote page: one template, six blocks; form of five
fields with five error texts in both languages; an Arabic mirror
table; seven events from the plan; 22 acceptance items. Design QA
finds a mirrored phone number and a hard-coded `text-align: right`
(major, the Arabic page); both fixed before release.

## Choosing

- **Full pack, or a lean pack**: the full ten-item pack for a new
  build with outside developers or staff; a lean pack (tokens, states,
  acceptance list) for a change to a single template by the same
  agent. Does not fit: a design not signed off.
- **Spec in the file, or in a document**: tokens and states in the
  design file where the developer works; limits, tracking and
  acceptance in one written spec. A picture alone is not a spec.
- **Review now, or at the end**: staging link on day two, reviewed at
  each template; never one review at the end.
- **Severity**: ship with no blockers and no majors; minors go to a
  list with an owner.
- **Arabic**: its own mirror table, not "mirror it".
- **Trap**: copy changes after layout lock; keep a word change log.
