# Playbook: specify a landing page

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

Trigger: a new campaign, a rebuild, or an audit finding that needs a
new page. Output: `landing-page-spec`
([template](../templates/landing-page-spec.md)). Effort: 3 to 5 hours.

## Inputs

`marketing-strategy`, `measurement-plan` (events), `performance-report`,
`optimisation-plan`, the audience and offer, ad copy and keywords
from the ppc-specialist, brand rules, proof assets, legal limits.

## Steps

1. Define the one conversion and the visitor's intent per traffic
   source. Done when each ad group maps to one page and one action.
2. Write the message-match table
   ([message match](../frameworks/message-match-and-first-screen.md)).
   Done when the first-screen promise repeats each ad's promise.
3. Order the sections by the visitor's questions, not the
   company's story. A usual order: promise and action; proof
   snapshot; what you get; how it works; price or range; proof in
   depth; objections; guarantees; final action. Done when each section
   names the question it answers and its owner.
4. Spec the first screen for 360 by 640 px, then desktop.
5. Plan proof and trust ([trust](../frameworks/trust-and-social-proof.md));
   each item has a source and a client approver.
6. Spec the form or contact route ([forms playbook](forms-and-lead-flows.md)).
7. Bilingual and RTL rules, where the client chose Arabic: it is its own page,
   not a translation widget; mirror the layout with `dir="rtl"` and logical
   CSS properties [S51]; isolate numbers and Latin terms with
   bidirectional markup [S52]; set `lang` on pages and on language
   switch links [S53]. Done when each language has a mirrored
   wireframe note.
8. Technical requirements: copy the page weight budget from the
   web-developer pack's performance budget file and state the vitals
   (LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile [S2]); list
   the events the page must fire, copied from the `measurement-plan`
   by the measurement pack's event names (the spec defines none);
   consent as in the plan; accessibility; no pop-ups on arrival.
9. Compliance: claims list for the client's signer; prices shown with
   VAT ([uae.md](../uae.md)).
10. Test plan: the first test the page enables; or the reason the page
    cannot be tested.
11. Cold-build read, before the quality gate. The spec must hold every
    build input: site stack, tag manager and container, form endpoint
    and field names, messaging number and prefilled text, brand asset
    file names and sizes, consent tool and cookie categories,
    language and direction settings, analytics event names, owners.
    No placeholder text. An unknown reads "Not known: how found, owner,
    default used meanwhile". Then an automated cold reader, holding
    only the spec, lists every question it would need answered to
    build; you have no tool that starts one, so until one has run,
    read the spec yourself as that reader, holding nothing else, and
    write "self-read" beside the count. Fix the spec until none
    is blocking; write the final count in the artifact header
    ("Cold-build read: n blocking questions, YYYY-MM-DD"). Done when
    the count is zero.
12. Quality gate: [pre-handoff checklist](../checklists/pre-handoff.md).
    Send to performance-lead; then to web-developer, copywriter and
    graphic-designer through the artifact.

## Decision points

- One page or many: build separate pages when intent differs
  (emergency repair against annual contract); one page with sections
  when intent is the same.
- Navigation: remove for paid landing pages when the page is a single
  action; vendor tests of removal show mixed results and no sample
  details [S67][S68], so do not promise a lift.
- Long page against short: long suits high-consideration purchases
  and cold traffic; short suits warm traffic and low price
  [judgment].

## Choosing

- Paid traffic from one intent: one page, one offer, one action.
- Mixed traffic: a general page with clear routes by audience.
- Regulated claims: the signer named before copy; claims on a checked list.
- Bilingual: one template, two languages with equal content and a switch
  on every page; Arabic written by the copywriter, checked by the
  arabic-editor.
- No developer yet: spec the page in blocks a builder can place, with
  limits for each text slot.

## More traps

- A spec with no measurable goal or tracking list.
- Copy and layout specified separately.
- Leaving mobile and Arabic behaviour to the build.

## Failure modes

- A spec that is a design brief in disguise; keep to requirements.
- Copy placeholders left for the copywriter to guess; give the points.
- Build inputs left as brackets or blanks: a fresh reader asks about
  them. Catch: the cold-build read.
- A page in English only for an Arabic ad.

## What to check first when a new page underperforms

Message match against live ads, speed on mobile, first-screen
clarity test.
