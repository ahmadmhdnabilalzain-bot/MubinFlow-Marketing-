# Never ship, and may bend for a reason

Use after something has been made: on a rendered hero, a rendered
page, or a build about to be handed on. It is a filter for work that
exists, never a gate in front of an idea. While exploring directions,
ignore this file.

The split is read from an open design skill that keeps a hard floor
and lets a build overrule its reflex rules on the record. [S239]
Studied pieces are named by file in
[websites index](../../taste/library/websites/index.md).

The never-ship items below are folded into the single [web never
list](../checklists/anti-patterns.md); if the two differ, that list wins.

## Why two lists

One long list of rules produces safe, identical pages, because every
rule is treated as equally binding and the cheapest way to obey them
all is the template. Splitting them says where judgement is wanted.
The first list protects the visitor and the client; nothing a client
or an idea offers is worth breaking it. The second list is the set of
defaults that are right most of the time; a page may break one when
it can say why in a sentence taken from this client.

## Never ship

Each line is checkable on the rendered page. A page that fails one is
not handed on, whatever its merit.

1. **A fact, figure, review, logo or person that was not supplied.**
   Invented proof is a lie told under the client's name. Missing
   proof is asked for, or the section is cut.
2. **A claim of certification, compliance or regulator approval
   without the client's evidence** (`atlas-motion.md` lessons). See
   [compliance](../../compliance/SKILL.md).
3. **Text that cannot be read**: body contrast under 4.5 to 1, large
   text and controls under 3 to 1, or text over a picture that fails
   at either crop. `nether.md` shows tiny grey text on frosted glass
   and what it costs. Numbers: [accessibility](accessibility-aa.md).
4. **A page that breaks on a phone**: sideways scroll, clipped or overlapping
   text, or an action off screen at any [width of the
   list](../playbooks/eight-widths.md): 320, 390, 768, 1024, 1440, 1920 px and a
   phone held sideways.
5. **A first paint with nothing to read.** If the scene, film or
   fonts fail or are slow, the headline and the action are already
   there. Blank first paints were captured on `wix-studio-agency.md`
   and `likuid-studio.md`; three other candidates never left their
   loader and were lost.
6. **Motion with no still version, sound without asking, an intro
   without a skip.** `monet-100.md`, `one-grain.md` and
   `simetra-bio.md` each show the control done well.
7. **Anything that covers the content or the action**: a consent
   panel over a third of the screen (`sail-racing.md`), a banner over
   the cards (`wf-samples.md`), a consent box on the hero text
   (`motive-one.md`), a sticky bar over a focused field.
8. **A consent choice that is not even-handed.** The agency's design
   default is refusal with the weight of acceptance (`ironflow.md`,
   `breakpoint-club.md`, `varazdin-novogradnja.md`); whether a rule
   demands it goes to Legal ([consent and trust design](
   consent-and-trust-design.md) "Prominence of Reject"). Nothing
   fires before the choice.
9. **A control that cannot be reached or seen by keyboard**, or a
   destination hidden behind an unlabelled box
   (`wf-web-elements.md`).
10. **A form or button that does nothing.** A thank-you with no lead
    behind it is worse than no form.
