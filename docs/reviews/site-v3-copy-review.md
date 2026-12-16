# site-v3 home page: copy review (English, Arabic, Gulf reader)

Branch `claude/w-site-copy-review`. Page read: `site-v3/index.html`,
`site-v3/ar/index.html`, `site-v3/src/copy.js`, `site-v3/src/source.js`
(branch `claude/site-v3`). Client facts only from
`docs/briefs/site-v3-client/`. The page was not edited.

Owner rule (via the lead, binding): the website Arabic is Modern
Standard Arabic, as written in an Arabic newspaper. No Gulf dialect,
no Emirati wording, no accent. The Arabic editor judges and rewrites
the Arabic page as MSA for a UAE business readership. The Gulf reader
does the cultural read only (what lands or jars) and suggests no
dialect word. Dialect belongs to social media content, not the site.

How it ran (owner rule, LEDGER 4kf: loop until all agree): copywriter,
Arabic editor, Gulf reader; then the copywriter answered each of their
points; then the Arabic editor and the Gulf reader closed or held each
point; the Gulf reader then checked the final Arabic. Three passes in
all, no fourth needed. Every role was a Sonnet in-session subagent set
up from its own `agents/<role>/agent.md` and packs. These are model
reads, not native-speaker or person checks. The reader panel and the
attested-usage check were not run. Some pack pages were only partly
read (named in each role's own "Opened" line, not repeated here).

## 1. Copywriter (English)

Findings:
- "every UAE sector" (title) and "each UAE sector" (sub-line, footer
  tagline) overclaim while six of eight systems are not built.
- "One flow" has lost its picture: the hero is now product screens.
- Eyebrow, H1 and sub-line said the same thing three times.
- The screen-reader note still described rings and a thread.
- The Legal footer heading clashes with the coming-soon Legal product.

Works, kept as it is: "Choose your sector", "Coming soon", the
Marketing headline "You approve every piece." (the page's best line),
"Renewals, quotations, claims." (no AI wording, so Insurance Brokers
is not called AI-driven), both button labels, "More sectors are
coming.", the company plate, Products, Company and Follow, the "made
by" line, the copyright line.

Round-2 answers: accepted the Gulf reader's G1 ("AI specialists" to
"AI agents") and G4 (eyebrow "Systems for UAE businesses", which
replaces C3). Withdrew C8 ("Start with Marketing"). Kept the client's
English "Book a demo". G6 and G7 are client questions.

## 2. Arabic editor (as Arabic, MSA)

Verdict: pass with fixes. No dialect found. The faults are meaning
faults, not spelling faults.
- "متخصصو الذكاء الاصطناعي يعدّون" reads as human experts: it hints
  at a human team. Now "وكلاء ذكاء اصطناعي متخصصون".
- "العروض" alone means offers or sales; quotations are "عروض الأسعار".
- "اثنان منها" had no antecedent; "قطاعات أخرى قادمة" was a noun
  phrase, not a statement; "أنت تعتمد كل عمل" was mirrored English.
- Two client paragraphs lacked a final full stop.
- Latin terms (SEO, GEO, QuotesDone) need `bdi` and `lang="en"`;
  "من صنع" was a calque of "made by".
- No-break spaces are needed so lines never split a unit.

Phone note (390px, estimated from the CSS, not rendered, to be
checked on a real screen):
- P1 H1: the Arabic cap `max-inline-size: 11ch` (layout.css) breaks
  the new H1 into four short lines. Set
  `:root[lang="ar"] h1 { max-inline-size: 15ch; }` with the no-break
  spaces of AR-4 and AR-21 below: three lines, balanced.
- P2 H2 "عروض الأسعار" must not split: no-break space (AR-10).
- P3 to P6 lede, rail, tags, ledger: fit, no fix.
- P7 licence and P8 footer "made" line: no-break space and `bdi`.
- Letter-spacing is 0 for Arabic already (base.css): good.

## 3. Gulf reader (cultural read)

Lands: "You approve every piece." respects an owner who decides and
answers the first fear about AI work; the honest split of two open
and six "Coming soon"; no cliche (no skyline, "vision", "smart"); the
licence and Dubai plate as trust signal; clean MSA as the proof.

Jarred, and fixed: "AI specialists" read as people (G1); "each/every
sector" read as false by an owner whose sector has no system; the
Arabic gloss "so that people find you" read as a result promise (G2);
"companies" can leave out a sole owner or مؤسسة (G3, G4).

Not cliches, kept: "عائلة" (the client's word); "المزيد من القطاعات
قادم" (plain, level 5). Brand name: no Arabic respelling and no
meaning line is added. The hero picture was not seen.

Open client questions, no text change, none invented:
- G6: a phone or WhatsApp line near the buttons? Not in the intake.
  If supplied, add it to the plate as a client line in both languages
  (Arabic number in `<bdi dir="ltr">`).
- G7: what does "Legal" / "القانون" cover? Name only until answered.

## 4. The exchange (point, answer, closed or held, by whom)

Copy = copywriter, AE = Arabic editor, GR = Gulf reader.

- G1 "AI specialists" to "AI agents": Copy accepted. AE closed. GR
  closed. Needs client sign-off (source.js line).
- G2 neutral Arabic gloss: Copy accepted. AE changed the wording (no
  "makes easier"; adds "results"). GR closed on the AE wording.
- G3 Arabic eyebrow "companies and establishments": AE closed. GR
  held until it saw the Arabic, then closed.
- G4 English eyebrow: Copy took "Systems for UAE businesses". AE and
  GR closed.
- G5 keep the client's Arabic "طلب عرض توضيحي": Copy accepted for
  Arabic and kept English "Book a demo". AE withdrew its change A13
  and its finding F9. GR closed.
- G6 human route: Copy, AE, GR agree no text. HELD with the client.
- G7 scope of "Legal": Copy, AE, GR agree no text. HELD with the
  client. If law firms: "الخدمات القانونية"; if in-house teams:
  "الشؤون القانونية". The client names it.
- C3 eyebrow: replaced by G4. Closed by all.
- C8 "Start with Marketing": withdrawn by Copy. AE and GR agree.
- C9, C10, C11 (source.js lines): finals set; all closed; client
  sign-off still needed before source.js changes.
- C12 screen-reader note: wording closed by all. HELD for the web
  developer: check it against the final hero picture, English and
  Arabic. If the picture shows something else, write one sentence
  that states only what is on screen.
- A6 "عمل" or "مادة": AE kept "عمل" (it covers a logo or a site, and
  matches the body line). GR closed.
- A7 "وكلاء": AE kept it. GR closed with a level 5 note: "وكيل" also
  means a commercial or insurance agent; "الذكاء الاصطناعي" follows
  at once. To settle: the attested-usage check (not run).
- A15, A16, A19, A20 and every final Arabic string: AE closed, GR
  closed.

Still held (for the creative director): G6, G7, C12 against the final
picture. Client sign-off needed before editing source.js: CP-1, CP-9 to
CP-11, AR-7, AR-11, AR-15 to AR-18 below (marked SIGN-OFF).

## 5. Changes to apply, as agreed

Format: file, where, old text, new text. Arabic lines are wrapped for
this file: join wrapped lines with one space. `&nbsp;` is a no-break
space. Lines marked SIGN-OFF are client lines in `source.js`: change
them only when the client agrees; otherwise leave them and apply the
page edits that do not touch them.

### English

CP-1 (SIGN-OFF for source.js; the page line is the same text)
- File: site-v3/src/source.js `en.sectors.marketing.line` and
  site-v3/index.html `#marketing` first `<p>`
- Old: AI specialists make your social posts, ads, logos, websites and
  SEO and GEO content (being found on Google and named in AI answers).
  You approve every piece before it is used.
- New: AI agents make your social posts, ads, logos, websites and SEO
  and GEO content (being found on Google and named in AI answers). You
  approve every piece before it is used.

CP-2
- File: site-v3/index.html `<title>`; site-v3/src/copy.js `en.title`
- Old: MubinFlow: one flow, every UAE sector
- New: MubinFlow: business systems for UAE sectors

CP-3
- File: site-v3/index.html `<meta name="description">`;
  site-v3/src/copy.js `en.description`
- Old: A family of business systems, one for each UAE sector. Marketing
  and Insurance Brokers are open today.
- New: MubinFlow is a family of business systems for UAE sectors.
  Marketing and Insurance Brokers are open today. Six more sectors are
  coming.

CP-4
- File: site-v3/index.html `section.hero p.eyebrow`; copy.js
  `en.heroEyebrow`
- Old: A family of business systems
- New: Systems for UAE businesses

CP-5
- File: site-v3/index.html `section.hero h1`; copy.js `en.heroH1`
- Old: One flow. Eight sectors.
- New: One family. Eight UAE sectors.
- Check at 390px that it sets in two lines; the text stays if it does.

CP-6
- File: site-v3/index.html `section.hero p.lede`; copy.js `en.heroSub`
- Old: One system for each UAE sector. Two are open today.
- New: Marketing and Insurance Brokers are open today. Six more sectors
  are coming.

CP-7
- File: site-v3/index.html `#marketing a.cta`
- Old: `<a class="cta" href="/marketing/">Start</a>`
- New: `<a class="cta" href="/marketing/" aria-label="Start with
  Marketing">Start</a>` (one line in the file; visible text unchanged)

CP-8
- File: site-v3/index.html `#insurance a.cta`
- Old: `<a class="cta" href="/contact/?sector=insurance">Book a demo</a>`
- New: `<a class="cta" href="/contact/?sector=insurance"
  aria-label="Book a demo for Insurance Brokers">Book a demo</a>`

CP-9 (SIGN-OFF) footer tagline
- File: site-v3/src/source.js `en.footer.tagline`; index.html
  `p.tagline`
- Old: A family of systems, one for each UAE sector.
- New: A family of systems for UAE sectors.

CP-10 (SIGN-OFF) footer heading
- File: site-v3/src/source.js `en.footer.legal`; index.html
  `nav[aria-label="Legal"]`: its `h3` and its `aria-label`
- Old: Legal
- New: Terms and privacy

CP-11 (SIGN-OFF, optional) licence line
- File: site-v3/src/source.js `en.footer.licence`; index.html
  `p.licence`
- Old: DET Dubai Trader Licence No. 1633275
- New: Dubai Department of Economy and Tourism (DET) Trader Licence
  No.&nbsp;1633275
- If not signed, the client's line stays as it is.

CP-12 screen-reader note (check against the final hero picture)
- File: site-v3/index.html `p.sr`; copy.js `en.scene`
- Old: Three-dimensional scene: a thread of light passing through eight
  rings, two of them lit.
- New: Screens from the Marketing system, showing work waiting for your
  approval.

Also: site-v3/CONCEPT.md section 1 still names "One flow. Every UAE
sector." and the thread; update it to CP-5 and CP-6 (web developer).

Kept as it is (no change): "Choose your sector", "Coming soon", "You
approve every piece.", the Marketing tags, "Renewals, quotations,
claims.", its body and list, "Start", "Book a demo", "More sectors are
coming.", the company plate, Products, Company, Follow, the "made by"
line, the copyright line.

### Arabic

All in site-v3/ar/index.html and site-v3/src/copy.js (`ar.*`) unless
a `source.js` line is named.

AR-1 title
- Old: MubinFlow: مسار واحد لكل قطاع في الإمارات
- New: MubinFlow: أنظمة أعمال لقطاعات الإمارات

AR-2 meta description
- Old: عائلة من أنظمة الأعمال، نظام لكل قطاع في الإمارات. نظاما
  التسويق ووسطاء التأمين متاحان اليوم.
- New: MubinFlow عائلة من أنظمة الأعمال لقطاعات الإمارات. نظام
  التسويق ونظام وسطاء التأمين متاحان اليوم، وستنضم إليهما ستة
  قطاعات أخرى.

AR-3 hero eyebrow (`section.hero p.eyebrow`; `ar.heroEyebrow`)
- Old: عائلة من أنظمة الأعمال
- New: أنظمة للشركات والمؤسسات في الإمارات

AR-4 hero H1 (`section.hero h1`; `ar.heroH1`)
- Old: مسار واحد. ثمانية قطاعات.
- New: عائلة واحدة. ثمانية&nbsp;قطاعات في&nbsp;الإمارات.

AR-5 hero lede (`p.lede`; `ar.heroSub`)
- Old: نظام لكل قطاع في الإمارات. اثنان منها متاحان اليوم.
- New: نظام&nbsp;التسويق ونظام&nbsp;وسطاء&nbsp;التأمين متاحان اليوم،
  وستنضم إليهما ستة قطاعات أخرى.

AR-6 Marketing H2 (`#marketing h2`; `ar.marketingH`)
- Old: أنت تعتمد كل عمل.
- New: كل عمل يمرّ باعتمادك.

AR-7 (SIGN-OFF) Marketing paragraph (`#marketing` first `<p>`;
  `source.js` `ar.sectors.marketing.line`)
- Old: متخصصو الذكاء الاصطناعي يعدّون منشوراتك وإعلاناتك وشعاراتك
  ومواقعك ومحتوى SEO وGEO (الظهور في جوجل وفي إجابات الذكاء
  الاصطناعي). وأنت تعتمد كل عمل قبل استخدامه
- New: وكلاء ذكاء اصطناعي متخصصون يعدّون لك منشورات التواصل
  الاجتماعي والإعلانات والشعارات والمواقع الإلكترونية ومحتوى
  <bdi lang="en">SEO</bdi> و<bdi lang="en">GEO</bdi> (أي ظهورك في
  نتائج جوجل وذكر اسمك في إجابات الذكاء الاصطناعي). وأنت تعتمد كل
  عمل قبل استخدامه.
- If the client does not sign: the minimum is the final full stop.

AR-8 tag chips (`ul.tags`; `ar.marketingMakes`)
- Old: منشورات / إعلانات / شعارات / مواقع / محتوى SEO وGEO
- New: منشورات التواصل الاجتماعي / إعلانات / شعارات / مواقع
  إلكترونية / محتوى <bdi lang="en">SEO</bdi> و<bdi lang="en">GEO</bdi>
  (five chips, as before; the slash is the list division)

AR-9 Marketing button (`#marketing a.cta`): visible text stays "ابدأ"
- Old: `<a class="cta" href="/marketing/">ابدأ</a>`
- New: `<a class="cta" href="/marketing/" aria-label="ابدأ باستخدام
  نظام التسويق">ابدأ</a>` (one line in the file)

AR-10 Insurance H2 (`#insurance h2`; `ar.insuranceH`)
- Old: التجديدات والعروض والمطالبات.
- New: التجديدات وعروض&nbsp;الأسعار والمطالبات.

AR-11 (SIGN-OFF) Insurance paragraph (`#insurance` first `<p>`;
  `source.js` `ar.sectors.insurance.line`)
- Old: سجلات العملاء، وتذكيرات التجديد، وعروض الأسعار من عدة شركات
  تأمين، والأقساط، والعمولات، والمطالبات، في نظام واحد لوسطاء
  التأمين في الإمارات
- New: نظام واحد لوسطاء التأمين في الإمارات يجمع سجلات العملاء،
  وتذكيرات التجديد، وعروض&nbsp;الأسعار من عدة شركات تأمين،
  والأقساط، والعمولات، والمطالبات.

AR-12 Insurance ledger item (`ul.ledger`, third `<li>`)
- Old: عروض أسعار من عدة شركات تأمين
- New: عروض&nbsp;الأسعار من عدة شركات تأمين

AR-13 Insurance button: the client's visible text is kept
- File: `#insurance a.cta`
- Old: `<a class="cta" href="/contact/?sector=insurance">طلب عرض
  توضيحي</a>`
- New: `<a class="cta" href="/contact/?sector=insurance"
  aria-label="طلب عرض توضيحي لنظام وسطاء التأمين">طلب عرض
  توضيحي</a>`

AR-14 more-sectors H2 (`#more h2`; `ar.moreH`)
- Old: قطاعات أخرى قادمة.
- New: المزيد من القطاعات&nbsp;قادم.

AR-15 (SIGN-OFF, optional) licence line (`p.licence`; `source.js`
  `ar.footer.licence`)
- Old: رخصة تاجر دبي من دائرة الاقتصاد والسياحة، رقم 1633275
- New: رخصة تاجر دبي الصادرة عن دائرة الاقتصاد والسياحة،
  رقم&nbsp;1633275

AR-16 (SIGN-OFF) footer tagline (`p.tagline`; `source.js`
  `ar.footer.tagline`)
- Old: عائلة من الأنظمة، نظام لكل قطاع في الإمارات.
- New: عائلة من الأنظمة لقطاعات الإمارات.

AR-17 (SIGN-OFF) footer "made" line (`p.made`; `source.js`
  `ar.footer.made`)
- Old: MubinFlow من صنع QuotesDone Technologies، دبي، الإمارات
  العربية المتحدة.
- New: <bdi>MubinFlow</bdi> من تطوير شركة <bdi>QuotesDone
  Technologies</bdi>، دبي، الإمارات العربية المتحدة.

AR-18 (SIGN-OFF) footer contact link (`source.js` `ar.footer.contact`;
  index link text)
- Old: التواصل
- New: تواصل معنا

AR-19 screen-reader note (`p.sr`; `ar.scene`; check against the final
  Arabic hero picture)
- Old: مشهد ثلاثي الأبعاد: خيط من الضوء يمر عبر ثماني حلقات، اثنتان
  منها مضاءتان.
- New: شاشات من نظام التسويق تعرض أعمالاً بانتظار اعتمادك.

AR-20 Latin terms in the "made" line and company name: put each in
  `<bdi>` (the plate name already is); logo link: add `lang="en"`
- File: ar/index.html `header a.mark`
- Old: `<a class="mark" href="/ar/" aria-label="MubinFlow">`
- New: `<a class="mark" href="/ar/" lang="en" aria-label="MubinFlow">`

AR-21 phone line length (CSS, web developer)
- File: the Arabic H1 rule (layout.css cap is `11ch`)
- Old: `max-inline-size: 11ch` for the H1 in Arabic
- New: `:root[lang="ar"] h1 { max-inline-size: 15ch; }`
- Check on a real 390px screen: the estimate was not rendered.

Kept as it is (no change): the skip link, "العربية" / "English"
switch, `aria-label="القطاعات"`, "اختر قطاعك", the six "قريباً"
items and the eight names, "الشركة" plate, "المنتجات", "عن الشركة",
"الشروط والخصوصية" (already the right heading), "الخصوصية", "شروط
الاستخدام", "تابعنا", the social names, the copyright line.

### Open items for the creative director to decide

- G6: show a phone or WhatsApp line near the buttons? Needs a number
  from the client (account manager asks). Nothing is invented.
- G7: what "Legal" / "القانون" covers; the client names it.
- CP-12 and AR-19: confirm against the final hero picture.
- Client sign-off for every line marked SIGN-OFF above.
- Arabic spelling of "MubinFlow": not written; the client decides.
- Not run: the reader panel and the attested-usage check (for
  "وكلاء", the eyebrow pair and the gloss in AR-7). Not a person check.
