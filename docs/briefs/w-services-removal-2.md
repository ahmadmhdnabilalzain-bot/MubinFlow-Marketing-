ROLE: WORKER

# w-services-removal-2: the removal, in three shares

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Then
read the list: `docs/verification/services-removal.md` on branch
`claude/w-services-only-five`. Base: that branch, with the newest
`claude/w-org-23` merged. No paid call, no order run, no pull request,
`[skip ci]` in each commit. Never wait in the foreground.

## The owner, 25 December 2026 (LEDGER 5di)

"We dont do email marketing"; "Anything apart from the agreed services
after adjustments need to be removed totally from the code." The five:
website; logo and identity (logo, business cards, email signatures, stamp,
letterhead, presentation); social media content; search; paid ads
management. The Conversion Specialist stays: "Fine keep him".

## Rulings on the open points

- Everything marked "goes" goes. Also: out-of-home, `clv`, `mix-model`, the
  bundle routes, the "profile" and "ugc" routes, the Klaviyo half of
  `connect-crm`.
- App marketing: only what teaches paid ads for an app stays, moved into
  the ads knowledge; the rest goes.
- Stays: the costing knowledge (what our own orders cost) without the
  `cost-model` document; booking and shop on a client's website; the CRM
  write of a website enquiry; `conversions` and `attribution` as ad
  measurement; `listening`; the words that spot a request for extra work;
  `connect-shopify`, `client-sdk` and the proof sites, untouched for now.
- Mail that serves an order and the mail of a website form stay, through a
  plain sender. No list, no campaign, no template mail.
- No live data is touched: code and files only.

## The shares

1. **Documents and services** (branch `claude/w-services-only-five`):
   `org/services.json`, `org/artifacts.json`, the contracts and engine
   parts of the gone documents, their intake and needs, the lifecycle, the
   routes, `org/service-chats.json` rows; the Conversion Specialist's one
   job in `bar-compare`, as the list describes: `cro-audit` cut to scope,
   verdict and findings, signed by the creative director, faults returned
   to the web developer or by a new road to the copywriter, each return a
   confirmed talk on the shared channel, on our own site too. Then the
   five-services test over every tracked file: it fails when a sixth
   service, its document or its name returns.
2. **Packages and screens** (branch `claude/w-services-gone-code`):
   `connect-email`, `email-build`, `connect-whatsapp`, `experiment-stats`,
   `clv`, `mix-model`, the UGC code, the talent sign-up and its pages, the
   Klaviyo half of `connect-crm`; first the plain sender for website form
   mail, with its test. Workspace lists, build lists and imports follow.
3. **Knowledge** (branch `claude/w-services-gone-packs`): `crm-email`,
   the 115 files of the conversion pack, `out-of-home`, app marketing, the
   parts of kept packs that teach email marketing, conversion testing, UGC
   or shoots, brochures, signage and invoices; exams, indexes and maps
   follow. Read each file before it goes: a sound rule one of the five
   needs is moved, not lost. List what you moved.

The company profile and signage code go with `w-services-packages`;
Pinterest ads go with `w-services-ads`. Leave both. A generated file is
never merged by hand: settle it, then regenerate.

## Done when

No reference to a removed thing is left in your share (say the search);
typecheck and the suites your files touch pass; reds that are on the base
are named. Report: head, deleted counts, moved rules, what is not done.
