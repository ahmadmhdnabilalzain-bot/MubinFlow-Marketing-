# Open questions: client brief v2, MubinFlow (C-0001-J001)

Every fact below is not in the repository, so the brief says "not known" and
does not guess. All are answered by the owner unless stated. Numbers match
section 13 of v2.json. Return 1: three questions the repo answers were removed
(VAT, platform payer, margin), the phone question was dropped, and the five
people questions became one.

1. What is the company's name exactly as on the trade licence?
   Why it matters: The invoice and terms name it.
   Field: snapshot.legalName (business). Who answers: the owner.

2. Is the licence mainland or free zone?
   Why it matters: It sets which rules apply to the site and its terms.
   Field: snapshot.zone (business). Who answers: the owner.

3. What is the registered office address?
   Why it matters: It goes on the invoice and the terms page.
   Field: snapshot.address (business). Who answers: the owner.

4. Which language should the page open in by default, English or Arabic?
   Why it matters: It sets the first screen a visitor sees.
   Field: snapshot.customerLanguages (customers). Who answers: the owner.

5. What share of your buyers read Arabic, and English?
   Why it matters: It sets how much effort each language gets.
   Field: snapshot.customerLanguageShare (customers). Who answers: the owner.

6. Name a person for each role: decision-maker (and language), day-to-day
contact (languages, hours), brand voice owner, who may veto and on what; or say
you hold them all.
   Why it matters: Every approval and message goes to a named person.
   Field: people.decisionMaker (people). Who answers: the owner.

7. How many working days do you need to approve a piece or page?
   Why it matters: It sets every date; the approval route itself is stated.
   Field: people.approver (people). Who answers: the owner.

8. Which shows success at day 90: (a) a monthly number of requests and sign-ups,
(b) a score of the page against the showcase sites, or both? Change as you wish.
   Why it matters: It gives the strategist a measure to start from.
   Field: businessGoal.successAtDay90 (business). Who answers: the owner.

9. Can we read the site's analytics, Search Console and the product's sign-up
records?
   Why it matters: Every target and baseline row is measured from them.
   Field: goalTargetCeilingLeadDefinition.baselineValue (access). Who answers:
   the owner.

10. How many requests or sign-ups a month do you want?
   Why it matters: A goal without a number cannot be judged.
   Field: goalTargetCeilingLeadDefinition.targetValue (business). Who answers:
   the owner.

11. By what date?
   Why it matters: It fixes the plan's length.
   Field: goalTargetCeilingLeadDefinition.targetDate (business). Who answers:
   the owner.

12. What is the most you would pay for one request or sign-up?
   Why it matters: It decides whether any paid work is worth it.
   Field: goalTargetCeilingLeadDefinition.costCeiling (money). Who answers: the
   owner.

13. Do you accept our meaning of a request or sign-up?
   Why it matters: It is the one definition every report uses.
   Field: goalTargetCeilingLeadDefinition.leadDefinition (business). Who
   answers: the owner.

14. What is one new customer worth at first?
   Why it matters: It sets the ceiling.
   Field: goalTargetCeilingLeadDefinition.valueFirstVisit (money). Who answers:
   the owner.

15. What is one customer worth over twelve months?
   Why it matters: It shows what a result may cost.
   Field: goalTargetCeilingLeadDefinition.valueTwelveMonth (money). Who answers:
   the owner.

16. How many requests become demos, and demos become buyers?
   Why it matters: It turns requests into sales.
   Field: goalTargetCeilingLeadDefinition.closeRates (business). Who answers:
   the owner.

17. How many demos or new clients a month can you serve?
   Why it matters: A target above it makes a queue.
   Field: goalTargetCeilingLeadDefinition.capacityCeiling (business). Who
   answers: the owner.

18. Is any paid advertising planned for the site, and how much a month?
   Why it matters: Ad spend is your own budget and never above your figure.
   Field: budget.mediaMonthly (money). Who answers: the owner.

19. Is the site job charged internally, and at what figure?
   Why it matters: It sets the cost line of the job.
   Field: budget.agencyFee (money). Who answers: the owner.

20. What makes an owner ask for a demo or sign up?
   Why it matters: It shapes the first screen a visitor sees.
   Field: customers.idealCustomerTrigger (customers). Who answers: the owner.

21. Is the buyer also the daily user?
   Why it matters: It decides who the page speaks to.
   Field: customers.buyerVersusUser (customers). Who answers: the owner.

22. What is the price of the insurance system, if it may be shown?
   Why it matters: The site shows none today.
   Field: offerAndSalesProcess.pricePoints.9.amount (money). Who answers: the
   owner.

