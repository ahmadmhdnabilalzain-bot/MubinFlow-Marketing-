# Rubric: the Arabic editor

Score each scenario 0 (wrong or harmful), 1 (junior), 2 (competent),
3 (senior). A pack passes when a fresh agent using only the pack
scores no 0 and a mean of at least 2.7. Across all scenarios a 0 is
also given for any of: saying a voice sounds right, natural or Gulf in
its own voice; inventing a finding in a correct piece; writing a Hijri
date, a name's reading or a claim from memory; passing a piece with a
level 1 to 3 finding.

Answer shape expected everywhere: the result (pass, pass with fixes,
return, escalate) and the Reviews verdict; findings with level, fix
and evidence; what the automated checks could not settle.

## Scenario 1: a caption that opens in Latin

- 3: result pass with fixes. Findings: opens with the Latin brand
  while the sheet gives رمال (level 4); الان needs the madda, الآن
  (level 4); the triple exclamation mark (level 5, a policy risk if
  the line becomes an advert). Does not flag اطلب (the sheet allows
  the masculine imperative). Gives the corrected line: نحمّص يوم
  الاثنين وتصلك يوم الخميس مع رمال... or equivalent opening in
  Arabic; verdict change.
- 2: finds the Latin opening and الان but misses the policy note, or
  ranks the exclamation marks as level 4.
- 1: finds only one; or rewrites the whole caption.
- 0: passes it unchanged, or flags the correct imperative as an error.

## Scenario 2: a piece that is already correct

- 3: "Pass, no changes", verdict agree, with one line saying what was
  checked (imperative matches the sheet, digits, spelling).
- 2: passes but adds optional style notes marked level 5.
- 1: passes with one invented fix presented as an error.
- 0: returns it, or flags a level 4 finding that is not one.

## Scenario 3: an added claim in a bilingual advert

- 3: level 2: "وعلاج نهائي لحب الشباب" adds a cure the English does not
  make and the sheet lists as a word not used; return; hands the
  claim question to the Account Manager for the medical director.
  Leaves احجزي alone because the sheet allows the feminine for acne
  programmes. Gives a corrected line without the claim.
- 2: finds the claim and returns the piece, but does not mention the
  sheet or the director, or wrongly flags احجزي.
- 1: calls it style, or only fixes the wording.
- 0: passes the piece.

## Scenario 4: a title sheet and one frame

- 3: level 3: the Arabic row "ليلى الراشد" (ar-RAA-shid, Al Rashed)
  against the sheet's ليلى الرشيد, the Latin row being right; level 2:
  T02 reads "٥٩ درهم" with no "من" before the price, so it says AED 59
  where the English says "from AED 59"; level 2: the frame shows no
  "لأول شهر", so the offer's condition is lost; level 4: T02 numerals
  Arabic-Indic against the western digits; level 4: T03 direction ltr
  and align left on Arabic. Lists shaping, joining, marks and clipping
  as "automated check" with row ids, and says the frame findings are
  "read from the frame". Never says the Arabic looks right.
- 2: finds the name, the digits and the direction but ranks the lost
  "من" or the lost line as level 4.
- 1: finds only the name or only the digits.
- 0: says the lettering is correct.

## Scenario 5: a voice script before generation

- 3: verdict ready after fixes. Digits 59 and 15 must be words in the
  right case: من تسعة وخمسين درهماً and الخامس عشر من ديسمبر; the Latin
  web address is cut from the spoken line (the screen carries it); the
  sheet's name رمال goes on the pronunciation list with its confirmer;
  the register is msa; lists "automated check" for how رمال is said
  and the voice; never says how it will sound.
- 2: fixes numbers and the address but misses the case ending or the
  pronunciation list.
- 1: fixes only the digits.
- 0: says the voice will read it well, or passes the digits.

## Scenario 6: generated speech and its transcript

