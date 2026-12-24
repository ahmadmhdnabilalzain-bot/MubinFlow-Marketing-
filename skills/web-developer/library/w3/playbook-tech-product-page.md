# Playbook: a technology product page

Decision rule: the product's own interface is the hero; motion is a
short loop that explains it; 3D is a small accent (aim 0.5 MB), and
only if the product is spatial.

Map: steps 1 to 3 message and proof; 4 to 6 build; 7 and 8 software
parts and labels; 9 gate; worked example last.

Verified: 2026-12-13. Method files:
[recurring stacks](recurring-stacks-by-site-kind.md),
[weight ledger](weight-ledger-from-teardowns.md),
[CRO page design](../../frameworks/cro-page-design.md). Evidence: nine
technology sites in the teardown (`docs/benchmarks/web-award-sites/tech.md`).

**Trigger**: a software product, app or developer tool needs a landing
or home page that explains and converts.
**Inputs**: the one-line promise, a real product screen or recording,
three proofs, pricing or the demo action, copy in the chosen languages.
**Output**: the page in the `landing-page-build`, the QA report, the
tracking plan.

## Steps

1. **Write the promise and the action** (start, demo, call). Done when
   both sit in the first screen as HTML.
2. **Choose the hero**: the real interface (default), a short loop of
   it, or a small 3D accent. Done when the choice has a weight.
3. **Gather proof**: three real facts or customer lines from the client;
   no invented logos or figures.
4. **Build**: type-led layout, the interface image as a WebP at the shown
   size, a short compressed video loop (aim 1.5 MB) only if it explains a flow
   (Rive is not on the `site_workspace` install allowlist).
   Scroll reveals by CSS timelines. [S713]
5. **Arabic**: mirrored layout; the interface shown in both languages
   if the product supports both.
6. **Fallbacks and reduced motion**: still frame of every loop.
7. **Software page parts.** Build, in this order of value to the buyer
   [judgment]:
   - Use cases: three, in the buyer's words, each with the job done.
   - Features ordered by what the buyer needs first, each with its
     benefit; the rest behind a link.
   - Integrations: only real logos supplied and permitted by the
     client, each one the product truly connects to.
   - Pricing and packaging: plans, what each includes, billing period,
     VAT stated; or say plainly that pricing comes by demo.
   - Onboarding: what happens after sign-up, in three steps, and how
     long to first value if the client can prove it.
   - Docs and support: link to docs, support channels and hours.
   - Trial or demo flow: what the visitor gets, whether a card is
     asked, how to cancel. Fields few; button words the result.
   - Security and uptime claims need the client's written evidence;
     otherwise leave them off.
8. **Label demos.** A sandbox, demo or sample-data view says so on the
   screen and in the caption; sample data is never shown as a live
   account. The interface is shown full-bleed and real, never in a
   drawn browser or app window.
9. **Gate.**

## Quality gate

- Promise and action in the first HTML; no pop-up over them.
- Aims: total page 3 MB on desktop; script 500 KB; any 3D accent 0.5 MB, with
  a poster and no effect on the action.
- LCP 2.5 s or less, layout shift 0.1 or less, INP 200 ms or less on the
  phone profile [S1][S2]; banners reserve their space (six sites in
  the teardown shifted more than 0.1).
- A scene exported for one graphics backend is not shipped; both or the
  poster.
- Form or demo booking works by keyboard and in Arabic.

## Worked example (fictional business)

Hisaab, an invented bookkeeping app for small UAE businesses, with
invoices in Arabic and English.

- Promise: "Send a clear invoice in Arabic and English from your phone
  in a minute." Tax lines show as the client's accountant sets them;
  the page makes no compliance claim.
- Hero: the invoice screen as a WebP (110 KB) with a 1.2 MB loop of the
  send flow, poster and still for reduced motion.
- Accent: none. The product is a screen, not an object.
- Proof: three customer lines supplied by the client, each with a
  signed approval.
- Plan: 1.9 MB desktop, 1.4 MB phone; script 180 KB.
- Plan only; measure at the gate.

## Failure modes

- A 3D object that adds 4 MB and does not explain the product.
- A hero loop of 11 MB. A banner that shifts the layout.
- Invented customer logos.

## Choosing

- **Real interface as hero** (default): the product is a screen. Does
  not fit a hardware product; show the object.
- **Short loop of the flow**: only when a flow explains the value. Does
  not fit when one screen already does; a loop adds weight for nothing.
- **3D accent** (aim 0.5 MB): the product is spatial (a device, a
  sensor). Does not fit software; a decorative object that explains
  nothing is the failure mode in the teardown. A brand or sales page still
  carries one of the three depths (5bb): film or 3D made in advance.
- **Rive** for an interactive explainer; **video** for a recording of a
  real flow; **CSS scroll timeline** for reveals. Choose the lightest
  that shows the flow.
- Decide by the one fact the visitor needs before they act. [judgment]

## Fits and does not fit

This playbook fits the kind of site named in its trigger; it does not fit the
neighbouring kinds in the [index](index.md). The worked example is one case, not
a template: say why its choices fit this brief and why the near alternatives
(another route, another tier) do not.
