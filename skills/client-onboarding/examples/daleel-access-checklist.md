# Example: access checklist for Daleel Home Care (fictional)

```
# Access checklist (`access-checklist`)

- Client: Daleel Home Care
- Version: v1, 2026-12-06
- Author: `client-onboarding`
- Status: in review
- Built from: `client-brief` v1
- Sign-off: `account-manager`, pending
- Release: pending, level 1
```

Client contact: Khalid (owner). Grants done by Khalid; Mariam
(dispatcher) assists. All access needed by 15 December 2026.

## Rules for this client

Khalid is the owner of every account. Backup admin to be named by
Khalid this week. Two-step sign-in on the owner logins: not yet
confirmed; Khalid to switch it on first.

## Platform access

Google Ads (inherited account)
- Owner of record: Daleel Home Care. Method: manager link request
  from the agency manager account to the client customer ID, accepted
  by the client admin [S2]. Level: standard [S3]. Reason: edit
  campaigns and fix settings; billing stays with the client.
- Check first whether another manager is linked; an account has one
  direct manager [S4]. Status: asked 6 Dec. Blocker: Khalid does not
  know the customer ID; Mariam to read it from the top bar.
- Verified by: not yet.

Google Analytics 4
- Owner: client. Method: user invite by email. Level: Editor for
  set-up, then Marketer [S5]. Reason: create key events and
  audiences. Status: not asked.
- Action: set data retention to 14 months on first login [S6].

Search Console
- Method: owner adds the agency email as a full user [S7]. Status: not
  asked.

Google Business Profile (Abu Dhabi and Al Ain)
- Owner: client. Method: invite as manager [S8], from People and
  access. Level: manager. Reason: edit info, reply to reviews,
  upload photos; no user changes.
- Note: a new user waits seven days for full features, so invite now
  [S9]. Status: asked 6 Dec for both profiles.

Meta (Facebook page and Instagram)
- Method: partner share to the agency business portfolio ID by a
  person with full control [S1]. Level: partial access to the page,
  Instagram account and ad account. Status: Khalid has no portfolio;
  he will create one under the company name, with two-factor sign-in.

WordPress (`daleelhome.example`)
- Method: named user invite. Level: Editor [S15]; Administrator for a
  dated task only (form fix on 17 December), then demoted.

Domain
- Registrar login is held by a former web freelancer (O). Action:
  Khalid requests transfer of the account to a company email, then
  adds the agency as delegate or limited member [S17].

## Assets

- Logo vector: missing; Khalid to ask the printer. Photos: 25 job
  photos on Mariam's phone; to upload to the shared folder. Past
  invoices from Google Ads: requested.
- Customer list: not requested at this stage (see data protection).

## Exceptions

- 6 Dec: Khalid offered to send the Google Ads login by WhatsApp.
  Declined: "we never take passwords". Sent the link-request steps and
  our manager ID. Platform route used. No credential received.

## Offboarding

Khalid removes each agency user from Users or Managers sections at
contract end; the agency confirms in writing. Google Ads manager link
removed by the client admin or by us on request [S4].

## Open items

| Item | Owner | Due |
| Customer ID for the Google Ads link | Mariam | 8 Dec |
| Registrar account moved to a company email | Khalid | 12 Dec |
| Two-step sign-in on owner logins | Khalid | 8 Dec |
| Vector logo from the printer | Khalid | 12 Dec |

## Hand-off

| To | What they do next | By |
| ppc-specialist | Audit the inherited account once linked | 15 Dec |
| marketing-analyst | Set GA4 retention; add call tracking | 15 Dec |
| web-developer | Quote-form fix on a dated admin grant | 17 Dec |
