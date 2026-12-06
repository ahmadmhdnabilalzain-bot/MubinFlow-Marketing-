# Example: email-campaign build sheet, renewal, Daleel Home Care

Artifact `email-campaign`, version 1. Fictional client. Owner Khalid;
Mariam handles customers. Email plus WhatsApp reminder.

## 1. Header

- Campaign D-12: annual maintenance contract renewal, 30-day notice.
  It is an automated flow step with a sheet per message. Send time:
  10:00 Gulf time on weekdays.
- Objective: renew 60 per cent of expiring contracts (AED 1,450 average
  a year); read monthly.

Margin note: annual contracts earn 55 per cent gross margin against 42
per cent on one-off jobs, so each renewal outweighs a discount-led job.

## 2. Audience

- Contract customers with end date in 30 days. About 25 a week.
- Exclusions: cancelled, in dispute, job open in last 7 days, no consent
  for email or WhatsApp. Contacts with only phone go to Mariam's call
  list.
- Consent basis: service contract form with tick for renewal reminders
  (service message) and a separate tick for offers; reminders use the
  first only.

## 3. Message (English)

Subject: "Your Daleel AC contract ends on {{end_date}}". Preview:
"Renew in two taps and keep your price."
Body: contract summary (units, visits used), price AED {{price}} with the
current rate locked until {{lock_date}}, one button "Renew now", and
Mariam's WhatsApp number. Footer: unsubscribe from offers; renewal
notices are service messages.

## 3b. Message (Arabic)

Subject: "ينتهي عقد صيانة التكييف مع دليل في {{end_date}}"
(Your Daleel AC maintenance contract ends on the date.)
Preview: "جددي أو جدد بنقرتين واحتفظ بسعرك." (Renew in two taps and keep
your price.) Document direction right-to-left; numbers and AED amounts
checked; the greeting uses the saved language.

## 4. Build checks

Tokens tested with empty value (falls back to "your contract");
dates in `dd mmm yyyy`; both languages in dark mode; link opens the
renewal page with UTM `utm_source=email&utm_medium=flow&utm_campaign=d12`.
One-click unsubscribe header set for the offers stream; the renewal
notice sits in the service stream.

## 5. Send plan

- Daily batch under 50, so no release gate by size; a person (Mariam)
  reviews the first 10 sends and any renewal above AED 3,000.
- Follow-ups: day 23 WhatsApp reminder (utility category, requested
  service), day 7 final email, day 1 after expiry with one call task.
- Exit on renewal, cancellation or reply; replies go to Mariam.
- Capacity rule: if technician capacity is above 90 per cent in
  summer, pause offers but keep renewal notices.

## 6. Measurement

Renewal rate within 30 days of notice, split by channel touched; revenue
renewed; unsubscribe rate. Compare to the 31 per cent repeat-booking
baseline for one-off customers.

## 7. Sign-off

Pre-send checklist attached; price lock date confirmed by Khalid.