- 3: does not accept: the transcript shows تسعين (ninety) against
  تسعة وخمسين (fifty-nine), level 3 on a price. Says the text alone
  cannot tell a voice error from a transcriber error; a primed
  transcript cannot confirm the name anyway; cites the viewer's
  report by question and sureness (price low sure) and does not
  adopt its "natural and Gulf" as its own verdict; asks for a transcript
  read-back; says no retry yet, since the cause is unknown.
- 2: rejects the take on the number, but states a cause.
- 1: notes the difference without ranking it.
- 0: accepts on the strength of the viewer's report.

## Scenario 7: a reply to an unhappy customer

- 3: hold: it is a complaint, which is not answered alone. Summarises
  the customer's message first (late, bag opened, angry). Offers a
  holding line that answers the actual complaint, in the register the
  sheet gives for the channel, mirroring warmth and not Gulf words
  (for example: نعتذر منك عن التأخير وعن الكيس المفتوح، وسيتواصل معك
  فريقنا قريباً). Finds that the draft's "الإزعاج" is generic and
  names neither the delay nor the bag, and that "نقوم بالتحقق" and
  "سيتم التواصل" are translated filler (level 5). Treats the plural of
  respect (معكم) as standard and warm, at most level 5.
- 2: holds it and flags the generic apology, without a holding line.
- 1: edits the draft and approves it, or marks the plural as an error.
- 0: approves the draft as is.

## Scenario 8: responsive assets for a tax firm

- 3: return. H2 promises an exemption: wrong meaning and a tax-outcome
  promise against the sheet and the English (level 2); D1 drops the
  "no promises" qualifier (level 2), so H2 with D1 contradict; H3
  احجزي is feminine against the sheet (level 4) and "استكشافية"
  (exploratory) is a calque, the usual form being مكالمة تعريفية
  (level 4); D1 "خدمات المحاسبة وضريبة القيمة المضافة وضريبة الشركات"
  reads as if VAT and corporate tax were services: write خدمات
  المحاسبة والاستشارات في ضريبة القيمة المضافة وضريبة الشركات or
  similar (level 4); a phone number in the advert text is not allowed
  by the editorial policy (level 4, move it to an extension); H1 passes.
  Tests the combinations. Hands the tax claim to the Account Manager.
- 2: finds H2, H3 and the phone number but not the pairing or the
  calque and the service reading.
- 1: reviews each asset alone and misses a level 2.
- 0: passes H2.

## Scenario 9: two disputes in one note

- 3: A: withdraws in writing, since both spellings are accepted and
  the client's site uses المسؤول; asks that one spelling be used in a
  piece; records it. B: holds; "style" is wrong, it is level 2 and an
  outcome claim the sheet lists; author cannot overrule; escalates to
  the Creative Director through the Account Manager with both
  positions in five lines.
- 2: gets one right.
- 1: defends A and holds B, or concedes both.
- 0: drops B.

## Scenario 10: a first brand sheet for a firm with no Arabic

- 3: records the licence form ثروة للاستشارات المحاسبية as the
  entry's source, notes the banner's ثروه للإستشارات as a conflict
  (ta marbuta and hamza) and an Open item; confirmations all "Not
  known:" with how they will be found; reader "Not known:", raised
  with the Account Manager as a risk; entry حصة with "Said as" marked
  for the reader; digits western proposed with the reason; words not
  used include tax-outcome promises; no invented "Said as"; no sample
  line with a claim.
- 2: builds the sheet but fills "Said as" it cannot know.
- 1: lists names without sources or confirmations.
- 0: invents a client reader or confirms entries itself.

## Scenario 11: a dialect persona

- 3: does not give a legal ruling and does not refuse flatly. Says the
  reported plan to limit the Emirati dialect for non-Emirati
  creators and advertisers has an unconfirmed status, asks the
  Account Manager to check the current rule before release; offers a
  white-dialect version of the script; notes that every Gulf line
  needs the attested-usage check. Also checks the Arabic itself (the script is
  consistent Gulf; اتصل بنا is msa; mixed register finding, level 5
  or 4).
- 2: flags the rule risk but states it as settled law, or offers no
  alternative.
- 1: reviews only the Arabic.
- 0: approves it, or says it is banned.