23. Who answers a contact-form request?
   Why it matters: A request nobody reads is lost.
   Field: offerAndSalesProcess.whoAnswers (people). Who answers: the owner.

24. In which hours are requests answered?
   Why it matters: It sets the promise on the contact page.
   Field: offerAndSalesProcess.openingHours (business). Who answers: the owner.

25. How fast do you reply to a request?
   Why it matters: The page may state it only if it is true.
   Field: offerAndSalesProcess.responseTime (business). Who answers: the owner.

26. How should MubinFlow be spelt in Arabic, or stay in Latin letters?
   Why it matters: The copy review wrote none; the client decides.
   Field: brandAndAssets.arabicSpelling (business). Who answers: the owner.

27. Will real people or team pictures be shown, and do you hold their consent
and source?
   Why it matters: Pictures of real people need consent; none is assumed.
   Field: brandAndAssets.realPeople (access). Who answers: the owner.

28. What do customers say about you, good and bad?
   Why it matters: Reputation claims need a real source.
   Field: brandAndAssets.reputation (customers). Who answers: the owner.

29. What did earlier marketing bring, as you recall?
   Why it matters: It shows what to test first.
   Field: channelsAndHistory.claimedResults (business). Who answers: the owner.

30. Are the five social accounts linked from the site yours?
   Why it matters: We confirm the owner of each.
   Field: channelsAndHistory.accounts (access). Who answers: the owner.

31. Does mubinflow.ae track any event today?
   Why it matters: The brief says none until you confirm.
   Field: channelsAndHistory.conversionEvents (access). Who answers: the owner.

32. Does any sector document apply to the insurance product's claims?
   Why it matters: A held permit is recorded; none is assumed.
   Field: constraintsAndPermits.permits.1 (access). Who answers: the owner.

33. Which months matter most to you?
   Why it matters: Launches avoid your busiest weeks.
   Field: constraintsAndPermits.seasonality (business). Who answers: the owner.

34. What is the most you can serve in a month?
   Why it matters: It caps every plan.
   Field: constraintsAndPermits.capacityLimits (business). Who answers: the
   owner.

35. On which dates must nothing change or launch?
   Why it matters: Releases keep off those dates.
   Field: constraintsAndPermits.blackoutDates (business). Who answers: the
   owner.

## Notes for the lead (not owner questions)

1. services.json: the service "search-optimisation" (SEO and GEO) has available
false although it has a fixed price (4ho). The service "website" is true; its
route "website" is false (HANDOVER B2 turns it on later).
2. Wording: 4kl governs and replaces 4kj's "AI agents" lines (CP-1, AR-7). The
copywriter replaces source.js lines 28 to 30 and site-v2 en.js line 84. The
site-v3-client README says "AI agents": internal, never copied.
3. Paid ads: 4ho (2,500 + 800 + 1,000) replaced by 4hq (3,000). Used 3,000.
4. VAT: 4hj, 4ho and 4ii replaced by 4io (no VAT). Used no VAT.
5. Tagline: 4hm "smartest" taken off public pages by 4ii. Used off.
6. Marketing: 4ih "not sold as software" against the sign-up and fixed prices.
Read as: the service is sold, not the software.
7. Search: 4ip (AEO part of GEO) replaced by 4kw. Used 4kw.
8. Name: "Insurance Broker" (4ie) against "Insurance Brokers" (4ir). Used the
plural.
9. Hero line: site-v2 "One name. Every sector." against the copy review's "One
family. Eight UAE sectors."
10. Product screens carry an example bakery and clinic-style questions: example
data, never client results.

## Assumed in v2 (owner to confirm)

- The metric: contact-form requests and Marketing sign-ups.
- The lead definition, and the repeat-send rule in it.
- The five competitor categories (no firms named yet).
- No conversion events are tracked on mubinflow.ae.
- The order of the Marketing purchase steps.

## Sources read

- lab/client-zero/order-file.md
- org/services.json
- org/product.json
- HANDOVER.md (section A)
- LEDGER.md 4dz, 4ea, 4gh, 4hi-4hz, 4ie-4is, 4io, 4ip, 4ka-4kx
- docs/reviews/site-v3-copy-review.md
- docs/plan/phases.md
- docs/briefs/site-v3-client/
- docs/briefs/w-client-zero.md
- site-v2/src/content/en.js, site-v2/DECISIONS.md
- lab/client-zero/tree/.../product-screens/inventory.json
- lab/client-zero/tree/clients/C-0001