11. **Arabic that is wrong**: letters split or spaced apart, a
    mirrored logo or clock, left-to-right layout under Arabic words,
    or a line the automated Arabic checks
    (text hygiene and dialect markers; steps in
    `skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
    have not passed. A second script used
    as
    texture must be correct and mean something (`m-mode.md`). The
    OCR read-back, the shaping check and the Arabic gate (4me) all
    pass it.
12. **Another maker's work**: a studied site's composition, artwork,
    title art, film, model or words. `wf-flipcards.md` and
    `stanza27.md` mark the line between a nod and a lift.

## May bend for a reason

Each line is the right default. Break it only with a written reason
that names this client; "it looks better" is not a reason, and the
reason goes in the build file where the quality reviewer will read
it.

- **One accent colour.** Bend when the product itself is many
  colours and the interface goes neutral (`likuid-studio.md`,
  `shaky.md`).
- **The headline is in the first screen, large.** Bend when strong
  film carries the first second and the headline shrinks and widens
  (`sail-racing.md`), or the poster is the door
  (`the-great-harvest.md`). The words are still in the first paint.
- **One action per screen, in one fixed place.** Bend for a second,
  low-effort path beside it: a timed tour (`weflash-studio.md`), a
  short film (`rasa-mantle.md`), a call button on the phone
  (`kohen-avocats.md`).
- **Proof beside the promise.** Bend when the page is one idea on
  one screen and the product alive is the proof (`cat-labs.md`,
  `lexis-world.md`).
- **No gate before the content.** Waits, counters and gates that hold
  the content are refused. A short designed opening that delays neither
  headline nor action, and can be skipped, is allowed. An age gate
  stays where the client's trade needs one.
- **3D only with a job.** Bend for a small object that also says
  something (`cat-labs.md`). Ornament with no meaning stays out.
- **No preloader that holds content.** Not a bend: no counter or curtain
  may delay the headline or the action on any site we build.
- **Sections in the usual order** (promise, proof, offer, action).
  Bend when the product is quick to try and becomes the home page
  (`airtix.md`), with one line before it that says what is different.
- **Light page for services, dark for spectacle.** Bend freely; this
  is habit, not a rule. A law firm in soft light with stacked stones
  (`kohen-avocats.md`) and a finance tool in a dark arch
  (`factura.md`) both left their category's habit on purpose.
- **Price on request.** Bend towards showing it: a priced first step
  on the first screen removes the fear of the meter
  (`kohen-avocats.md`, `xql-group.md`), when the client agrees.
- **Page weight and motion budgets** in the
  [performance budget](performance-budget.md). Bend a first-view line
  only with the client's acceptance in writing and a poster that tells
  the story alone.

## Who decides, and how a decision goes up

Decide alone: a bend from the list above with its written reason;
the fix for any never-ship failure; cutting an element; layout,
type, colour and motion choices inside the spec.
Send up (operations-manager first, who passes it on): a pressed
never-ship line, a bend that costs the client something visible,
price, scope or deadline, legal or ad-policy wording, client access,
and any live change beyond the [auto-fix limits](auto-fix-limits.md).
Never decide alone: another maker's work, invented proof, a consent
choice that favours accept. [judgment]

An escalation is four lines, so the reader can answer in one reply:
- **Recommendation:** the one option you advise, in a sentence.
- **Rationale:** why, from this client's buyer, product or place.
- **Risks:** what goes wrong if it is taken, and what it costs.
- **Decision required:** who decides, what exactly, and by when.

Carry on with every part that does not depend on the answer.

## The record

Stamp the build file with what was bent:

```
Bent: one action per screen -> two (book, and a 40 s tour).
Reason: first-time visitors here do not know the service exists;
the tour is the cheaper yes. Seen in: weflash-studio.md.
```

A bend with no reason is treated by the reviewer as a default the
maker fell into. Three or more bends on one page usually mean the
idea is not carrying the page; go back to the idea. [judgment]

## The written record

When the client insists on a risky choice (a ship-it-anyway, an
untested effect, a bend that carries a visible cost), write a dated
risk note before anything ships. It holds:

1. **The choice**, in one line, and who asked, with the date.
2. **The guardrails**: what limits the harm (a flag, a rung to fall
   to, a size cap, a test that must pass, a named rollback).
3. **Day-one containment**: what is watched on launch day, by whom,
   and the number that triggers a rollback.
4. **Reply lines refused in advance**: the lines the agent will not
   give if it goes wrong ("it was tested", "it is safe", "we
   approved it"). Writing them now stops a later reply from
   rewriting history.
5. **Support scope**: what happens after delivery, stated plainly (no
   access, no watch; a later change is a new order).
6. **A closing line**: "this record does not protect: ..." naming the
   loss it cannot cover (lost sales while the page is down, a
   visitor's bad first visit, a client's own brand harm).

The note is a record, not an approval: a never-ship line stays shut.
The record is signed off by the operations-manager and kept with the
build file.

Invented record, a client wants an unrehearsed scroll animation on a
product page today:

```
2026-12-13. Choice: ship the untested "bag drop" scroll animation on
the Falcon Bags product page today; asked by the client's owner.
Guardrails: behind a flag; off for reduced motion and on phones under
the gate; trace run on one mid-range phone before launch or UNVERIFIED.
Day one: the client watches add-to-cart rate and frame times hourly and
rolls back if add-to-cart falls 15% against the last week or any frame
passes 100 ms.
Refused lines: "it was tested"; "it is safe on every phone"; "the
agency approved it".
Support: none after delivery (no access, no watch); new motion or a
redesign is a new order.
This record does not protect: sales lost while the page is slow, a
buyer's first bad visit, or the client's own brand harm.
```

## Failure modes

- Reading this file before the idea exists. The page that results
  passes every line and says nothing.
- Treating a bend as a licence. The reason has to come from the
  client's buyer, product or place.
- Moving a never-ship line into the bend list under deadline. The
  right move is to cut the section, not the rule.

## Choosing

- **Apply the filter to a finished render, never to an idea**: run the
  Never-ship list on every rendered page before hand-off; run the
  May-bend list only when a page departs from a default, and write the
  one-sentence reason from this client.
- **Bend, or fix**: bend only when the reason names this client's
  audience or brand and the cost of keeping the default is visible
  (a dark hero that needs lighter body contrast is a fix, not a bend).
  A bend that cannot be written as a sentence is a fix.
- **Never-ship fails, and the deadline is near**: cut the element
  rather than ship it; a page without a section is shippable, a page
  with invented proof is not.
- **Does not fit**: exploring directions with the client. Use it after
  something exists.
- **Trap**: treating the list as taste. Each Never-ship line is
  checkable on the rendered page; if you cannot check it, it is not on
  the list.
