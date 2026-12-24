# Where each order decides what to make, and where the reason is lost

Read from the code on 24 December 2026. No order was run for this file.

## 1. Social content (`tools/lib/social-order-*.mjs`)

| Step | Code | In hand | Decides |
| --- | --- | --- | --- |
| brief | `briefOf` in `social-order-wiring` | signed facts | - |
| positioning | `social-buyer-profile` | brief, web research | who |
| days, forms | `social-calendar.slotsOf`, `mixOf` | count, date | form |
| ideas | `social-ideas-first` | brief JSON, kind | what |
| pick | same, a buyer seat | four ideas | what |
| words | `social-order-next` writer | brief, seed line | words |
| picture | `social-order-draw.coverShot` | `w.picture` only | shown |
| film | `social-genfilm*`, `social-motion*` | the written film | shown |
| judge | `social-order-judge`, buyer, stranger | the piece | pass |

- Decides what is made: the form is code (a quarter each); the subject
  is the writer's four ideas and a buyer seat's pick.
- No strategy, pillar or month plan is filed or read. Positioning (who,
  today, cost, difference) is the only strategy input.
- Lost at: `chosenLine` (the idea becomes one seed sentence); the
  picture step gets `w.picture` alone, so buyer, difference, caption
  and next step never reach the picture or film prompt; nothing checks
  that one link follows from the one above.

## 2. Social campaigns (`worker-service/src/ads-*`, `ads-maker.ts`)

Form -> account link -> plan (budget split by code) -> one ad per
platform from one call -> blind readers -> client's approval.
The writer has brief, positioning, profile and budget split. No
strategy, objective per ad, pillar or scenario. The reason is never
written down: only the ad's words are kept.

## 3. Photo and video (`ugc-photo-video`)

No order flow: `org/service-chats.json` has UGC, photography and
videography with `open: false`, `intake: null`. Films are made only
inside social content (and campaigns use the client's own media).

## 4. Website (`concept-wire`, `preview-run`, `website-*`)

Signed brief -> study and rules -> creative director writes five
concepts -> editor, blind bench and `marketing-strategist` judge
distinctness -> image prompt per preview -> picture -> judge -> build.
Decides: the concept writer, from brief and study. No strategy is
filed first: the strategist only judges. Lost at: the preview writer
works from the concept and facts; no line says which buyer change a
picture serves.

## 5. Logo (`logo-brief`, `logo-routes`, `logo-ports-order`)

Intake -> brief (onboarding seat) -> account manager pass, client
confirms -> routes (logo designer) -> read-back -> approval -> kit.
Decides: the route writer, from the brief. No strategy, audience
change or claim is filed; a route's reason is not tied to a buyer.

## 6. Search (`worker-service/src/search-*`)

Form (sector, areas, goals, positioning lines) -> audit of the site ->
change set and themes built by code from audit and store lines ->
senior approval -> hand-over. No picture or film. Themes come from
area, sector and page terms; no strategy says which buyer each serves.

## What the pool and contract expect

`org/lifecycle/strategy.json`: research dossier, competitor watch,
`marketing-strategy`, `content-pillars`, ... `marketing-strategy` needs
budget, KPI tree and forecast, and `content-pillars` needs stage shares,
targets and campaign ideas. The order flow makes none of them. For one
small order the fitting parts are: the positioning shape
(`MarketingPositioning`: who, today, cost, difference, proof, notYet),
pillar detail rows (`content-pillars.pillars.details`) and its
`notMaking` rows.
