# Client offboarding and handback

Verified: 2026-12-10

**Trigger:** a client's fixed term ends without a renewal, or the agency ends
the contract; a project ends; a client moves to another agency or in
house.

**Who does what.** The account manager owns the conversation, the exit
letter and anything about money or blame. Operations owns the handback
of assets, accounts and data, the access removal and the record. The
Managing Director signs the exit and any deviation. Operations never
contacts the client and never deletes client data, accounts, backups or
logs: it prepares a list; the client's authorised user releases each
deletion of client data on its date, and the Managing Director settles deletion
of the agency's own records (release level, LEDGER 4a).

**Inputs:** signed contract and its term, exit and data clauses
(counsel reads them, not operations); `access-checklist`;
`access-management` inventory; tool inventory; `task-log`; automations
list; billing status.

**Output:** an offboarding plan with dates and owners, a handback record
the client signs, an access-removal log, a deletion list awaiting
release, and an exit review.

## What a senior does, in order

1. Treats the day non-renewal is recorded as the start of a project with
   an end date.
2. Separates what the client owns from what the agency owns before
   touching anything. Client-owned assets go back whole.
3. Holds no client password: none is ever asked for, taken or stored. A
   client has their own login to our portal and nothing else.
4. Ends each connection made with the Connect button, and the client's
   portal login, on the end date.
5. Keeps the evidence: who held what, when it moved, who accepted.
6. Refuses to hold a client-owned asset to settle a payment dispute. The
   dispute goes to the account manager, the Managing Director and
   counsel [judgment].

## Method, step by step

1. **Open the plan on the day non-renewal is recorded** (Day 0). Read the
   term, the handback clause and the data clause. Done when the end
   date, the last billable day and the owner of each step are written.
2. **Inventory.** From the access inventory and the tools list, write
   every connection made with the Connect button and every asset the
   agency touched for this client, with who owns it (client or agency).
   The client stays the only owner and admin of their accounts. Typical
   rows for a UAE client:
   - Client-owned: Meta business portfolio, pages, ad accounts, pixel and
     conversion API; Google Ads account, analytics property, tag manager
     container, Search Console; Google Business Profile; the website
     host, domain registrar and DNS; WhatsApp Business account and
     numbers; email platform account; TikTok, LinkedIn, YouTube accounts;
     catalogue and marketplace listings; ad creative source files
     bought for the client.
   - Agency-owned: reporting dashboards the agency built on its own
     templates, SOPs, prompts and agent configuration, rate cards,
     tool seats and licences, working notes.
   - Mixed (decide with counsel): templates the client paid for;
     custom code on the client's site; dashboards connected to the
     client's data.
3. **End the connections**, one at a time:
   1. Check that the client's own people hold full admin on their
      assets (Meta business portfolio [S53]; Google Ads [S25]; Business
      Profile, mindful of the seven-day rule [S26]); the account manager
      asks in writing for them to add a second admin of their own.
   2. Remove the connection: unlink a client account from the agency's
      Google Ads manager account [S86]; remove the agency partner from
      the Meta portfolio [S22]; end every other Connect button link.
      Done when the log shows each removal.
   3. The client can also end any connection from their side; say so in
      the exit letter.
   4. A client who does not answer: end our connection on the end date
      all the same; the assets are already theirs.
4. **Data export** as the contract allows: reports and dashboards (PDF
   and raw CSV), content calendar and published log, creative source
   files and fonts for client-owned work, audience and keyword lists,
   email and CRM lists the client owns, tracking plan and tag list,
   change log. Done when a client reads the index and ticks it. Personal
   data leaves only by an agreed secure route, never by chat.
5. **Stop the machines.** Pause and then retire automations that act on
   the client's accounts (see
   [automation management](automation-management.md)): a retired
      automation is switched off, its connection tokens revoked and its run log
   kept. Agents stop receiving the client's work; the client's context
   is archived or removed under the data clause.
6. **Revoke tokens.** Every token a Connect button issued for this client
   is revoked the same day access ends (see
   [access management](../frameworks/access-management.md)). No password
   was held, so none is rotated.
7. **Vendors.** Remove any vendor's access to the client's assets and
   the shared drive; settle payments through the usual route (see
   [vendors](vendors.md)).
8. **Tools and money.** Cancel seats and subscriptions bought for this
   client at the right notice date (see
   [tool governance](tool-governance.md)); final invoice and unpaid
   amounts are the account manager's and Managing Director's.
9. **Retention and deletion list.** For each class of the client's data the
   agency holds: what, where, why kept, until when. Personal data follows the
   retention and deletion terms in the contract and the data law (see the
   [compliance](../../compliance/SKILL.md) pack and [uae](../uae.md)); the
   agency's own invoices and contracts follow the accountant's retention
   advice [unverified]. The release is written: the client's authorised user
   for client data, the Managing Director for the agency's own
   records; operations then carries it out or asks the tool owner to, and
   records the date.
10. **Sign the handback record.** Lists what moved, to whom, when, what
    remains with the agency and why, what is to be deleted and when.
    The client confirms it; the Managing Director records its sign-off.
11. **Exit review within 30 days**: reason code (price, results, service,
    change at the client, scope, other), margin history, the service-
    level breaches, what the log says went right or wrong, and one
    change in the change log. Case studies and logos stop on the
    date the contract says; the social-media-manager and
    account manager are told.
12. **30-day check.** Confirm no connection of ours is still live on any
    client asset, no automation runs, no recurring charge remains.

## Worked example (Rimal Roastery, fixed term ends 31 December)

The account manager records on 1 December that the term will not renew.

- Day 0: end date 31 December; handback clause read; Layla (founder) is
  to be the owner, Omar the second admin.
- Inventory: 4 connections made with the Connect button (Meta portfolio,
  Google Business Profile, Instagram, TikTok) and 3 automations. Layla is
  the only full admin on the Meta portfolio besides our partner link: the
  account manager asks her in writing to add Omar.
- Day 3 to 10: Omar added by Layla; her message saved to the record.
- Day 30, the end date: our connections to Meta, Google and TikTok ended;
  each token revoked on its removal.
- Day 26: data pack delivered (reports, creative source files, content
  calendar). The customer list is the client's own and is not exported
  by the agency.
- Day 30: automations retired; seats cancelled; deletion list sent for
  release: working copies of customer data after 90 days, on 31 March
  [judgment: set by the contract]. Exit review in January.

## Failure modes

- A connection left live after the end date: the automation still acts on
  the client's account. End and revoke the same day.
- A client password asked for or saved anywhere: refused; delete it,
  tell the client to change it and record the event.
- Deleting "to tidy up": forbidden without release.
- Mixed assets decided in a hurry: read the contract and ask counsel
  before a template or code is claimed or given away.
- No second admin on the client side: a leaver at the client can lock
  the account again. Ask for two.

**Effort:** four to eight hours across the 30 days, mostly waiting on
the client.
