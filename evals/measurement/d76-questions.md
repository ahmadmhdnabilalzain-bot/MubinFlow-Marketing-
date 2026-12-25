# Measurement evals, D76 (consent, KPI, naming, UTM, panel, LTV, build)

Sources are in `skills/measurement/sources.md`. Answers rest on pages
read 2026-12-14; the BG/NBD figures were run once.

1. [expert] What does Safari's tracking prevention do to a cookie
   written by script on a landing page reached with a click id? Answer:
   caps it at 24 hours; script-writable storage is deleted after 7 days
   without interaction [S19500].
2. [expert] Which storage besides cookies is deleted after 7 days of no
   interaction in Safari? Answer: IndexedDB, LocalStorage, SessionStorage,
   media keys, service worker data [S19500].
3. [selection] A buyer returns on day 9 and the source is lost. Which
   mitigation, and why not another? Answer: capture the click id into a
   server-set first-party cookie at once; a script cookie dies anyway
   [S19500][judgment].
4. [expert] What did Google say on 17 October 2025 about Chrome? Answer:
   Chrome keeps third-party cookie choice; some Privacy Sandbox
   technologies are phased out; CHIPS and FedCM stay [S19501].
5. [selection] A client asks for a Firefox rule. What do you write?
   Answer: the Mozilla page refused reads, so build for the strictest
   case and mark it unverified.
6. [expert] What is the Gmail spam-rate guidance? Answer: below 0.10
   percent, never 0.30 percent or higher [S19503]; Yahoo asks below 0.3
   percent on inbox-delivered mail [S19507].
7. [expert] How long can a free entry point window stay open? Answer: up
   to 7 days from your reply to a click-to-WhatsApp enquiry on a phone
   app; the first 1,000 service messages a month per number are free
   [S19504].
8. [selection] Which funnel metric judges a lead campaign once sales
   data exists, and which is only a proxy? Answer: cost per qualified
   lead; cost per lead is the proxy.
9. [expert] State the engaged-session rule. Answer: over 10 seconds, or
   a key event, or 2 or more page or screen views [S14344].
10. [expert] What does Google's metric list say average engagement time
    per active user is? Answer: average time app in foreground or site
    in focus; no division printed [S19505].
11. [selection] A client quotes Core Web Vitals. Which three targets?
    Answer: LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile
    [S19506][S40].
12. [selection] A funnel step is a dimension condition, never what?
    Answer: a metric; up to 10 steps, 4 segments [S14328].
13. [expert] Which MRC rule defines a viewable display impression?
    Answer: 50 percent of pixels for one continuous second; 30 percent
    for units of 242,500 pixels or more [S18018].
14. [expert] A Google Ads campaign name pasted from a spreadsheet fails.
    Why? Answer: line feed or carriage return in the name [S19508].
15. [selection] A campaign name holds the word "shop" in a lead
    campaign. Risk? Answer: GA4 may put it in Paid Shopping [S14347].
16. [expert] What length limit does Meta's campaign reference give for
    the name? Answer: none stated [S19509]; test an upload.
17. [expert] the client's mail tool: which UTM parameters are required? Answer:
    utm_source and utm_medium; others optional; up to five custom
    [S19510].
18. [expert] What is the client's mail tool's default utm_medium since 2 June
    2025?
    Answer: Message type (email, sms, whatsapp, push) [S19510].
19. [selection] A recipient is in two selected segments and the source
    uses the segment name. Which value? Answer: the one selected first
    in the campaign wizard [S19510].
20. [selection] How do you read A/B variants of a the client's mail tool email
    in GA4?
    Answer: track links separately, send the letter as an event
    parameter, register an event-scoped custom dimension first [S19510].
21. [expert] Name Similarweb's four input sources. Answer: direct
    measurement, contributory network, partnerships, public data
    [S19511].
22. [selection] A client forecasts from a rival's panel visits. Answer:
    no; ranks and direction only, calibrate on sites you hold
    [S19511][judgment].
23. [expert] What does a Meta lift test need as a guide? Answer: a
    campaign in the past year with USD 5,000 spend and 500 conversions
    (1-day click, 7-day click or 1-day view); prorated beyond 90 days
    [S19513].
24. [expert] What signal quality does self-serve Meta lift require?
    Answer: Conversions API with an event above match quality 5, or a
    supported low-funnel or app-install source [S19513].
25. [selection] A 40-conversion account asks for a lift test. Answer:
    not eligible; say so, do not say "no lift" [S19513][judgment].
26. [expert] Google Conversion Lift study types? Answer: user-based and
    geography-based; the latter supports offline data [S19512].
27. [selection] A mix model says "shift", a lift test says "no clear
    lift". Which first? Answer: the minimum detectable lift, then
    weigh the test above the model for cause [judgment].
28. [expert] BG/NBD inputs per customer? Answer: x repeats, time of the
    last tx, and T observable [S19514].
29. [expert] Run customer x 2, tx 30.43, T 38.86, t 39 on r .243, alpha
    4.414, a .793, b 2.426. Answer: 1.23 expected purchases; chance
    active 0.73 [S19514].
30. [selection] A customer with x = 0: report "still active"? Answer:
    no; the model gives 1.0 by construction, which says nothing.
31. [expert] Which retention periods does a standard GA4 property
    offer? Answer: 2 or 14 months; longer is for 360 [S19515].
32. [selection] A client wants two years of history. Answer: BigQuery
    export from day one; standard keeps at most 14 months [S19515].
33. [expert] How many key events and event-scoped custom dimensions per
    property? Answer: 30 and 50 [S19516].
34. [selection] Who can create versions but not publish in GTM? Answer:
    Approve [S19517]; give it to the second reader.
35. [expert] Default key event lookback and the other choices? Answer:
    90 days; 30 or 60 allowed; acquisition events 30 or 7 [S19518].
36. [selection] Impulse food, few repeat visits: which lookback? Answer:
    30 days [S19518][judgment].
37. [expert] What hashing do Google enhanced conversions use? Answer:
    SHA256 on first-party data such as email [S19519].
38. [expert] What does wait_for_update do? Answer: gives an
    asynchronous banner the stated milliseconds to call update before
    tags fire; the guide's example is 500 [S19520].
39. [selection] A cafe cannot tag its booking engine. Plan? Answer:
    measure the booking-link click, say the booking is not measured,
    reconcile weekly by hand.
40. [selection] A clinic wants Google signals on. Answer: keep off;
    health pages; send a service category only [judgment].
