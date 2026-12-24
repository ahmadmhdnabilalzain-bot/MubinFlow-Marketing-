# TikTok build example: Lamar Hair Studio, new-client offers

Verified: 2026-12-13

Fictional women's salon in Sharjah. Goal: first-visit leads through an
instant form. Budget AED 4,500 a month. Break-even cost per lead AED 40;
target AED 15. The reception answers within 5 minutes, 10:00 to 21:00.

Destination: instant form (client reception replies; the agency does not)

Figures are invented for teaching, not benchmarks. Method:
[build playbook](../../playbooks/tiktok-campaign-build.md).

The brief for this case asks for Arabic as well as English (4yz).

## Every setting chosen

- Objective: Lead generation, instant form [S4220].
- Structure: 1 ad group at AED 150 a day; 150 >= 10 x 15 [S4221].
  150 x 7 / 15 = 70 leads a week on the AED 15 cost goal.
- Form: name and phone, privacy policy linked [S4213]. No other fields.
- Audience: women are a suggestion only; start open, 18+, then narrow
  by age only if lead quality is poor [S4221]. Written reason: a
  women-only studio.
- Location: Sharjah and Ajman; language open; Arabic ads first.
- Dayparting: ads run in reception hours [S4221].
- Bid: Maximum Results for 7 days, then Target Cost per Result.
- Reply: leads reach the reception phone within the hour; named owner.

## The build as JSON (the checker passes it)

```json
{ "platform": "tiktok", "client": { "sector": "salon" },
  "destination": "instant_form", "objective": "Lead generation",
  "budget": { "adGroupDaily": 150, "targetCpa": 15,
    "bid": "max_results" },
  "lead": { "privacyPolicy": true, "fields": ["name", "phone"],
    "replyOwner": "salon reception" },
  "creative": { "ratio": "9:16", "width": 1080, "height": 1920,
    "languages": ["ar", "en"], "rtlSafeZone": true } }
```

## The non-expert's version

An 8-field form (with date of birth and Emirates ID), ads running all
night, AED 60 a day, no named person for replies.

- The form asks for ID data [S4213]; it would be rejected or unsafe.
- Night leads wait until noon; after 5 minutes they are cold.
- AED 60 is under 10 times the CPA.

Cost to the client: AED 4,500 buys leads nobody answers in time.

## Traps in this case

- **A long form.** Date of birth and Emirates ID are not needed for a
  first visit and lower the completion rate; name and phone only.
- **No named replier.** A lead with no owner goes cold; the reception
  phone and a named person get the lead within the hour.
- **Ads at night.** Dayparting to reception hours avoids leads that
  wait until morning.
- **Gender as a wall.** Women as a suggestion; narrow only if lead
  quality is poor.
- **Budget under 10 x target.** AED 60 a day against a target of 15
  is under the 150 floor in this case.

## Choosing

- **Instant form or website.** Instant form when the reply is fast;
  the website when the offer needs reading.
- **Start open or narrow.** Open, then narrow by age on evidence.
- **Arabic first.** Arabic ads first for a Sharjah women's studio, with
  English as a second concept.
