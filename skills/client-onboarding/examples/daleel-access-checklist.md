# Access checklist (`access-checklist`)

- Client: Daleel Home Care
- Version: v1, 2026-12-06
- Author: `client-onboarding`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `account-manager`, 2026-12-07
- Release: agency account lead, 2026-12-07, level 1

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
- Method: manager link request, accepted by the client admin.
- Level: standard; edits campaigns, billing stays with the client
  [S2][S3].
- Agency identifier: client customer ID, Not known: Mariam reads it
  from the top bar by 2026-12-08. An account has one direct manager
  [S4]; check for another agency first.
- Status: asked on 2026-12-06.
- Verified by: not yet; will open the campaign list as the manager.

Google Analytics 4
- Platform and asset: GA4 property for `daleelhome.example`.
- Owner of record: Daleel Home Care.
- Method: user invite by email.
- Level: Editor for set-up, then Marketer; to create key events and
  audiences [S5]. Retention to 14 months on first login [S6].
- Agency identifier: the agency analytics mailbox, invited by Khalid.
- Status: not asked.
- Verified by: not yet; will read the retention setting after the grant.

Search Console
- Platform and asset: Search Console property for the site.
- Owner of record: Daleel Home Care.
- Method: the owner adds the agency email as a user [S7].
- Level: full user; enough to read data and submit sitemaps.
- Agency identifier: the agency search mailbox.
- Status: not asked.
- Verified by: not yet; will open the performance report.

Google Business Profile, Abu Dhabi and Al Ain
- Platform and asset: two profiles, one per city.
- Owner of record: Daleel Home Care.
- Method: invite as manager from People and access [S8].
- Level: manager; edit info, reviews, photos; no user changes.
- Agency identifier: the agency profile mailbox. A new user waits 7
  days for full features [S9].
- Status: asked on 2026-12-06 for both profiles.
- Verified by: not yet; will edit a draft post after seven days.

Meta, Facebook page, Instagram and ad account
- Platform and asset: page, Instagram account, ad account.
- Owner of record: Daleel Home Care, in a new business portfolio.
- Method: partner share by a person with full control [S1].
- Level: partial access: content and ads, no billing or users.
- Agency identifier: the agency portfolio ID, sent by email.
- Status: blocked: Khalid creates the portfolio first, with two-step
  sign-in, by 2026-12-10.
- Verified by: not yet; will create a draft post.

WordPress, `daleelhome.example`
- Platform and asset: the site's admin area.
- Owner of record: Daleel Home Care.
- Method: named user invite.
- Level: Editor [S15]; Administrator only for the quote-form fix on
  2026-12-17, then demoted.
- Agency identifier: the agency web mailbox.
- Status: not asked.
- Verified by: not yet; will edit a draft page.

Domain `daleelhome.example`
- Platform and asset: the domain at its registrar.
- Owner of record: a former web freelancer's account today.
- Method: Khalid moves the account to a company email, then adds the
  agency as a limited delegate [S17].
- Level: DNS records only; no payment or password access.
- Agency identifier: the agency web mailbox.
- Status: blocked: the transfer is not started.
- Verified by: not yet; will list DNS records without editing.

## Assets
- Logo vector: missing; format AI or SVG; quality: raster only today;
  owner Khalid, who asks the printer by 2026-12-12.
- Photos: present; format JPG; quality: 25 job photos, phone size;
  owner Mariam, who uploads them by 2026-12-10.
- Google Ads invoices and past reports: requested on 2026-12-06;
  format PDF; quality Not known: not seen yet; owner Khalid.
- Customer-list policy: no list requested at this stage; format none;
  owner Khalid.

## Not available
No call tracking exists, so calls are not tracked. The analyst
proposes a call-tracking number registered to the client by
2026-12-15, owned by Daleel Home Care.

## Exceptions
2026-12-06: Khalid offered to send the Google Ads login by WhatsApp.
Offered, declined, platform route used. We sent the link-request steps
and our manager ID. No credential received.

## Offboarding
Khalid removes each agency user from Users or Managers at contract
end; the agency confirms in writing. The Google Ads manager link is
removed by the client admin or by us on request [S4].

## Open items
| Item | Owner | Due |
| Customer ID for the Google Ads link | Mariam, dispatcher | 2026-12-08 |
| Registrar moved to a company email | Khalid, owner | 2026-12-12 |
| Two-step sign-in on owner logins | Khalid, owner | 2026-12-08 |
| Vector logo from the printer | Khalid, owner | 2026-12-12 |
| Business portfolio created | Khalid, owner | 2026-12-10 |

## Hand-off
| To | What they do next | By |
| `web-developer` | Quote-form fix on a dated admin grant | 2026-12-17 |
| `marketing-analyst` | GA4 retention; call tracking | 2026-12-15 |
| `ppc-specialist` | Audit the inherited account once linked | 2026-12-15 |
| `seo-specialist` | Search Console audit once granted | 2026-12-16 |
| `social-media-manager` | Page and Instagram: first posts | 2026-12-16 |
| `crm-email-specialist` | Wait: no customer list shared | 2026-12-20 |
| `operations-manager` | Tool seats for the three platforms | 2026-12-10 |
