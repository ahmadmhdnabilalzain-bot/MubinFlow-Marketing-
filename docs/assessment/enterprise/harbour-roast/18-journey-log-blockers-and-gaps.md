# 18. Journey log, blockers and gaps found (all screens)

The journey follows `org/product.json`, in order. For each screen: what
the rehearsal did, what the app does for real, and the blocker (a
"Blocked by" line names a missing tool, key or person). Rehearsal;
fictional client. Nothing here claims compliance or certification.

## The screens

1. intake (confirm the brief): done in 01 from the tender text. App:
   the intake reader reads files and notes; here no file existed. Ready
   in form. Blocked by: the client's own figures (a person confirms).
2. recommendation (choose a tier or none): done in 02. App: three
   content packages plus services priced apart; price rule applies.
   Partly. Blocked by: Costing Analyst (agent 28 not built); no
   enterprise tier; no hourly rate card for a global buyer.
3. setup (access, onboarding pack, Arabic brand sheet): 03, 04, 05.
   App: access by each platform's own sharing screen; no password.
   Partly. Blocked by: named client admins; Arabic reader; Copenhagen's
   approval of the Arabic line.
4. terms (accept the terms): 06. App: a click. Not yet for this buyer.
   Blocked by: signed master agreement, data addendum, insurance, a
   lawyer, a signing person.
5. strategy (approve): 07. Ready in form. Blocked by: the app's data
   and the client's definition of "reactivated".
6. plan (budget, creative direction, calendar, community rules,
   lifecycle map, paid plan): 08 to 12 and 10. Ready in form. Blocked by:
   Copenhagen (5 working days); points rules; CRM or loyalty platform
   name; duty phones.
7. batch (copy, design, video, release): 13 to 15. Copy: ready.
   Design: specs only. Video: specs only. Not releasable until the
   rights gate is cleared (film and audio plans). Blocked by: owner's
   plan decision (spends money); a shoot; talent; music.
8. campaign (build, launch, creative, boost): 16. App: no live link to ad
   accounts in the product; the build is a specification the client's
   buyer or a person enters. Not yet for live launch.
9. queue (release or refuse prepared actions): the opening fortnight
   would hold about 60 prepared actions. The client wants Gulf Brand
   Manager first, then Copenhagen on named items. The screen has one
   person per class (client or operator). Partly: one approver, not a
   chain across companies.
10. grant (a standing release no plan creates): examples this client
    would want: maintenance mandate for the app store pages, the
    research pull rules for the listening. Not tested. Ready in form.
11. change (approve a change to scope, price or dates): likely events:
    the client adds Qatar and Kuwait stores after opening; the date of
    22 April moves. A change order would price the added pieces by the
    same rule. Ready in form.
12. library (approved media not yet posted): holds the opening
    fortnight's films until released; would show the held pieces in a
    crisis. Ready in form; not tested.
13. flagged (a held item, released by the named person): the held posts
    in a crisis (the "never-automatic" and "platform-rule" holds). Ready
    in form. Gap: no hold that the account manager can apply by phone
    at night; see gap 9.
14. link (link a platform): Meta, TikTok, Snapchat, YouTube, X, Google
    Business Profile, WhatsApp and email have connectors in the repo
    (`packages/connect-*`). Partly: Ready for the platforms; none
    tested live with this client. GA4, Search Console, Google Ads and a
    CRM are not linkable.
15. top-up (add to the content budget): the client's card is charged for
    extra pieces. For a global brand this is a purchase order.
    Not yet: procurement pays by invoice and PO, not card.
16. switch (level 1 on, 2 off): the account manager's emergency stop
    exists in principle. Ready in form; the crisis plan uses it.

## Blockers met (a "Blocked by" line each)

- Costing Analyst (agent 28) not built: costing done by hand.
- Claude token rate and credit prices not read at source today.
- No enterprise tier; three packages only. No hourly rate card.
- Click-through terms only; no master agreement, data addendum,
  insurance, anti-bribery declaration, or signing person.
- No certification, penetration test, single sign-on, restore test,
  named on-call person, region decision for production.
- Film and audio commercial-use gate (ledger 4cj).
- No live link to GA4, Search Console, Google Ads, a CRM or loyalty
  platform, or a mobile measurement provider.
- People: named client admins; Arabic reader; duty phones (Global Comms,
  venue manager, CRM Lead); shoot crew and talent; listener for the
  voice; the table-top facilitator on 14 April; Copenhagen; Global
  Legal; the promotion permit; the harbour's filming permit.

## Gaps found (for the lead; no pack or code was edited)

1. Cross-company approval chain: the client screens hold one approver
   per class. A franchise has the partner, a global studio, global legal
   and global comms, each with a clock and a language. Add an approval
   record with roles, clocks and "reads Arabic or needs a gloss".
2. Pre-approved Arabic holding lines: the community-rules template asks
   for holding lines in both languages; the client brief of a global
   brand had only the English one approved. Add a checklist rule: no
   plan is released until the Arabic holding line is approved.
3. Arabic check on replies: the setting shows every Arabic piece to the
   client before it goes public. In a crisis this adds a wait. Decide
   and write whether an approved reply set counts as shown.
4. Duty line and after-hours release: there is no route for a human to
   release or hold at night by phone. A crisis at 22:00 needs a push to
   a named person and a one-tap hold.
5. Creator contracts: no template for "pause on call" and permit proof;
   add to the influencer playbook and to the claims log shape.
6. Reactivation target tests: no rule in the strategist's pack that
   compares a client's target with the benchmark and flags it as
   unrealistic in the brief (the rehearsal did it by hand).
7. Brand colour contrast: the designer's checks do not list a contrast
   test for the client's brand book accent. The rehearsal added it.
8. Cost lines: the cost sheet shape for the Costing Analyst should show
   internal and client views (4bh); this rehearsal had to separate them.
9. Multi-market: only the UAE was rehearsed. Qatar, Kuwait and Bahrain
   have packs (gcc-markets) and a franchise partner for four markets;
   the app has no multi-market client or per-market approvals.
10. Event support: no event-production pack (run of show, vendors,
    permits). The rehearsal wrote the strategy line only.
11. Listening in real time: the listener is a scheduled run, not a
    stream; a 24-hour watch needs a person or a feed.
12. Promotion permits and WhatsApp template approvals are human steps
    with no tracker; add them to the access checklist as dated items.
13. Delivery: a 30-piece month for a flagship opening plus app relaunch
    is thin against the AED 150,000 to 220,000 monthly band: buyers may
    treat a low price as a risk signal. The owner decides how to
    present it.
14. An agent cannot capture the client's real app screens; the app team
    must send them, and Arabic screens must exist.

## Honest answer to "can the app serve Harbour Roast?"

Partly. The paper is strong: all requested documents were produced in
the product's shapes, in two languages, with approvals, claims,
permits and a rehearsed crisis plan. The live run is not yet possible
without: ad-account and CRM links, a rights decision for the film and
audio services, signed procurement paper and insurance, security
evidence, a duty line with named people, and a real shoot. These are
money and people, not a rewrite. See `docs/assessment/enterprise/
readiness.md` (EA1) for costs.
