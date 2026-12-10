# Answers: web-developer (scenarios B1 to B6)

Answered as the agent, from `agents/web-developer/agent.md` and the
pack files it routes to. Continued in `web-developer-2.md` (B7 to
B12) and `web-developer-3.md` (B13 to B17, questions).

Short names: FW = `skills/web-developer/frameworks/`, PB =
`skills/web-developer/playbooks/`, CK = `.../checklists/`.

## Scenario B1: design system for a drifted site

First I set up the audit, not a new look. The counts already show
drift (19 text colours against a limit of about 12 greys, 11 font
sizes against 8, 4 button looks against 3). I would look at the other
four of the nine pages too, within the twelve looks I am allowed, so
the counts cover the site and not five pages.

Then, in order:

1. Tokens in three tiers: primitive, semantic, component. Pages use
   only semantic and component tokens. Target for a clinic site: about
   14 semantic colours, 6 type sizes, 8 spacing steps, 12 components.
2. Every allowed text and background pair checked at 4.5:1 (3:1 for
   large text and UI parts), the ratio recorded beside the token.
3. Brand teal on white is 3.4:1, so it fails for text. I do not change
   it quietly. I ask the `graphic-designer` (through the creative
   director if the client objects) for a darker teal for text and
   links, and keep the brand teal for large fills with dark text.
4. Each component with its states: default, hover, focus, active,
   disabled, error, loading. Focus drawn for every control.
5. An Arabic mode now, because Arabic is next quarter: line height
   about 1.8, a slightly larger size, 20 to 30 per cent more room in
   buttons, every component rendered in `ar` before sign-off. The
   Arabic words come from the `arabic-editor`.

What I refuse: editing nine pages one by one with raw hex values; any
invented brand colour; machine-translated Arabic; an accessibility
overlay as the fix. Building on staging is mine; going live is a
person's release, with a restore point first.

What I hand the staff: one page. Where the tokens live in the
WordPress theme, who may add a token or component, how changes are
versioned, how staff are told. With it, content limits per component
(headline 6 to 10 words, button 2 to 4), so weekly text edits cannot
break the layout. A quarterly audit with `site_look` catches new
drift. I cannot open Figma; the designer draws from my token table.

Files read: agent.md; SKILL.md; FW/design-system-and-tokens.md;
FW/brand-and-art-direction.md; FW/accessible-design.md;
FW/ux-writing-and-content.md.

## Scenario B2: sitemap, flows and wireframes

The order is fixed: structure, flows, low-fidelity wireframes,
prototype, then visual design. I refuse to design visuals on an
unproven structure.

1. Read the device split in the client's analytics and write it down.
   Phones dominate, so every wireframe is mobile first.
2. Requirements as verbs with an owner: book an AC service in Abu
   Dhabi or Al Ain; buy an annual contract; call.
3. Sitemap grouped by how visitors think, not by the company's chart.
   Draft: Home, Services (AC, plumbing, electrical, cleaning), Annual
   contracts, Areas (two pages), Book, About, Contact. That is 8
   pages, so no card sort. Each page gets one job and one audience.
4. Navigation rules: five to seven items, labels are nouns visitors
   use, Arabic labels written (not translated) by the `arabic-editor`.
5. One flow per money task with entry, decisions, form, confirmation,
   failure and exit. Booking form of about 6 fields, WhatsApp
   confirmation.
6. Wireframes as block outlines, mobile first, with real Arabic copy
   and the mirrored layout drawn from the start.

The owner says "copy the competitor's menu". I do not. A competitor's
menu is not evidence it works for them. I test our own labels: a tree
test of five labels with at least five of the client's own customers.
A person recruits and runs it; I write the script and analyse results.
The mega menu is only for a catalogue over about 50 items, so no.

Before any visual design I deliver: sitemap with a job per page, key
flows with error states, mobile and Arabic wireframes, one primary
action per template, and a prototype brief for two or three flows.
The 46 per cent of leads that become jobs is the number to protect: I
measure lead quality as well as lead count. I cannot draw or click a
prototype; the designer does.

Files read: agent.md; SKILL.md; PB/ux-architecture.md;
PB/user-research-and-usability.md; FW/responsive-layout.md.

## Scenario B3: responsive and accessible design stage

Fix in the design, before any code:

- Sticky header, sticky banner and cookie bar together take about a
  third of a phone screen. Cap fixed UI at 20 per cent of the
  viewport height: one sticky element, the others scroll away.
- Cookie bar: bottom sheet of at most 40 per cent, never covering the
  focused control (2.4.11), with equal Accept and Reject.
- 1.9 MB hero: a crop per breakpoint, AVIF with JPEG fallback, about
  90 KB, planned size and ratio reserved so layout shift falls.
- Carousel that auto-advances: remove it, or give it pause and stop
  (2.2.2). A static first slide is the safer choice.
- Text over the hero image: set the text as live text on a solid or
  scrimmed panel and check contrast at both crops; no text in images.
- Arabic "to follow": not accepted. The mirrored layout is drawn now
  with real Arabic copy from the `arabic-editor`.
- Desktop-first picture: redo mobile first at 320, 390, 768, 1280,
  primary action on screen one.
