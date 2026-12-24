# Playbook: Meta account, access and tracking foundations

Verified: 2026-12-10

## Trigger

A first Meta build for a client, an inherited account, or an agency
taking over access. Run before [Meta build](meta.md) step 1.

## Inputs

`access-checklist`, the client's business portfolio details, Page and
Instagram handles, payment status, domain, site platform (store plugin,
tag manager, or hand-edited code).

## Steps

1. Ownership first. The client's own business portfolio owns the ad
   account, Page, Instagram account and pixel or dataset; the agency
   acts only through the client's own consent, never as the owner. Done
   when the client's portfolio shows all four assets and the agency holds
   none as owner [judgment].
2. Access is one click. The client presses Connect in the app, says yes
   on the platform's own page and picks the Page, Instagram and ad
   account. Never ask the client to add a partner, invite an admin, open
   Business Manager or share a login (Meta's partner route [S167] is
   not used with clients). Missing prerequisites (portfolio,
   Page, card on the ad account): the app links to that one screen. Done
   when the connection shows the assets and the client's yes is dated.
3. Roles on the ad account: Admin can change payment and permissions,
   Advertiser can build and edit ads, Analyst can only read [S165]. The
   connection acts as Advertiser at most; billing and Admin stay with the
   client owner [judgment]. Once the account sits in a portfolio, change
   permissions only there, not in Ads Manager settings [S166].
4. Two-factor sign-in. Meta may require it to publish ads, including for
   portfolios over 90 days old, and may restrict or remove ad access
   without it [S164]. Advise it; never a condition of our start.
   Done when the advice is recorded. Never ask for or hold
   a client's password or codes ([guardrails](../frameworks/guardrails.md)
   rule 9).
5. Domain verification, advice the client may act on. It helps when you
   need to control who edits ad links, or when selling through Meta's
   commerce surfaces [S163]. Done when the advice
   or a reason for skipping it is written. Meta's page lists reasons to use
   it; do not call it mandatory for every build [S163].
6. Payment. A card or invoice that will not fail mid-month; currency AED
   and time zone chosen at creation, since changing them later is
   restricted [unverified]. Read these and the
   account spending limit through the connection; the client changes
   nothing at our request
   ([bids and budgets](../frameworks/meta-bid-and-budget.md)).
7. Page and profile. A real Page with name, description, images and some
   real posts, so the ad is not the only thing a buyer sees; in the
   languages the client chose [judgment].
8. The pixel goes on by a website order where we build the site;
   otherwise the client's web person gets these routes as advice. Check
   it on the public page:
   - Store or site-builder plugin: the least code; check that the plugin
     sends server events too.
   - Tag manager: the route for sites that change often; Meta documents
     adding the pixel through Google Tag Manager [S175].
   - Hand-edited head code: only when a developer owns the release
     process.
   Verify with Meta's Pixel Helper in the browser and then Test events in
   Events Manager ([tracking check](tracking-check.md)). Done when each
   event shows once with the right value and currency.
9. Event setup. Aggregated Event Measurement is Meta's protocol for web
   and app events, and events sent through the Conversions API can also
   be processed under its limits [S145]. For website events Meta no
   longer asks you to rank eight events per domain, and domain
   verification is not required for event setup (help page read 11 Dec
   2026). App events: no custom event optimisation. Optimise to the
   deepest event that still happens often enough
   ([signals](../frameworks/conversion-signals.md)).
10. Record all of it in the build sheet "Account settings".

## Decision points

- The client holds the account in a personal profile: advise moving the ad
  account into a business portfolio, never a condition; a person can be removed
  from an account they created only through a portfolio [S166].
- No time for domain verification before launch: launch if the sales
  domain is not under dispute and no link-edit control is needed; log it
  as open [judgment].

## Quality gate

[Pre-launch checklist](../checklists/pre-launch.md) account block passes.

## Output

Filled "Account settings" in the `campaign-build`; access evidence.

## Failure modes

- The agency created the ad account in its own portfolio and holds the
  client's history hostage. Detect: the owner on the asset list is not
  the client.
- A shared login. Detect: one email on every action in the history.
- Pixel installed twice (plugin and manual). Detect: Pixel Helper shows
  two fires per page.
- Two-factor required mid-campaign and an access lock. Detect: a notice
  in Business Support Home.

## Spend guardrail

No spend before this playbook is done. Opening an account is not
the agent's act: prepare the steps for the client
([guardrails](../frameworks/guardrails.md)).

## Effort

One to two hours; no session with the client.
