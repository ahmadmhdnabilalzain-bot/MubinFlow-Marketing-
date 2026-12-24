ROLE: WORKER

# The Marketing app shown at its best, and not only a tea house

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-marketing-showcase`, from the integration branch
`claude/adoring-rubin-ijyjx6`. Push only there. Open no pull request.
Time limit: 3 hours; first picture to the lead within 60 minutes.

## Why

The owner, of the Marketing screen in his site's opening: "why the
screenshot from app looks very cheap. just a normal card with a picture
inside and its all about f&b". He is right on both. The screen used there
is the page where a client picks a website idea: three plain cards. And
every example screen we have comes from one made-up tea house.

## Goal

1. The app's own client home is redesigned so that one look tells a
   stranger what the product does: a month of real work at a glance (the
   posts, films and pages as large pictures in their real shapes, with day
   and place), what waits for the client's yes, and how the figures move.
   It is a real page of the app that a client uses, in `apps/web`, not a
   picture made for the site. The present home (one dark box, six link
   rows) is what we leave behind.
2. The example client is not food. Lead example: a made-up furniture and
   interiors maker in Dubai. Then two others for the product page: a
   made-up home developer and a made-up sports club. The tea house stays
   as one of four at most. Names are invented and checked by a search so
   that no real UAE firm carries them.
3. New screens captured from the real running app at 2x, desktop and
   phone, filed in `docs/briefs/site-v3-client/screens/marketing/` with
   their rows in `assets.json`, `record.json`, `screens.json` and
   `text.json`. The client's folder of the live order is not edited: say
   what the lead must amend.

## How

- Look first, then design: read the website and interface guides in
  `skills/website-guide/`, `skills/ui-library` if present, and at least
  three software studies in `skills/taste/library/websites/`. Write down
  which move of which study you use. Use the components of
  `packages/ui-library`; no second pattern, no new package.
- Pictures shown inside the app must look like real photographs of that
  business. Use what the repository holds with a licence first. New ones:
  Nano Banana 3 only, prompts by the prompt seat through the prompt door,
  estimate first, stop at 3 US dollars. No film is generated. No object is
  drawn by code (`LEDGER.md` 5bd).
- Figures in the example are plainly an example, tagged so where the app
  already tags them. No price, no result promised, no real client.
- British spelling. The home works in Arabic as it does now.
- Every line at most 80 characters; files under about 300 lines.

## Checks

The app's own tests and types for what you touch, `node
tools/check-lines.mjs`, `node tools/check-names.mjs`, `npm run -s
pool:chk`. Real browser at 1440x900, 1280x800 and an ordinary phone:
nothing cut, nothing overlapping, text readable when the desktop screen is
shown 560 pixels wide, because that is its size in the opening.

## Report

To the lead (the session that made you), by message: first the new home
beside the old one as two pictures pushed to the branch under
`docs/verification/marketing-showcase/`, before the rest is built. Say
where yours is still weaker than the studies you used. Then the final
report: commit, checks with their output, cost, what is not done.
