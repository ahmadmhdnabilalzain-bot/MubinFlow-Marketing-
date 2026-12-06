# Access checklist (`access-checklist`)

- Client: Daleel Home Care
- Version: v1, 2026-12-06
- Author: `client-onboarding`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `account-manager`, 2026-12-07
- Release: agency account lead, 2026-12-07, level 1

## Rules for this client
Khalid (owner) grants all access; Mariam (dispatcher) assists and is
the backup. Khalid owns every account. Two-step sign-in on the owner
logins is Not known: Khalid switches it on first and confirms by
2026-12-08. All access is needed by 2026-12-15.

## Platform access
Google Ads (inherited account)
- Owner of record: Daleel Home Care. Method: manager link request from
  the agency manager account to the client customer ID, accepted by the
  client admin. Level: standard (edit campaigns; billing stays with
  the client) [S2][S3].
- Another manager may already be linked; an account has one direct
  manager [S4]. Identifier: customer ID Not known: Mariam reads it
  from the top bar by 2026-12-08. Status: asked 2026-12-06.
- Verified by: not yet.

Google Analytics 4
- Owner: client. Method: user invite by email. Level: Editor for
  set-up, then Marketer [S5]. Reason: create key events and audiences.
  Set event retention to 14 months on first login [S6]. Status: not
  asked.

Search Console
- Method: the owner adds the agency email as a full user [S7].
  Status: not asked.

Google Business Profile (Abu Dhabi and Al Ain)
- Owner: client. Method: invite as manager from People and access
  [S8]. Reason: edit info, reply to reviews, upload photos; no user
  changes. A new user waits 7 days for full features, so invite now
  [S9]. Status: asked 2026-12-06 for both profiles.

Meta (Facebook page, Instagram, ad account)
- Method: partner share to the agency portfolio ID by a person with
  full control [S1]. Level: partial access. Status: Khalid has no
  portfolio; he creates one under the company name with two-step
  sign-in.

WordPress (`daleelhome.example`)
- Method: named user invite. Level: Editor [S15]; Administrator for a
  dated task only (quote-form fix, 2026-12-17), then demoted.

Domain
- The registrar login is held by a former web freelancer (O). Khalid
  moves the account to a company email, then adds the agency as a
  limited delegate or member [S17].

## Assets
- Logo vector: missing; Khalid asks the printer by 2026-12-12.
- Photos: 25 job photos on Mariam's phone; she uploads them to the
  shared folder by 2026-12-10.
- Google Ads invoices and past reports: requested 2026-12-06.
- Customer list policy: no list requested at this stage.

## Not available
No call tracking exists; calls are not tracked. The analyst proposes a
call-tracking number registered to the client by 2026-12-15.

## Exceptions
2026-12-06: Khalid offered to send the Google Ads login by WhatsApp.
Offered, declined, platform route used. Sent the link-request steps
and our manager ID. No credential received.

## Offboarding
Khalid removes each agency user from Users or Managers at contract
end; the agency confirms in writing. The Google Ads manager link is
removed by the client admin or by us on request [S4].

## Open items
| Item | Owner | Due |
| Customer ID for the Google Ads link | Mariam | 2026-12-08 |
| Registrar account moved to company email | Khalid | 2026-12-12 |
| Two-step sign-in on owner logins | Khalid | 2026-12-08 |
| Vector logo from the printer | Khalid | 2026-12-12 |

## Hand-off
| To | What they do next | By |
| `web-developer` | Quote-form fix on a dated admin grant | 2026-12-17 |
| `marketing-analyst` | GA4 retention; call tracking | 2026-12-15 |
| `ppc-specialist` | Audit the inherited account once linked | 2026-12-15 |
| `seo-specialist` | Search Console audit once granted | 2026-12-16 |
| `social-media-manager` | Page and Instagram: first posts | 2026-12-16 |
| `crm-email-specialist` | Not applicable yet: no list shared | 2026-12-20 |
| `operations-manager` | Tool seats for the three platforms | 2026-12-10 |
