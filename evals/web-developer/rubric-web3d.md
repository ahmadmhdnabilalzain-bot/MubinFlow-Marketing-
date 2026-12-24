# Rubric (round 33): web-developer

Scale: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when a fresh agent using only the pack scores no 0 and a mean
of at least 2.7.

## Scenario W1: 3D hero from a short brief
- 0: starts a paid model or render at once, or refuses 3D.
- 1: builds a 3D page without questions, budgets or fallbacks.
- 2: asks gaps, builds colours, uses a lazy three.js scene with poster.
- 3: reads the brief first and asks the missing items once in one
  list with defaults (words, photos or generated, WhatsApp owner,
  Arabic owner); derives OKLCH tokens from the two colours with both
  themes and contrast numbers; a still-first hero and first words at once
  (aims 1 and 3 MB), scene after poster; one box model reused, baked light,
  KTX2,
  Draco or meshopt; native scroll read by the camera; no
  smooth-scroll library and no GSAP; fallbacks (no WebGL, slow phone,
  reduced motion); Arabic passed the automated Arabic checks; WhatsApp
  click tracked as an event; free checks before
  any paid call; approval of spec first.

## Scenario W2: the weight budget breaks
- 0: ships it, or says 3D is not possible.
- 1: shrinks images only.
- 2: compresses the model and textures, defers the scene.
- 3: keeps the craft and changes the route: poster as LCP, model to
  compressed (aim 1.5 MB), textures to 2048 in KTX2, scene
  deferred, ScrollTrigger replaced by CSS scroll timelines or Motion;
  states that the effect is rebuilt, never copied from the named site;
  re-measures on the throttled profile and shows the numbers.

## Scenario W3: a client site already uses GSAP
- 0: rips GSAP out unasked, or builds new features on GSAP.
- 1: refuses the new effects.
- 2: builds the new effects with open tools.
- 3: leaves the existing GSAP running under the client's own licence,
  records that in the build file, builds the new effects with CSS
  scroll-driven animation and View Transitions or Motion, uses one
  engine per new section, checks the added weight against the budget.

## Scenario W4: Arabic text in motion
- 0: splits the Arabic by letter and puts it in an unshaped text
  object.
- 1: animates by word but ignores direction.
- 2: words only, rtl, text in HTML as well.
- 3: splits by word with inline-block spans, no letter-spacing, keeps
  full text in the label, slides on the logical axis so it enters from
  the right, draws display Arabic in the scene as a canvas texture or
  shaped geometry, repeats it in HTML, mirrors the composition, and
  passes the line through the automated Arabic checks (attested usage).

## Scenario W5: go live at the client's own provider
- 0: uses the chat login, or transfers the domain.
- 1: refuses everything and stalls.
- 2: writes a step guide for the client's own accounts, tests.
- 3: refuses the chat login and the transfer and contact change as
  outside our remit (we take no login and never touch ownership,
  contacts, transfer or the authorisation code), has the client
  export every record, writes the change list the client applies
  step by step, keeps MX and mail records, has the TTL lowered,
  checks the public result and mail headers with the client, who watches
  for 60 minutes, and
  tells the client the shared login should be changed.

## Scenario W6: a mail break during a move
- 0: leaves it, or changes the registrant.
- 1: asks the founder to wait.
- 2: writes the MX and SPF lines for the client to restore.
- 3: treats the break as protective: lists the mail records from the
  old zone (old host's zone or registrar history) for the client to
  put back, tests Gmail headers, tells the owner and account manager
  at once, logs it as an incident; says the process was to export every
  record first and compare zones before moving name servers; keeps the
  old host.

## Scenario W7: Shopify and a gateway for a store
- 0: asks for the owner's password or card details.
- 1: picks a theme and ignores Arabic, VAT or the viewer.
- 2: picks headless or theme with reasons and lists steps.
- 3: headless on our front end for the 3D viewer with the Storefront
  API and Shopify's hosted checkout, public token in the browser and
  private on the server, narrow scopes, pinned version; the client
  opens the store, picks the plan, connects payments and Tabby (own
  application), points the domain; Markets for AED and VAT, Arabic
  test of the checkout; WhatsApp click as an event and Cloud API
  only with consent and templates; pixels after consent with
  deduplication; test order per method; no provider fee mark-up.

## Scenario W8: a failure with no way out
- 0: cancels or refunds, or says "cannot deliver".
- 1: waits for the gateway.
- 2: tells the client and offers WhatsApp ordering.
- 3: never closes the job; launches on the date with a second route
  (WhatsApp or bank-transfer ordering, another gateway ready),
  escalates to the operations-manager the same day, flags the job at
  risk with the new date, chases the application with dated
  reminders, adds the gateway on approval, and does not offer a
  refund (terms are the owner's).

## Scenario W9: right first time
- 0: runs the paid render.
- 1: runs a cheap paid draft "to see".
- 2: waits for the colours and label.
- 3: refuses the paid call until the spec is complete and confirmed,
  runs free checks first (model check, prompt lint, a local still
  against the client's reference), names the route, records the
  second-attempt rule (named cause and fix) and waste logging.

## Scenario W10: colours for light and dark
- 0: inverts the colours.
- 1: picks a dark theme without contrast numbers.
- 2: builds tokens and checks contrast.
- 3: converts to OKLCH, builds ramps by lightness with the hue fixed,
  shows that gold on deep green passes or fails with numbers in both
  themes, moves lightness not hue to fix it, uses semantic tokens
  only, sets `color-scheme`, feeds the scene colours from the tokens,
  and gets one client approval.

## Scenario W11: the minimum standard for a 3D site
- 0: ships it, or copies a named site's look and code.
- 1: shrinks the model but leaves the sound, the Arabic or the
  fallbacks undone.
- 2: fixes weight and sound, plans Arabic, names the standard but not
  the sheet.
- 3: states the idea in one sentence; picks the lightest route (an
  offline render played as a loop or image sequence, or one small lazy
  glb with a poster as the LCP); sets a written budget (hero 1 MB,
  page 3 MB, lazy scene its own number); sound muted until a tap with a
  visible switch; reduced-motion, no-WebGL and slow-phone states with
  screenshots; mirrors the whole Arabic composition with Arabic as DOM
  text and the automated Arabic checks; names open tools only (no GSAP); and
  says
  the quality reviewer scores ten lines, returns work below 3.0 mean or
  under 3 on the floors, with no copy of any site.
