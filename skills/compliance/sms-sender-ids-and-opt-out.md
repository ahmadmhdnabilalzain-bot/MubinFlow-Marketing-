Verified: 2026-12-14

# Marketing SMS: sender IDs, opt-out and the sending window

Advice only: not a service we sell.

Read before registering a sender ID, scheduling a promotional text or
answering "why did our SMS not deliver". Calls, the DNCR and the other
channels are in [electronic marketing](electronic-marketing.md); this
file holds the SMS facts that file left open. Choosing a send:
[electronic marketing: choosing](electronic-marketing-choosing.md).

Map: rules and limits first (sections 1 to 3), operator registration
(section 4), consent file fields (section 5), blocking codes and
complaints (section 6), traps and an example (sections 7 and 8).

## 1. The rules in one list

All from the TDRA policy v1.1 of 13 June 2022 and TDRA's FAQ page,
opened 2026-12-14 [S30801][S30800]:

- Window: marketing texts only from 07:00 to 21:00 UAE time. The
  policy writes it as a ban between 9:00 PM and 7:00 AM that the
  operator must put in its contract with the advertiser (Art 9.2.4).
- Consent first: no marketing text without the recipient's prior
  explicit consent, on paper or electronic if it can be stored and
  produced later [S30800].
- Opt-out: every marketing text carries a free, working way to stop.
  After an unsubscribe nothing more may arrive; the FAQ tells the
  recipient to complain to the operator if texts continue after
  24 hours [S30800].
- Sender name: the operator classes marketing texts and the sender
  name carries the code AD- (Art 8.8). Seven classes: banking, real
  estate, health, education, retail, tourism, charity (Art 8.9);
  TDRA pre-approves them.
- Never ask for consent by text or voice call: the advertiser's
  contract bars it (Art 9.2.5). Collect it on a form, at checkout, by
  QR code or in person.
- No call to action that urges the recipient to call or message a
  premium-rate number, directly or indirectly (Art 9.2.6).
- Tell the operator which type of marketing text you send (Art 9.2.7).
- Consent file: kept the whole time you send and for two years after
  the last message (Art 10.1); the operator must hand evidence to TDRA
  within three working days of a request (Art 10.3).
- Recycled numbers: when a SIM changes hands the old consent is
  cancelled and the holder is a new customer (Art 8.11).
- Penalty on the advertiser: under Art 12.3 a breach of Article 9
  means the messaging service is completely suspended and a report
  goes to TDRA. The FAQ states the ladder as warning, temporary
  suspension, then permanent disconnection on repetition [S30800].
- Government entities are outside the policy, except charities and
  any entity TDRA names (Art 13).
- A "mobile text message" means SMS or MMS; a "promotional SMS" is any
  text sent for a commercial purpose [S30800].

Two policy versions circulate (2009 and v1.1 of 2022): use v1.1.

## 2. What counts as marketing

Spam is marketing sent without consent. Transactional texts (a bank
alert) and informational texts (a flight reminder, a service
confirmation) are outside the spam definition [S30800]. A reminder
with a discount code is marketing: test in the main file, section 4.

## 3. The two clocks for a client text

- A promotional SMS: 07:00 to 21:00 (TDRA).
- A marketing call: 09:00 to 18:00 (Resolution 56 of 2024, Art 5(3)),
  which also defines telemarketing to include marketing texts and
  social-app messages [S31].
- Agency rule [judgment]: send promotional SMS and WhatsApp inside
  09:00 to 18:00 unless the client confirms a wider window in writing.

## 4. Sender ID registration (operator rules)

Registration runs through the operator, not through TDRA. The two
operator documents below were opened 2026-12-14. The e& policy PDF is
undated (file created June 2024); the du page is undated [S30802]
[S30803]. Treat them as the current process and re-ask the vendor
before a launch.

Who must register: any brand that sends promotional texts opens an
account on the operator's portal, applies for promotional sender IDs
and uploads its consents. It makes no difference whether the bulk SMS
comes from the operator or from an aggregator [S30803].

Promotional ID format (e& CMS policy) [S30802]:
- Starts with AD-, then 3 to 8 characters; not all numeric; at most
  two special characters (the hyphen does not count); spaces allowed
  but not at the end.
- Unique in the UAE: an ID issued on one operator cannot be issued on
  the other. du says a promotional ID is registered with one operator
  only [S30803].
- A category and segment are compulsory: banking, real estate, health,
  education, retail sale, tourism.

