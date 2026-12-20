# Access checklist (`access-checklist`)

- Client: Daleel Home Care
- Version: v1, 2026-12-06
- Author: `client-onboarding`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `account-manager`, 2026-12-07
- Release: Khalid, owner, 2026-12-07, level 1

## Rules for this client
- Who grants access: Khalid, owner; backup Mariam, dispatcher.
- Who owns each asset: Daleel Home Care, through Khalid.
- Multi-factor sign-in on owner logins: Not known: Khalid switches it
  on first and confirms by 2026-12-08.
- All access needed by: 2026-12-15.

## Platform access
Google Ads, inherited account
- Platform and asset: Google Ads, one campaign account.
- Owner of record: Daleel Home Care.
- Method: manager link.
- Level: standard; edits campaigns, billing stays with the client
  [S2][S3].
- Agency identifier: client customer ID, Not known: Mariam reads it
  from the top bar by 2026-12-08.
- Status: asked on 2026-12-06.
- Verified by: not yet; will open the campaign list as the manager.

Google Analytics 4
- Platform and asset: GA4 property for `daleelhome.example`.
- Owner of record: Daleel Home Care.
- Method: user invite.
- Level: Editor for set-up, then Marketer; to create key events and
  audiences [S5].
- Agency identifier: the agency analytics mailbox, invited by Khalid.
- Status: not asked.
- Verified by: not yet; will read the retention setting after the grant.

Search Console
- Platform and asset: Search Console property for the site.
- Owner of record: Daleel Home Care.
- Method: user invite.
- Level: full user; enough to read data and submit sitemaps.
- Agency identifier: the agency search mailbox.
- Status: not asked.
- Verified by: not yet; will open the performance report.

Google Business Profile, Abu Dhabi and Al Ain
- Platform and asset: two profiles, one per city.
- Owner of record: Daleel Home Care.
- Method: user invite.
- Level: manager; edit info, reviews, photos; no user changes.
- Agency identifier: the agency profile mailbox.
- Status: asked on 2026-12-06.
- Verified by: not yet; will edit a draft post after seven days.

Meta, Facebook page, Instagram and ad account
- Platform and asset: page, Instagram account, ad account.
- Owner of record: Daleel Home Care, in a new business portfolio.
- Method: Connect, ads management service.
- Allowed by the client's yes: comments, messages, insights and the ad
  account; no posts, no billing or users.
- Still needed first: the business portfolio and a card on the ad
  account; the app links Khalid to that one Meta screen.
- Status: blocked.
- Verified by: not yet; will read the account's insights.

WordPress, `daleelhome.example`
- Platform and asset: the site's admin area.
- Owner of record: Daleel Home Care.
- Method: user invite.
- Level: Editor [S15]; Administrator only for the quote-form fix on
  2026-12-17, then demoted.
- Agency identifier: the agency web mailbox.
- Status: not asked.
- Verified by: not yet; will edit a draft page.

Domain `daleelhome.example`
- Platform and asset: the domain at its registrar.
- Owner of record: a former web freelancer's account today.
- Method: delegated owner.
- Level: DNS records only; no payment or password access.
- Agency identifier: the agency web mailbox.
- Status: blocked.
- Verified by: not yet; will list DNS records without editing.

## Assets
- Logo vector: status missing; format AI or SVG; quality note raster
  only today; owner Khalid, owner; supplied by 2026-12-12.
- Photos: status present; format JPG; quality note 25 job photos at
  phone size; owner Mariam, dispatcher; supplied by 2026-12-10.
- Google Ads invoices and past reports: status requested; format PDF;
  quality note Not known: not seen yet; owner Khalid, owner; supplied
  by Not known: Khalid names a date in the inbox.
- Customer list: status not requested; format Not known: no list
  requested; quality note Not known: no list requested; owner Khalid,
  owner; supplied by Not known: no list requested.

## Not available
Call tracking: no call tracking exists. Created by `marketing-analyst`,
registered to Daleel Home Care, by 2026-12-15.

## Exceptions
2026-12-06: Khalid offered to send the Google Ads login by WhatsApp.
Offered, declined, platform route used. We pointed to the
Connect steps. No credential received.

## Offboarding
Khalid removes each agency user from Users or Managers at contract
end; the agency confirms in writing. The Google Ads manager link is
removed by the client admin or by us on request [S4].

## Open items
| Item | Owner | Due |
| Customer ID for the Google Ads link | Mariam, dispatcher | 2026-12-08 |
| Check for another Google Ads agency | `ppc-specialist` | 2026-12-09 |
| Business portfolio created; blocks Meta | Khalid, owner | 2026-12-10 |
| Registrar moved; blocks domain access | Khalid, owner | 2026-12-12 |
| Two-step sign-in on owner logins | Khalid, owner | 2026-12-08 |
| Business Profile full use after 7 days | `social-media-manager` | 2026-12-13 |
| Set GA4 retention to 14 months | `marketing-analyst` | 2026-12-15 |

## Hand-off
| To | What they do next | By |
| `web-developer` | Quote-form fix on a dated admin grant | 2026-12-17 |
| `marketing-analyst` | GA4 retention; call tracking | 2026-12-15 |
| `ppc-specialist` | Audit the inherited account once linked | 2026-12-15 |
| `seo-specialist` | Search Console audit once granted | 2026-12-16 |
| `social-media-manager` | Page and Instagram: first posts | 2026-12-16 |
| `crm-email-specialist` | Wait: no customer list shared | 2026-12-20 |
| `operations-manager` | Tool seats for the three platforms | 2026-12-10 |
