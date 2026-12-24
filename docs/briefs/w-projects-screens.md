ROLE: WORKER

# W-PROJECTS-SCREENS: real screens of MubinFlow - Projects

Do the work yourself, start no sub-sessions, never read `HANDOVER.md` or
`LEDGER.md` here. Read `docs/briefs/attachments/lean-rules.md`. The
product's own `CLAUDE.md` is for its own team: for you it is material.

## Owner's words

Asked "May I take the MubinFlow Projects screens from your
project.management repository, with demo data?": "Use that repository".

## Goal

A set of sharp screens of the product for mubinflow.ae, as the site
already has for Insurance Brokers.

1. Clone `https://github.com/ahmadmhdnabilalzain-bot/project.management`
   outside this repository (public, read only). Push nothing there. Do
   not open, wake or change its online demo: run the web app on your own
   machine. The shortest road is probably its own browser tests in
   `apps/web/e2e`, which serve every screen with made-up data; else the
   web build with `VITE_DEPLOYMENT_PROFILE=demo`.
2. Take screens only of the parts its `docs/HANDOVER.md` lists as "Real,
   with screens": project home, Home, My Work, drawings, submittals with
   the review and the signature, requests for information, site,
   meetings, contracts, organisation chart. No page marked "Preview" or
   listed as an example, and no page with an error, an empty state or a
   test's leftover in it.
3. Each at 1440 and 390 wide, English and Arabic, device scale 2, light
   theme and dark if it has one, PNG without a browser frame. Real
   content on screen: a real sheet in the drawing view, several rows in
   a list. About 8 to 12 different screens, best first.
4. Every person, company, tower and figure is invented data of the demo.
   Look for a real name, e-mail, phone, address or key in each picture
   and leave out any that shows one.
5. File them where the order's Insurance Brokers screens are filed
   (`screensDir`, `screenAssets` in `jobs/mubinflow-ae-site/order.json`),
   by the flow's own way, each with a line: what it shows, who sees it,
   demo data, source commit. Do not edit `order.json` by hand and do not
   touch the concept step: another session works on
   `claude/w-own-site-go`. If filing needs the order, write the list to
   `docs/briefs/site-v3-client/projects-screens.json` and say so.
6. Look at every picture yourself at full size before you file it.

No paid call. Lines at most 80 characters. Run
`node tools/check-lines.mjs` and the tests that name the files you add.

Branch `claude/w-projects-screens` from `claude/adoring-rubin-ijyjx6`;
push only there, no pull request. Time: one hour; push what is good
after 30 minutes. Report by send_message to
session_013JoX2gufpA9B8Vif9hnGGA: the branch, the screens in order of
strength, anything that looked weak or broken in the product.