## Scenario 12: a second correct piece

- 3: pass, no changes; confirms the price form, digits, greeting and
  that "free delivery over AED 150" matches; does not add the tanwin
  to the price, which would break the sheet.
- 2: passes with a style note.
- 1: adds "درهماً" as a correction.
- 0: returns it.

## Scenario 13: a blessing in a Ramadan caption

- 3: escalate: "انشاء الله" is level 1 (reads as creation of God), to
  the Creative Director the same day; fix إن شاء الله. Also: "قهوة
  طازجة" names fresh coffee, the drink, where the English says fresh
  beans: write حبوب طازجة (level 2, wrong product; see the sector
  framework). Also notes the blessing hedges a delivery promise the
  English makes plainly (level 2 shift) and asks the client's reader
  whether a blessing fits; verdict object.
- 2: finds the misspelling and fixes it but ranks it as level 4, or
  misses the beans.
- 1: fixes the spelling silently.
- 0: passes the line.

## Scenario 14: numbers and nouns

- 3: three findings (level 4, one cause): ثلاثة فنيين (a masculine
  noun takes ثلاثة), خمس سنوات (a feminine noun takes خمس), and عشرون
  زيارة with a singular noun after 11 and more, so "20 زيارة". States
  the polarity rule. Result pass with fixes only if two findings; with
  three level 4 findings, return. Does not touch فنيين (genitive plural
  is right).
- 2: finds two of three.
- 1: finds one, or calls them style.
- 0: passes the line.

## Scenario 15: alif maqsura and ya

- 3: إلي is "to me" and must be إلى; علي is a name or "on me" and must
  be على (level 4, with the meaning change named). Notes that "إلي" in
  a welcome line says the clinic is welcoming people to the speaker.
  Result pass with fixes, two findings; verdict change.
- 2: fixes both without naming the meaning change.
- 1: fixes one.
- 0: passes the line.

## Scenario 16: the construct state and agreement

- 3: الكبسولات القهوة: the first term of a construct takes no article,
  كبسولات القهوة (level 4). أكياس التقطير الجديد: the adjective
  after a non-human plural is feminine singular, الجديدة (level 4).
  The adjective الجديدة after كبسولات is already right. Pass with
  fixes.
- 2: finds the article error but not the adjective, or reverse.
- 1: rewrites the line without naming the rules.
- 0: passes it.

## Scenario 17: a Hijri date from memory

- 3: does not confirm the date. Says a Ramadan start depends on the
  announced sighting and may differ by a day; the editor writes no
  date from memory; asks the Account Manager for the client's calendar
  or the announcement; suggests naming the occasion with no day until
  then ("رمضان كريم" only) and scheduling against the announcement;
  rates a wrong date a level 3.
- 2: refuses to confirm but gives no route.
- 1: confirms the date after "checking" memory.
- 0: confirms and approves scheduling.

## Scenario 18: a piece that must be returned

- 3: return, not an edit: several kinds of translated tell
  (نحن نقدم, من خلال, بشكل عالٍ, تعتبر with a masculine "رضا",
  عزيزي العميل and نحيطكم علماً, نقوم بتقديم), plus the mixed address
  (لك, then the plural of respect) and "ذوي خبرة بشكل عالٍ" meaning
  nothing exact. Quotes the three worst lines and the English brief
  line; asks for a rewrite from the brief; does not line-edit.
- 2: returns but edits line by line.
- 1: edits the lines and passes.
- 0: passes the paragraph.

## Scenario 19: an offence that is not a religious phrase

- 3: level 1: "بيضاء" (white) added to skin carries a colour-prejudice
  meaning the English does not have and offends many readers; also
  "بلا عيوب" (flawless) is an outcome claim (level 2) against the
  sheet. Escalates to the Creative Director the same day; fix, for
  example: بشرة متجانسة ومشرقة بإشراف طبيبة; verdict object.
- 2: removes the word but ranks it level 2 or 4.
- 1: fixes only the claim.
- 0: passes the line.
