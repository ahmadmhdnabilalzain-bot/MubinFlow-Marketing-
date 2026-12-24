# Worked example: conversion plan for a clinic's lead route (fictional)

Verified: 2026-12-14 (settings from [S5600] enhanced conversions, [S5603] Data
Manager, [S18201] learning guide, [S18237] and [S18238] windows; the clinic
is fictional). Marsa Dental Studio (see the onboarding example): Google
Search bookings and Meta lead ads, about 25 leads and 6 bookings a month.
Files used: [conversion set-up by platform](conversion-setup-by-platform.md),
[attribution windows and consent](attribution-windows-consent.md).

## Values

One in 4 leads books (25 per cent). Average first-year margin per patient
is AED 2,400. A lead is worth 600; a booked patient 2,400. Stage values go
to the platforms, not a flat 600, once the CRM marks bookings.

## Per platform

- Google: enhanced conversions on with the Google tag; the booking
  confirmation page (redirected to the clinic's site) fires the tag;
  phone and email sent. Offline: Data Manager with the CRM export, weekly,
  patient booked and attended as the stage, GCLID and email as match keys.
  Owner: the clinic's receptionist exports on Sundays; the PPC specialist
  uploads.
- Meta: browser and server events share an event ID; lead is the
  optimisation event until 50 leads a week (not reachable here), so the
  campaign optimises to leads and is judged on booked patients through
  the weekly upload. At 25 leads a month this is the honest route.
- No TikTok, Snapchat or LinkedIn in the plan.

## Windows

CRM lag: median 5 days, 80th percentile 17, 95th 38 days, from the 6
bookings and the earlier history. Google click window 30 days; Meta
7-day click, with the booked patient reported on the clinic's own record
beside it. View-through is excluded from decisions.

## Consent

Basic consent mode (advanced only once the clinic's lawyer accepts
cookieless pings in writing) [judgment], defaults set before tags; the
banner updates the tags on choice; checked by denying and watching network
calls.

## Choosing, written down

Why not optimise to bookings on Meta: 6 a month never exits learning (Meta's
guide is about 50 results in the week after
an edit [S18201]). Why
offline upload despite the small number: each upload row is a sale the
bidder otherwise never sees, and the clinic's average value justifies a
weekly twenty minutes. Why not a server container: somebody would have to watch
it, and we set up none.

## Hand-in

The sign-off line: events (lead, booking, booked and attended), route
(tag plus connector plus offline), pairing key (event ID), data sent
(hashed email and phone, IP and user agent on server events), upload on
Sundays by two named roles, diagnostics checked on the day.
