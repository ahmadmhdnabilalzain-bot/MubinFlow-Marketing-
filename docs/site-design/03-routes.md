# 03 Design routes, and the one I chose

## The default, named and struck

A UAE-facing AI agency site by default: a dark gradient or glowing
orb hero, "AI-powered growth for your business", three icon cards
(strategy, content, ads), a row of client logos, a "book a call"
button. Swap test: change the name and nothing changes. Struck.

## Directions written (the page is a ...)

1. a desk where work arrives and you stamp it
2. an org chart where one thread lights up
3. a menu with prices, like a restaurant's
4. a newsroom wall of 31 desks
5. a relay baton passed from agent to agent
6. a ledger, line by line (struck: reads as accounting)
7. a majlis with the client seated at the head (struck: cliche)
8. a control room with dials (struck: the AI default)
9. a letter from the agency, first person (kept as voice only)
10. a conveyor: briefs in, finished work out (merged into 5)

Three picked for this buyer: 1, 2, 3.

## Route A: "The approval desk" (idea: you only press approve)

- **Idea in a sentence.** The agents do the work; the one thing the
  client does is approve, so the page lets you approve.
- **Hero.** Headline, one line of explanation, the Start button. To
  the side, a stack of three paper cards on an ink desk: a social
  post, a search fix, an ad change. They arrive one after another;
  an Approve button is pressed and a mark settles on the top card.
  The stack sits in CSS 3D perspective and tilts a few degrees with
  the pointer where there is one. Cards are marked "example".
- **Layout.** Phone: headline, button, then the stack below (it is
  the picture). Desktop: two columns, text start side, stack end
  side. Below: the thread (Connect, Work, Approve) as three rows;
  priced service rows; "what we do not do"; closing Start band.
- **Type.** IBM Plex Sans and Plex Sans Arabic only. Headline large,
  tight in Latin; Arabic at its own size and 1.7 line height, one
  emphasised word, no letter spacing.
- **Colour.** Ink and paper from the platform; viridian only on the
  action (Approve, Start) and focus. Alternating ink and paper bands.
- **Motion.** One 6 s cycle of arrive, approve, settle, then rest.
  Transform and opacity. Reduced motion: the settled end state.
- **Depth.** CSS 3D only; no WebGL, no library. Zero scripts needed
  for the page to say its idea.
- **Risks.** (1) A mock card can read as a fake product screenshot;
  mitigate with "example" labels and no figures. (2) Cards need real
  Arabic mirroring. (3) Hero must hold at 320.
- **Studied support.** `cat-labs.md` (a room you see into),
  `content-software.md` (page behaves like the product).

## Route B: "One thread through 31 agents"

- **Idea.** Follow one piece of work through the agency.
- **Hero.** A node diagram of the agents (WebGL or canvas), one line
  glowing from Connect to Approve as you scroll.
- **Type/colour.** Ink ground, line art, viridian for the live node.
- **Motion.** Scroll-driven camera along the thread; scrubbing.
- **Risks.** 31 glowing nodes is the AI-agency default look; a
  canvas scene costs about 150 KB of script and GPU on a mid-range
  phone; the diagram says "complex" to a buyer who wants "simple";
  numbers of agents mean little to a clinic owner. Needs the whole
  fallback ladder. High cost for an idea the buyer does not ask for.
- **Studied support.** `rasa-mantle.md`, whose weak version this
  approaches.

## Route C: "The menu with prices"

- **Idea.** The price list is the page; say what it costs first.
- **Hero.** Large priced rows, each a service with its monthly
  figure, the Start button inline.
- **Type/colour.** Plain, paper ground, one accent.
- **Motion.** Almost none; rows reveal.
- **Risks.** Honest and fast, but forgettable, indistinguishable from
  a rate card; says nothing about how it works or why trust 31 agents
  with a brand; no memorable thing.
- **Studied support.** `xql-group.md`, `kohen-avocats.md`.

## Choice, by the agent's own criteria

Scored against the pack's criteria:

- Idea in a sentence, holds with motion off. A: yes, the settled
  card stack says "approve". B: needs the scene. C: yes.
- Not the category default. A: yes. B: no, near it. C: partly.
- Lightest route that carries the idea. A: CSS 3D. B: WebGL. C: none.
- Phone, 4G, in-app browser. A: no script needed for the idea. B:
  poster tier only. C: fine.
- Answers the visitor's job (what, cost, my part). A: yes, the part
  is "approve". B: weak. C: cost only.
- Owner's wish (animation, 3D where earned). A: earned, light. B:
  earned, heavy. C: not met.

**Chosen: Route A**, with Route C's printed prices on the services
page and Route B's single thread reduced to the three-step "how it
works" rows. Second route if the cold review fails: C with the card
stack kept only as a small illustration.

Reasons from the pack: (1) the sentence "you only press approve" is
the client's real offer ("connect once, the agents do the work, the
client approves") and holds with motion off; (2) the visitor is a
busy owner on a phone, so the lightest depth wins and the scene
ladder stops at CSS 3D (no WebGL, no script for the idea); (3) it
escapes the glowing-orb default by taking its material from the
client's own process, not the AI category; (4) accent reserved for
the action follows the platform's rule, so the site sits in the
product when it later becomes an extension.

On the owner's wish for animation and 3D: weighed, not obeyed. The
one moving thing is the approval; the depth is a perspective stack.
A WebGL scene would add weight without carrying the idea.

## Material sheet (one line each)

- Type: IBM Plex Sans and Plex Sans Arabic, self-hosted, WOFF2
  subset, two weights (400, 600) each.
- Colour: platform tokens; ink bands carry the hero and closing;
  viridian is action only.
- Texture: none; flat, like the platform.
- Motion: platform motion tokens; one cycle, then rest.
- Image: drawn interface cards; no photographs, no stock faces.
