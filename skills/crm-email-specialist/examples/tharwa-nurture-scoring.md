# Example: lifecycle-map with scoring for Tharwa Advisory

Artifact `lifecycle-map`, version 1, for Hessa (managing partner) and
Arjun (business development). Fictional client. CRM: HubSpot.

## 1. Header

- Model: B2B services, 30 to 60 day cycle to proposal. Email supports
  Arjun's calls.
- Goal: from 8 to 25 qualified leads a month (company with at least
  AED 3 million turnover that has booked a discovery call) at no more
  than AED 900 each.

Economics: 22 per cent of qualified leads become clients at 52 per cent
gross margin, so 25 qualified leads a month yield about 5 clients.

## 2. Starting list

1,900 contacts in the CRM, never emailed. Source mix: referrals and
past enquiries. No consent proof beyond the original enquiry.
Decision: do not send newsletters. Run re-permission (below) first.

## 3. Stages

Subscriber, Lead, Marketing-qualified, Sales-accepted, Discovery held,
Proposal, Customer, Renewal. Qualified lead = Discovery booked and fit
at least B.

## 4. Flows

- T1 Re-permission (1,900): message 1 says where we know them from, what
  we would send (a monthly VAT and corporate tax calendar, three
  paragraphs) and asks for one click; message 2 after 7 days. Only
  clickers move to marketing; others stay in the CRM for personal
  contact only. Expected keep: 15 to 25 per cent. [judgment]
- T2 Lead response: form or WhatsApp enquiry triggers an instant
  acknowledgement and an alert to Arjun; target first touch within 5
  minutes in working hours.
- T3 Calendar nurture: tax-calendar download leads get 5 messages over
  21 days; exit on booking.
- T4 Proposal follow-up: person-led; email gives a summary and date.
- T5 Client onboarding then quarterly compliance calendar.
- T6 Renewal: 60, 30, 7 days before engagement end; Arjun calls at 30.
- Release gate: every send to more than 300 contacts is released by
  Hessa after a content accuracy read; every dated rule statement is
  dated in the email.

## 5. Scoring

Fit (20 points total): turnover at least AED 3 million 10; UAE-registered
company 2; role is owner, CFO or finance manager 4; sector on target
list 4 (total 20). Grades: A 17 to 20, B 11 to 16, C
below 11.

Engagement: calendar download 5; pricing page visit 10; two page visits
in 7 days 5; email click 3; reply 20; meeting booked 40. Decay: lose 25
per cent after 30 days of silence. Bands: 1 under 15, 2 15 to 39, 3 40+.

Routing: A3, A2, B3: Arjun within 5 minutes; A1, B2: nurture T3; C any:
nurture, no call. Weights are a starting guess (22 wins on file); review
in 90 days against won and lost.

## 6. Segments

Company size band, sector, role, new-company or established, language.
No segmentation on inferred sensitive data.

## 7. Data and tracking

Source fields as per taxonomy; qualified-lead event sent to the ad
platform on discovery booked (deals are rare, so the event is the
booking).

## 8. Risks

- Tax content going stale: each calendar item carries its date; review
  monthly.
- Referral leads receiving automation: referral source routes to Hessa,
  no email nurture.