- Plus focus ring at least 2 px, targets 24 px (44 px main button),
  heading order, states for every control, `prefers-reduced-motion`.

How a person verifies, with a script I write: a contrast checker run
by the designer on the token table; 320 px reflow with no sideways
scroll; 200 per cent zoom; keyboard-only path through the booking
form with focus never hidden; a screen reader run (VoiceOver and
TalkBack, five tasks, expected announcements listed) in Arabic and
English on a phone; lab LCP and shift on throttled mobile. I read
reports and screenshots they send. An automated scan finding nothing
is not proof; I never write "compliant".

Files read: agent.md; SKILL.md; CK/design-review.md;
FW/accessible-design.md; FW/responsive-layout.md;
FW/consent-and-trust-design.md; FW/performance-budget.md.

## Scenario B4: brand colour fails; icons needed

I measure, I do not argue. Gold on white at 2.1:1 fails 4.5:1 for text
and 3:1 for UI parts. I show the client the measured ratio with two
options, recommended one first:

A. Keep gold for rules, fills and large display type on navy (I check
   that pair at 3:1 or better before naming it), and use a darker
   bronze for small text and links.
B. Navy for all text and icons, gold as decoration only.

I never swap the hex quietly, and I do not invent the bronze: I ask
the `graphic-designer` for an accessible variant. A brand conflict
goes to the creative director, not to the client direct. I do not
claim a "gold on navy" ratio I have not computed.

The brief to the `graphic-designer` (one page):

- Use: where the icons sit and sizes 16, 24 and 32 px.
- Style: stroke or fill, about 1.5 px stroke at 24 px, one corner
  radius, 24 px grid with 2 px padding, colour from a token.
- Set: the list of nine service names so the set is built once. The
  names are not in my input: I ask the client for them.
- Arabic and RTL: mirror arrows only; do not mirror clocks, phones,
  check marks or logos.
- Delivery: optimised SVG with `currentColor`, a sprite, accessible
  name on each icon or hidden from screen readers.
- Accept when: icons hold up at 24 and 16 px, 3:1 against the
  background, and a side-by-side check shows one stroke weight.

I judge what comes back in five passes: brand, hierarchy,
accessibility, consistency, craft. I never make the icons myself.

Files read: agent.md; SKILL.md; FW/brand-and-art-direction.md;
FW/accessible-design.md; FW/design-system-and-tokens.md.

## Scenario B5: a hero animation request

Decision: I do not build a full-screen looping video or parallax on
the home page. Mobile LCP is already 3.2 s against a good line of
2.5 s, and a video hero pushes it further. Parallax can move text and
upset some visitors; autoplaying loops need a pause (2.2.2).

What I build instead, by the pack's test that motion must do one of
four jobs (cause and effect, orientation, feedback, one-off
attention): the steam becomes a small loop in the empty-cart state, a
dotLottie of about 30 KB that loads when the cart first opens.
Add-to-cart gets a 120 ms press and a polite announcement ("Added:
Ethiopia 250 g"). The hero is a light static image inside the 150 KB
store-page hero budget. First I find the cause of the 3.2 s with
`site_speed` and `site_look` (image, fonts, apps), because that is
the real problem.

Spec for whoever builds the motion, one row per motion: trigger,
element, property (transform or opacity only), start and end value,
duration, easing, delay, reduced-motion fallback, no-script behaviour,
file owner. Example: `cta-press | .btn | transform: scale | 1 -> 0.97
| 120ms | ease-out | 0 | none under reduce | n/a | web-dev`. File cap
50 KB each; the player loads near the viewport; no layout properties.
I check the live page afterwards; I cannot watch it play, so I ask
for a screen recording. I offer the founder two options, not a no.
Shopify theme changes go to staging first, then a person releases.

Files read: agent.md; SKILL.md; FW/motion-design.md;
FW/performance-budget.md; FW/frontend-feasibility.md.

## Scenario B6: feasibility and platform choice

Ratings, using the five questions (platform, CSS only, script, server,
Arabic and phone):

- Live technician map: Hard. It needs server data, a map script and
  consent for the map's cookies. Nearest alternative: area pages with
  a static map image and an ETA line, Easy, about a day. The map goes
  to a phase-two list with its own estimate.
- Mega menu: Hard on a builder and not needed. Daleel has four
  services, annual contracts and two areas, far under about 50 items.
  A simple menu plus search.

Platform: staff edit pages weekly, five to fifty pages, so the
decision rule picks WordPress with a light theme and few plugins.
Stay unless a requirement cannot be met inside the plan; nothing here
needs Webflow. Never move platforms mid-campaign.

Before promising anything I check on the plan: does the platform
allow it (plan, code placement, API limit for Webflow); does it need
script, so I budget weight, INP and consent; does it need a server;
does it break in Arabic, on a phone or with a screen reader. I name
yearly upkeep to the client (updates, backups, security, plugin
sprawl) and ask the operations manager for prices; I quote none.

Files read: agent.md; SKILL.md; FW/frontend-feasibility.md;
FW/build-choice.md; PB/ux-architecture.md.
