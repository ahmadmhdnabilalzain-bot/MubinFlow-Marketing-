# Playbook: a portfolio or case-study site with page transitions

Use when a studio, a restaurant group or a workshop wants a site
whose pages move into one another: an index of work, a case page per
project, a next-project link, with a card that grows into the page's
hero. For a client who needs a multi-page brochure with a clean
feel; for a one-page story use the
[story-scroll playbook](playbook-story-scroll.md).

Trigger: a brief for a portfolio, a menu with many dishes on their own
pages, or a project gallery.
Inputs: the list of projects with images and copy in both languages,
the brand, the build choice
([headless and SPA](../../frameworks/headless-and-spa.md)).
Output: the build, the transition spec, a `qa-report`.

Verified: 2026-12-13. Method files: [page transitions](page-transitions.md),
[CSS and View
Transitions](css-scroll-vt.md), [cursor and
hover](cursor-micro.md), [timing and easing](timing-easing.md). The code in them
was run.

## 1. Choose the rung

Take the ladder in [page transitions](page-transitions.md): native
cross-document
transitions for a plain multi-page site; Astro `<ClientRouter />`
when the site is Astro and has a persistent element; Next.js or
SvelteKit hooks when the client's app is those; a router library only
to keep a live 3D scene across pages. Done when the choice and the
reason are one line in the build file.

## 2. Plain links first

Every page is a real URL with a real link, server-rendered or static,
so the site works with no script, can be shared, indexed and opened in
a new tab. The transition is an enhancement over the link. Done when
the site passes a crawl with script off and each case page has its own
title, description and heading.

## 3. Name the shared elements

Pick one shared element per transition: the card image that becomes the
hero. Give both the same `view-transition-name`; names unique on each
page (set the clicked card's name on click, as in the CSS file). Done
when the list of names is in the spec and no page holds a duplicate.

## 4. Write the motion spec

For each transition: trigger, the shared element, the page fade, the
direction (forward slides in the reading direction, back reverses it,
mirrored in Arabic), duration 250 to 350 ms, ease-out, reduced-motion
fallback (an instant swap). Done when the spec has one row per
transition and one per persistent element.

## 5. Persistent parts

Navigation, a theme switch, a sound toggle, a cursor and any 3D
scene live in the layout and stay. Mark the outgoing content `inert`
during the move. Done when focus never lands in the outgoing page
and the persistent parts do not remount.

## 6. Load and prefetch

The next page must arrive before the click feels dead. Prefetch the
next case on pointer enter and on focus of its link, not on page
load. Reserve image boxes with width and height; use a low-quality
placeholder and the real image for the hero so the shared element
has size on the new page. Done when the click-to-first-frame of the
new page is under 400 ms on a throttled mid profile; if not, remove
the transition on that route. [judgment]

## 7. Behaviours that break silently

- Back and forward: the transition reverses; with Next.js, history
  navigation does not animate and must not be promised. [S620]
- Analytics: a virtual page view per route change; consent state kept
  ([consent and data layer](../../frameworks/consent-and-data-layer.md)).
- Titles, focus move and a route announcement.
- Scroll position: top on forward, restored on back.
- Deep link to a case page, opened cold, renders fully.

## 8. Arabic

Mirror the layout, the slide direction and the "next project"
arrow; use logical properties; check the transition in RTL with the
type reveals moving by word. Done when the Arabic site's forward
transition moves right to left.

## Choosing

- **Persistent parts and page transitions** (this playbook): many pages
  the visitor moves between and shared elements that should carry over.
- **Plain links with a view transition** where the browser has it: a
  three-page brochure; no framework needed.
- **Story playbook**: one long page told in beats.
- **Full-page transition library**: only when an element truly persists
  across routes; otherwise the weight buys nothing.
- Decide by how many pages and whether an element persists. [judgment]

## Fits and does not fit

Fits many pages the visitor moves between (portfolio, many dishes). Does not
fit a single story page or a three-page brochure; use the story playbook or
plain links, and say why.

## Quality gate

- Every route works as a plain link with script off.
- Each shared name is unique per page; the spec lists them.
- Transition 250 to 350 ms; none over 500 ms. [S629]
- Reduced motion: an instant swap, no movement, persistent parts
  still persist.
- Click to first frame of the next page under 400 ms on a throttled
  mid profile.
- Back, forward, deep link, new tab and share each tested.
- One router; one animation engine; audit script clean
  ([script](../../scripts/motion-audit.mjs)).
- LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile. [S1][S2]

## Worked example: Studio Falaj, Sharjah (fictional)

An architecture studio with twelve projects, bilingual, on Astro.
Choice: Astro `<ClientRouter />` (the studio keeps an audio toggle and
a small hero canvas across pages). The index is a grid of twelve
cards; the clicked card's image takes the name `hero` and becomes the
case page's hero; the page fades 300 ms; the case slides forward in
the reading direction (left in English, right in Arabic mirrored);
the audio toggle uses `transition:persist`; the cursor is a dot on
fine pointers only. Prefetch the next case on hover and focus. Under
reduce: instant swap. Gate targets: first frame of the next page under
400 ms; LCP 2.2 s on the index; audit clean. The agency's own site
would follow the same plan.