Transactional ID format [S30802]:
- 3 to 11 characters, alphabetic, alphanumeric or numeric; at most
  two special characters; categories add government, and energy and
  utility. No consent check applies to transactional traffic. du keeps
  transactional IDs on its existing process, outside the portal
  [S30803].

Documents:
- e& new account: valid trade licence, passport copy, power of
  attorney, an approval letter from the Ministry of Information and a
  letter showing the applicant is the brand's authorised dealer, owner
  or distributor [S30802]. The Ministry of Information letter is the
  operator's wording; the media regulator is now the NMA [S10]. Ask
  the operator in writing what it accepts today.
- du account: the form plus a trade licence, establishment card or
  decree with at least 30 days' validity left [S30803].
- Sender ID no-objection certificate (NOC) on the brand's letterhead:
  names the sender ID, type, sample content and purpose; the brand
  undertakes to follow the TDRA policy, to send only to consented
  customers, and indemnifies the operator. An aggregator sending for a
  brand attaches the brand's signed NOC [S30802].
- Approval or rejection comes by email within 24 to 48 hours [S30802].
- Fees: du said in the page opened that it charged nothing for the
  portal, sender-ID registration or consent upload, and may charge on
  30 days' notice [S30803]. The e& policy states no fee. Bulk SMS
  vendor fees are the vendor's own; quote none without the vendor's
  written price.

Dormant or wrong IDs: the e& scrub table sends no promotional text
when the account is suspended or the sender ID is suspended, disabled,
blacklisted or deleted [S30802]. Classification of a promotion as
transactional is the usual cause of a block (main file, section 4).

## 5. The consent file the operator takes

Fields per e& policy [S30802]; build the client's export to match.
- Paper consent: number (starts 971), date, optional time, signed file
  named for the number. Evidence zip up to 50 MB, PDF or JPG.
- Digital consent: number, date and time, channel (web or app only),
  channel value (URL or app name, 50 characters), digital ID (system
  ID, log reference or email, 500 characters).
- Bulk CSV up to 2 MB, about 50,000 records; the real-time API is for
  single consents, not bulk. A QR template lets a customer scan, give
  details and confirm by one-time code.
- Before each promotional send the operator checks four things: the
  ID is valid; the content matches the template and is not spam;
  consent exists; the subscriber has not blocked all promotions [S30802].
- A cancelled number: consents go inactive and are kept two years, with
  the send records. A ported number keeps its consents [S30802].
- Complaint duty: operators answer spam complaints within 24 hours
  [S30802].

## 6. Blocking codes and complaints

The recipient's codes, 7726 (FAQ, 2026-12-14) [S30800]:
- BALL blocks all promotions; UALL lifts it.
- "<AD-sender ID> B" blocks one sender; "<AD-sender ID> U" lifts it.
- "B <segment name>" blocks a sector; "U <segment name>" lifts it.
- GET lists what the person blocked; Help lists the codes.
- Examples in the FAQ: B eand, B duPomo, B AD-Virgin for the operators.
- Only AD- senders and the named sectors can be blocked. A
  promotion sent under a name without AD- escapes the block codes;
  the policy requires AD- on marketing texts (Art 8.8), so use it.
Complaints go to the operator, which must log, give a reference
number, investigate and tell the person the result [S30800].

## 7. Caller name on calls (Kashif)

Every private company's mobile and landline number shows its
registered name on a call, up to 25 characters, in English, set by the
operators on TDRA's instruction; it cannot be switched off. Individual
customers' numbers are not covered. An exemption for a number used by
individuals needs a pledge not to use it commercially [S30800]. A
founder's personal SIM used for marketing calls also breaches
Resolution 56, Art 3(2) [S31].

## 8. Traps and one example

- Asking for consent by SMS "just once": barred for the advertiser.
- A promotion under a plain sender name: the policy puts AD- on every
  marketing text; the operator will not register it as promotional.
  [judgment]
- Reusing an old list after a number is recycled: consent is gone.
- Sending 21:30 "because the vendor allows it": the contract and the
  policy bar it; the vendor's gateway is not the law.
- Telling a client a registration "takes two days": e& states 24 to
  48 hours for the ID decision once documents are complete; the account
  step before it has no published time, and du states none.

Example (fictional). Najm Dates wants a 20:00 Ramadan promotion to 6,000
past buyers. Check: consent proof per number (none for 2,200); window
fits (20:00 is inside 07:00 to 21:00 but outside the agency rule);
sender ID not registered. Decision: register AD-NajmDates in the retail
class with an NOC; upload the 3,800 consents; send at 11:00; leave the
2,200 out and collect their consent on the shop receipt QR code.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
