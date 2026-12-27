# Arabic gate queue

Every client-facing Arabic text that has no passing gate record
(LEDGER 4me), grouped, with the English beside it. Written by
`node tools/arabic-queue.mjs`; the paid gate is NOT run here.

## A. In the gated store (org/client-arabic/)

Run: `node tools/arabic-gate.mjs run client:<group> --job <job>`
then add the group to `org/client-arabic/gated.json`.

### rounds (3 lines, gated)

- `rounds.included`
  EN: Two rounds of changes are included.
  AR: تشمل خدمتك جولتين من التعديلات.
- `rounds.used`
  EN: Both included rounds of changes are used, so we cannot take another
  change round on this order. Thank you for your understanding.
  AR: تم استخدام جولتَي التعديلات المشمولتين، لذلك لا يمكننا قبول جولة تعديل
  أخرى على هذا الطلب. شكرًا لتفهمك.
- `rounds.round`
  EN: Round {n} of {total}
  AR: الجولة {n} من {total}

### zip (9 lines, gated)

- `zip.line`
  EN: This is your website. The guide folder shows, step by step, how to put
  it online with your own domain name and hosting. For any question, contact
  support.
  AR: هذا هو موقعك. يبيّن لك مجلد الدليل خطوة بعد خطوة كيف تنشره على الإنترنت
  باسم نطاقك واستضافتك الخاصين بك. ولأي سؤال تواصل مع الدعم.
- `zip.inside`
  EN: What is inside:
  AR: محتويات الملف:
- `zip.index`
  EN: index.html and the pages: your website, ready to upload
  AR: ‏index.html وبقية الصفحات: موقعك جاهز للرفع
- `zip.assets`
  EN: assets/: the pictures, fonts and scripts the pages use
  AR: ‏assets/: الصور والخطوط والملفات التي تستخدمها الصفحات
- `zip.readme`
  EN: README.txt: this note
  AR: ‏README.txt: هذه الملاحظة
- `zip.guide`
  EN: guide/index.html: how to put your website online, step by step, with any
  domain name provider and host
  AR: ‏guide/index.html: كيف تنشر موقعك على الإنترنت خطوة بعد خطوة، مع أي
  مزوّد لأسماء النطاقات والاستضافة
- `zip.upload`
  EN: To put it online, upload every file except the guide folder and this
  note to your host, keeping the folders as they are. Open guide/index.html
  first: it shows you how.
  AR: لنشره على الإنترنت، ارفع كل الملفات إلى استضافتك باستثناء المجلد guide
  وهذه الملاحظة، مع الإبقاء على المجلدات كما هي. افتح guide/index.html أولًا؛
  فهو يبيّن لك الطريقة.
- `zip.delivery`
  EN: Your website {name} is finished. Download it from your order page.
  {line}
  AR: موقعك {name} جاهز. حمّله من صفحة طلبك. {line}
- `zip.reminder`
  EN: It has been {days} days since we delivered your website ({name}). When
  you have your own domain name and hosting, the guide in your zip shows every
  step. For any question, contact support. There is nothing else to do until
  then.
  AR: عدد الأيام منذ تسليم موقعك ({name}) هو {days}. متى أصبح لديك اسم نطاق
  واستضافة خاصان بك، فإن الدليل في الملف المضغوط يبيّن كل خطوة. ولأي سؤال
  تواصل مع الدعم. لا شيء مطلوب منك قبل ذلك.

### live (2 lines, gated)

- `live.live`
  EN: Your website is live at {domain}.
  AR: موقعك الإلكتروني متاح الآن على {domain}.
- `live.waiting`
  EN: We are still waiting for {domain} to point at your site. We keep
  checking and will tell you when it is live.
  AR: ما زلنا ننتظر أن يرتبط {domain} بموقعك. نواصل الفحص وسنخبرك فور أن يصبح
  الموقع متاحًا.

### hosting (3 lines, gated)

- `hosting.access-title`
  EN: Give us access to your hosting
  AR: امنحنا صلاحية الوصول إلى الاستضافة
- `hosting.zip`
  EN: We deliver your finished website as a zip file, with a note in English
  and Arabic.
  AR: نسلّم موقعك الجاهز في ملف مضغوط (zip) مع ملاحظة بالعربية والإنجليزية.
- `hosting.link-up`
  EN: Your zip holds a guide folder: open guide/index.html. You buy your own
  domain name and hosting from the provider you choose, and the guide takes
  you through it step by step.
  AR: يضم الملف المضغوط مجلد الدليل: افتح guide/index.html. تشتري أنت اسم
  نطاقك واستضافتك من الجهة التي تختارها، ويرشدك الدليل خطوة بعد خطوة في ذلك.

### outside (1 line, gated)

- `outside.line`
  EN: This is outside your order; it can be added as a new order.
  AR: هذا خارج نطاق طلبك؛ ويمكن إضافته بوصفه طلبًا جديدًا.

### delay (4 lines, gated)

- `delay.website`
  EN: your website
  AR: موقعك الإلكتروني
- `delay.report`
  EN: your results report
  AR: تقرير نتائجك
- `delay.work`
  EN: your marketing work
  AR: أعمالك التسويقية
- `delay.message`
  EN: There is a short delay with {what}. We are on it and expect to be back
  on track by {by}.
  AR: هناك تأخير قصير في {what}. نعمل على حله ونتوقع العودة إلى المسار الصحيح
  بحلول {by}.

### refusal (15 lines, gated)

- `refusal.council.core-hash`
  EN: We are checking your brief once more before we begin.
  AR: نراجع ملخص مشروعكم مرة أخرى قبل أن نبدأ.
- `refusal.council.statements-few`
  EN: We need a few more ideas before we start.
  AR: نحتاج إلى بضع أفكار إضافية قبل أن نبدأ العمل.
- `refusal.council.cheap-seat`
  EN: We are lining up our strongest team. It starts shortly.
  AR: نعدّ أقوى فريق لدينا، وسيبدأ العمل قريبًا.
- `refusal.council.scope`
  EN: One part of the brief needs a small fix. We will sort it.
  AR: يحتاج جزء من الطلب إلى تعديل سريع، وسنتولى الأمر.
- `refusal.council.members-few`
  EN: Your work is waiting for the full team. It starts shortly.
  AR: ينتظر عملكم اكتمال الفريق، وسيبدأ قريبًا.
- `refusal.council.models-few`
  EN: We are lining up the right experts. It starts shortly.
  AR: نعدّ الخبراء المناسبين، وسيبدأ العمل قريبًا.
- `refusal.council.brand`
  EN: We need to confirm your logo and colours first.
  AR: نحتاج أولًا إلى تأكيد الشعار والألوان لديكم.
- `refusal.send.clean-original`
  EN: Until you pay and approve, you see a marked preview.
  AR: قبل السداد والاعتماد، ستشاهدون نسخة معاينة عليها علامتنا.
- `refusal.send.not-paid`
  EN: Your order is not paid yet. The final file follows.
  AR: لم يتم سداد الطلب بعد، وسيصلكم الملف النهائي بعد ذلك.
- `refusal.send.not-approved`
  EN: Please approve the picture first. Then you get the file.
  AR: يُرجى اعتماد الصورة أولًا، ثم يصلكم الملف.
- `refusal.signoff.signed`
  EN: This is already approved. Thank you.
  AR: سبق اعتماده. شكرًا لكم.
- `refusal.signoff.not-awaiting`
  EN: This is not waiting for your approval right now.
  AR: هذا لا ينتظر اعتمادكم حاليًا.
- `refusal.signoff.no-word`
  EN: To approve, please type the confirming word.
  AR: للاعتماد، اكتبوا كلمة التأكيد.
- `refusal.signoff.wrong-word`
  EN: That is not the confirming word. Please try again.
  AR: هذه ليست كلمة التأكيد، يُرجى المحاولة مرة أخرى.
- `refusal.signoff.self-signed`
  EN: Only you can approve this.
  AR: الاعتماد منكم أنتم فقط.

### order (26 lines, gated)

- `order.step.intake`
  EN: tell us about your business in the short chat
  AR: أخبرنا عن عملك في المحادثة القصيرة
- `order.step.logo-job`
  EN: approve your logo
  AR: اعتمد شعارك
- `order.step.pick`
  EN: choose the website concept you like best
  AR: اختر تصميم الموقع الذي يعجبك أكثر
- `order.step.website-motion-choice`
  EN: choose how much movement the site has
  AR: اختر مقدار الحركة في الموقع
- `order.step.brief-confirm`
  EN: read your brief and confirm it
  AR: اقرأ ملخص طلبك وأكّد صحته
- `order.step.payment`
  EN: pay in full, so the design work can start
  AR: أكمل الدفع كاملًا ليبدأ العمل على التصميم
- `order.step.approve`
  EN: check the site and give your final approval
  AR: يُرجى مراجعة الموقع واعتماده نهائيًا
- `order.step.launch`
  EN: confirm the date you want the site to go live
  AR: يُرجى تأكيد موعد إطلاق الموقع
- `order.auto.floor-guidelines`
  EN: the design groundwork
  AR: أساس التصميم
- `order.auto.council-record`
  EN: the design direction
  AR: اتجاه التصميم
- `order.auto.website-concept`
  EN: your website concepts
  AR: تصاميم موقعك
- `order.auto.concept-preview`
  EN: the concept previews
  AR: معاينات التصاميم
- `order.auto.website-concept-pictures`
  EN: the concept pictures
  AR: صور التصاميم
- `order.auto.website-visuals`
  EN: your site visuals
  AR: عناصر موقعك المرئية
- `order.auto.website-design`
  EN: your site design
  AR: تصميم موقعك
- `order.auto.website-motion`
  EN: the movement on your site
  AR: الحركة في موقعك
- `order.auto.website-build`
  EN: your website
  AR: موقعك
- `order.ask-default`
  EN: take the next step
  AR: نحتاج منك الخطوة التالية
- `order.what-default`
  EN: your website
  AR: موقعك
- `order.working`
  EN: We are now working on {what}. Expect it by {by}.
  AR: نعمل الآن على {what}. موعد التسليم المتوقع: {by}.
- `order.needs-you`
  EN: Your turn: please {step}. We carry on within a day of your reply, and
  expect to finish by {by}.
  AR: دورك الآن: {step}. نكمل خلال يوم من ردك، ونتوقع الانتهاء بحلول {by}.
- `order.remind`
  EN: A friendly reminder: we are waiting for you to {step}.
  AR: تذكير لطيف: ننتظر منك: {step}.
- `order.remind-second`
  EN: A friendly reminder (our second): we are waiting for you to {step}.
  AR: تذكير لطيف (الثاني): ننتظر منك: {step}.
- `order.parked`
  EN: We have paused your website order because we have not heard from you.
  Reply whenever you are ready and we will pick up where we left off.
  AR: أوقفنا طلب موقعك مؤقتًا لأننا لم نسمع منك. راسلنا متى كنت جاهزًا وسنكمل
  من حيث توقفنا.
- `order.finished`
  EN: Your website is complete. Thank you for working with us.
  AR: اكتمل موقعك. شكرًا لتعاونك معنا.
- `order.pick-locked`
  EN: You picked your concept. You can change it for five minutes (until
  {time} UTC); then we start building.
  AR: اخترت تصميمك. يمكنك تغييره خلال خمس دقائق (حتى {time} بالتوقيت العالمي
  UTC)، ثم نبدأ البناء.

### piece (1 line, gated)

- `piece.reminder`
  EN: A reminder: a piece is waiting for you. Sign in to approve it or send
  your comments. After {hours} hours of silence we approve it.
  AR: تذكير: هناك مادة بانتظارك. سجّل الدخول لاعتمادها أو إرسال ملاحظاتك. بعد
  {hours} ساعة من الصمت نعتمدها.

### search (254 lines, gated)

- `search.title.home-unreachable`
  EN: The home page could not be read
  AR: تعذّر فتح الصفحة الرئيسية
- `search.fix.home-unreachable`
  EN: Restore the home page; nothing else can be judged until it loads.
  AR: أعد الصفحة الرئيسية للعمل؛ لا يمكن تقييم أي شيء قبل أن تُفتح.
- `search.title.page-error`
  EN: Pages that return an error
  AR: صفحات تُرجع خطأً
- `search.fix.page-error`
  EN: Restore each page, or redirect it to the page that replaced it.
  AR: أعد كل صفحة للعمل، أو حوّلها إلى الصفحة التي حلّت محلها.
- `search.title.broken-link`
  EN: Internal links that lead nowhere
  AR: روابط داخلية تؤدي إلى لا شيء
- `search.fix.broken-link`
  EN: Fix or remove each link, or redirect the old address.
  AR: أصلح كل رابط أو احذفه، أو حوّل العنوان القديم.
- `search.title.redirect-chain`
  EN: Redirect chains of two or more hops
  AR: سلاسل تحويل من خطوتين أو أكثر
- `search.fix.redirect-chain`
  EN: Link straight to the final address; make old addresses redirect once.
  AR: اربط مباشرة بالعنوان النهائي، واجعل العناوين القديمة تتحوّل مرة واحدة.
- `search.title.redirect-loop`
  EN: Redirects that loop forever
  AR: تحويلات تدور بلا نهاية
- `search.fix.redirect-loop`
  EN: Break the loop: each old address must end at one live page.
  AR: اكسر الحلقة: يجب أن ينتهي كل عنوان قديم عند صفحة واحدة حيّة.
- `search.title.redirect-temporary`
  EN: Temporary redirects (302, 303, 307)
  AR: تحويلات مؤقتة (302 و303 و307)
- `search.fix.redirect-temporary`
  EN: Use a 301 or 308 where the move is permanent.
  AR: استخدم 301 أو 308 حيث يكون الانتقال دائمًا.
- `search.title.soft-404`
  EN: Missing pages that answer 200
  AR: صفحات مفقودة تردّ بالرمز 200
- `search.fix.soft-404`
  EN: Return a real 404 or 410, or restore or redirect the page.
  AR: أرجع 404 أو 410 حقيقيًا، أو أعد الصفحة أو حوّلها.
- `search.title.soft-404-probe`
  EN: Any address answers 200
  AR: كل عنوان يردّ بالرمز 200
- `search.fix.soft-404-probe`
  EN: Make unknown addresses return 404; the server hides every error.
  AR: اجعل العناوين المجهولة تُرجع 404؛ الخادم يُخفي كل الأخطاء.
- `search.title.orphan-page`
  EN: Pages in the sitemap no page links to
  AR: صفحات في خريطة الموقع لا تشير إليها أي صفحة
- `search.fix.orphan-page`
  EN: Link to each from a page that fits, or drop it from the sitemap.
  AR: اربط بكل صفحة من صفحة مناسبة، أو احذفها من خريطة الموقع.
- `search.title.no-https-redirect`
  EN: The http address does not move to https
  AR: عنوان http لا ينتقل إلى https
- `search.fix.no-https-redirect`
  EN: Redirect every http address to its https twin with a 301.
  AR: حوّل كل عنوان http إلى نظيره https بتحويل 301.
- `search.title.robots-blocks-all`
  EN: robots.txt blocks every crawler
  AR: ملف robots.txt يمنع كل الزواحف
- `search.fix.robots-blocks-all`
  EN: Remove the blanket Disallow unless the site is meant to be hidden.
  AR: احذف المنع الشامل إلا إذا كان الموقع مقصودًا أن يكون مخفيًا.
- `search.title.robots-unreachable`
  EN: robots.txt could not be read
  AR: تعذّرت قراءة robots.txt
- `search.fix.robots-unreachable`
  EN: Make /robots.txt answer 200 or 404; a server error bars crawlers.
  AR: اجعل /robots.txt يردّ بالرمز 200 أو 404؛ خطأ الخادم يمنع الزواحف.
- `search.title.robots-missing`
  EN: No robots.txt
  AR: لا يوجد ملف robots.txt
- `search.fix.robots-missing`
  EN: Add a robots.txt that names the sitemap.
  AR: أضف ملف robots.txt يذكر خريطة الموقع.
- `search.title.sitemap-missing`
  EN: No sitemap found
  AR: لم نجد خريطة للموقع
- `search.fix.sitemap-missing`
  EN: Publish /sitemap.xml and name it in robots.txt.
  AR: انشر /sitemap.xml واذكرها في robots.txt.
- `search.title.sitemap-problems`
  EN: The sitemap has faults
  AR: أخطاء في خريطة الموقع
- `search.fix.sitemap-problems`
  EN: Fix the entries named so the sitemap follows the protocol.
  AR: أصلح الإدخالات المذكورة لتتبع الخريطة البروتوكول.
- `search.title.sitemap-bad-urls`
  EN: Sitemap pages that fail or move
  AR: صفحات في الخريطة تفشل أو تنتقل
- `search.fix.sitemap-bad-urls`
  EN: List only live, final, indexable addresses in the sitemap.
  AR: اذكر في الخريطة العناوين الحيّة النهائية القابلة للفهرسة فقط.
- `search.title.title-missing`
  EN: Pages with no title
  AR: صفحات بلا عنوان
- `search.fix.title-missing`
  EN: Give every page a unique title that names what it is.
  AR: امنح كل صفحة عنوانًا فريدًا يسمّي ما هي.
- `search.title.title-length`
  EN: Titles too short or too long
  AR: عناوين قصيرة جدًا أو طويلة جدًا
- `search.fix.title-length`
  EN: Keep titles between about 20 and 65 characters.
  AR: اجعل العناوين بين 20 و65 حرفًا تقريبًا.
- `search.title.title-duplicate`
  EN: Pages that share a title
  AR: صفحات تتشارك العنوان نفسه
- `search.fix.title-duplicate`
  EN: Write a distinct title for each page.
  AR: اكتب عنوانًا مختلفًا لكل صفحة.
- `search.title.desc-missing`
  EN: Pages with no meta description
  AR: صفحات بلا وصف
- `search.fix.desc-missing`
  EN: Write a description of about 70 to 160 characters for each page.
  AR: اكتب وصفًا من 70 إلى 160 حرفًا تقريبًا لكل صفحة.
- `search.title.desc-length`
  EN: Descriptions too short or too long
  AR: أوصاف قصيرة جدًا أو طويلة جدًا
- `search.fix.desc-length`
  EN: Keep descriptions between about 70 and 160 characters.
  AR: اجعل الأوصاف بين 70 و160 حرفًا تقريبًا.
- `search.title.desc-duplicate`
  EN: Pages that share a description
  AR: صفحات تتشارك الوصف نفسه
- `search.fix.desc-duplicate`
  EN: Write a distinct description for each page.
  AR: اكتب وصفًا مختلفًا لكل صفحة.
- `search.title.h1-missing`
  EN: Pages with no h1
  AR: صفحات بلا عنوان رئيسي h1
- `search.fix.h1-missing`
  EN: Give each page one h1 that states its subject.
  AR: امنح كل صفحة h1 واحدًا يذكر موضوعها.
- `search.title.h1-multiple`
  EN: Pages with more than one h1
  AR: صفحات فيها أكثر من h1
- `search.fix.h1-multiple`
  EN: Keep one h1 per page; use h2 and below for the rest.
  AR: أبقِ h1 واحدًا في كل صفحة، واستخدم h2 وما دونه للباقي.
- `search.title.canonical-missing`
  EN: Pages with no canonical link
  AR: صفحات بلا رابط canonical
- `search.fix.canonical-missing`
  EN: Add a self-referencing canonical link to each page.
  AR: أضف رابط canonical يشير إلى الصفحة نفسها.
- `search.title.canonical-offsite`
  EN: Canonical points to another site
  AR: رابط canonical يشير إلى موقع آخر
- `search.fix.canonical-offsite`
  EN: Point the canonical at this site unless the page is a copy.
  AR: وجّه canonical إلى هذا الموقع إلا إذا كانت الصفحة نسخة.
- `search.title.canonical-elsewhere`
  EN: Canonical points to another page
  AR: رابط canonical يشير إلى صفحة أخرى
- `search.fix.canonical-elsewhere`
  EN: Check that each of these pages is meant to defer to its canonical.
  AR: تأكّد أن كل صفحة من هذه الصفحات يُقصد بها أن تُحيل إلى رابط canonical
  الخاص بها.
- `search.title.noindex-home`
  EN: The home page tells search engines to skip it
  AR: الصفحة الرئيسية تطلب من محركات البحث تجاهلها
- `search.fix.noindex-home`
  EN: Remove noindex from the home page.
  AR: احذف noindex من الصفحة الرئيسية.
- `search.title.noindex`
  EN: Pages that tell search engines to skip them
  AR: صفحات تطلب من محركات البحث تجاهلها
- `search.fix.noindex`
  EN: Remove noindex from pages that should be found.
  AR: احذف noindex من الصفحات التي يجب أن تُوجد في البحث.
- `search.title.no-structured-data`
  EN: No structured data on the home page
  AR: لا بيانات مهيكلة في الصفحة الرئيسية
- `search.fix.no-structured-data`
  EN: Add JSON-LD (Organization or LocalBusiness) to the home page.
  AR: أضف JSON-LD (Organization أو LocalBusiness) إلى الصفحة الرئيسية.
- `search.title.jsonld-invalid`
  EN: Structured data that does not parse
  AR: بيانات مهيكلة لا يمكن قراءتها
- `search.fix.jsonld-invalid`
  EN: Fix the JSON so the block can be read.
  AR: أصلح JSON ليصبح الجزء قابلًا للقراءة.
- `search.title.jsonld-issues`
  EN: Structured data missing required fields
  AR: بيانات مهيكلة ينقصها حقول مطلوبة
- `search.fix.jsonld-issues`
  EN: Add the fields named for each type.
  AR: أضف الحقول المذكورة لكل نوع.
- `search.title.hreflang-missing`
  EN: Arabic and English pages not tied
  AR: صفحات عربية وإنجليزية غير مرتبطة
- `search.fix.hreflang-missing`
  EN: Add hreflang links between each English page and its Arabic twin.
  AR: أضف روابط hreflang بين كل صفحة إنجليزية ونظيرتها العربية.
- `search.title.hreflang-faults`
  EN: hreflang links with faults
  AR: روابط hreflang فيها أخطاء
- `search.fix.hreflang-faults`
  EN: Each version must list itself and all others, with full addresses.
  AR: يجب أن تذكر كل نسخة نفسها وكل النسخ الأخرى بعناوين كاملة.
- `search.title.hreflang-no-return`
  EN: hreflang with no link back
  AR: ‏hreflang بلا رابط عودة
- `search.fix.hreflang-no-return`
  EN: Make each language version link back to the page that links to it.
  AR: إذا ربطت صفحةٌ بنسخة لغوية، فاجعل تلك النسخة تربط بها أيضًا.
- `search.title.hreflang-language-code`
  EN: hreflang codes that are wrong
  AR: رموز hreflang خاطئة
- `search.fix.hreflang-language-code`
  EN: Use a two-letter language, then an optional region: en, ar-AE.
  AR: استخدم حرفين للغة ثم منطقة اختيارية: en أو ar-AE.
- `search.title.hreflang-no-x-default`
  EN: English and Arabic with no x-default
  AR: عربي وإنجليزي بلا x-default
- `search.fix.hreflang-no-x-default`
  EN: Add an x-default alternate naming the page for everyone else.
  AR: أضف x-default يسمّي الصفحة المخصصة لبقية الزوار.
- `search.title.hreflang-lang-mismatch`
  EN: hreflang says one language, the page another
  AR: ‏hreflang يذكر لغة والصفحة بلغة أخرى
- `search.fix.hreflang-lang-mismatch`
  EN: Make the html lang match the hreflang code.
  AR: اجعل lang في html يطابق رمز hreflang.
- `search.title.viewport-missing`
  EN: Pages with no viewport meta
  AR: صفحات بلا وسم viewport
- `search.fix.viewport-missing`
  EN: Add <meta name="viewport" content="width=device-width,
  initial-scale=1">.
  AR: أضف وسم meta باسم viewport وقيمة content فيه width=device-width ثم فاصلة
  ثم initial-scale=1.
- `search.title.lang-missing`
  EN: Pages with no lang on the html element
  AR: صفحات بلا lang في عنصر html
- `search.fix.lang-missing`
  EN: Set lang on html (en or ar) on every page.
  AR: اضبط lang في html (en أو ar) في كل صفحة.
- `search.title.mixed-content-active`
  EN: Scripts or styles loaded over http
  AR: سكربتات أو أنماط تُحمَّل عبر http
- `search.fix.mixed-content-active`
  EN: Load every script, style and frame over https.
  AR: حمّل كل سكربت وملف أنماط وإطار عبر https.
- `search.title.mixed-content`
  EN: Images or media loaded over http
  AR: صور أو وسائط تُحمَّل عبر http
- `search.fix.mixed-content`
  EN: Load every image and media file over https.
  AR: حمّل كل صورة وملف وسائط عبر https.
- `search.title.image-alt-missing`
  EN: Images with no alt attribute
  AR: صور بلا نص بديل
- `search.fix.image-alt-missing`
  EN: Describe each meaningful image; use alt="" for pure decoration.
  AR: صف كل صورة مهمة، واستخدم alt فارغًا للزينة فقط.
- `search.title.image-no-size`
  EN: Images with no width and height
  AR: صور بلا عرض وارتفاع
- `search.fix.image-no-size`
  EN: Set width and height so the page does not jump as images load.
  AR: حدّد العرض والارتفاع حتى لا تقفز الصفحة أثناء التحميل.
- `search.title.image-heavy`
  EN: Images over 300 KB
  AR: صور تتجاوز 300 KB
- `search.fix.image-heavy`
  EN: Resize and compress; serve WebP or AVIF.
  AR: صغّر الحجم واضغط، وقدّم WebP أو AVIF.
- `search.title.image-broken`
  EN: Images that do not load
  AR: صور لا تُحمَّل
- `search.fix.image-broken`
  EN: Fix or remove each image address.
  AR: أصلح عنوان كل صورة أو احذفها.
- `search.title.no-contact-route`
  EN: No way to get in touch on home
  AR: لا طريقة للتواصل في الصفحة الرئيسية
- `search.fix.no-contact-route`
  EN: Put a phone number, WhatsApp link, email or form on the home page.
  AR: ضع رقم هاتف أو رابط WhatsApp أو بريدًا أو نموذجًا في الصفحة الرئيسية.
- `search.title.lcp-slow`
  EN: Slow Largest Contentful Paint on a phone
  AR: أكبر عنصر يظهر ببطء على الهاتف
- `search.fix.lcp-slow`
  EN: Find what is largest above the fold and make it load first.
  AR: اعرف أكبر عنصر فوق الطيّة واجعله يُحمَّل أولًا.
- `search.title.cls-high`
  EN: Layout shifts while loading
  AR: اهتزاز في التخطيط أثناء التحميل
- `search.fix.cls-high`
  EN: Reserve space for images, fonts and banners before they load.
  AR: احجز مساحة للصور والخطوط واللافتات قبل تحميلها.
- `search.title.inp-slow`
  EN: Slow response to taps and clicks
  AR: بطء الاستجابة للمس والنقر
- `search.fix.inp-slow`
  EN: Break up long scripts; defer what is not needed at first paint.
  AR: قسّم السكربتات الطويلة وأجّل ما لا يلزم عند أول عرض.
- `search.title.page-heavy`
  EN: Heavy pages
  AR: صفحات ثقيلة
- `search.fix.page-heavy`
  EN: Cut what is loaded: images, scripts, fonts and video.
  AR: قلّل ما يُحمَّل: الصور والسكربتات والخطوط والفيديو.
- `search.title.fps-low`
  EN: Choppy scrolling
  AR: تمرير متقطع
- `search.fix.fps-low`
  EN: Look for heavy effects and large paints (software rendering here).
  AR: ابحث عن مؤثرات ثقيلة ومساحات رسم كبيرة (القياس هنا بالرسم البرمجي).
- `search.title.console-errors`
  EN: Script errors in the console
  AR: أخطاء سكربت في وحدة التحكم
- `search.fix.console-errors`
  EN: Fix the errors named.
  AR: أصلح الأخطاء المذكورة.
- `search.title.phone-overflow`
  EN: The phone page scrolls sideways
  AR: يمكن تمرير صفحة الهاتف أفقيًا
- `search.fix.phone-overflow`
  EN: Find the element wider than the screen and constrain it.
  AR: ابحث عن العنصر الأعرض من الشاشة وقيّده.
- `search.title.browser-failed`
  EN: A page could not be measured
  AR: تعذّر قياس صفحة
- `search.fix.browser-failed`
  EN: Check the page loads for a visitor with scripts on.
  AR: تأكد أن الصفحة تُحمَّل للزائر مع تشغيل السكربتات.
- `search.title.arabic-missing`
  EN: No Arabic pages found
  AR: لا صفحات عربية
- `search.fix.arabic-missing`
  EN: Plan Arabic pages for the main journeys; have a person write them.
  AR: خطّط لصفحات عربية للمسارات الرئيسية، ودع كاتبًا يكتبها.
- `search.title.arabic-unlinked`
  EN: Arabic pages exist but are not linked
  AR: صفحات عربية موجودة لكنها غير مرتبطة
- `search.fix.arabic-unlinked`
  EN: Add a visible language switch on every page to its twin.
  AR: أضف مبدّل لغة ظاهرًا في كل صفحة إلى نظيرتها.
- `search.title.arabic-lang`
  EN: Arabic pages not marked lang=ar
  AR: صفحات عربية بلا lang=ar
- `search.fix.arabic-lang`
  EN: Set lang="ar" on the html element of Arabic pages.
  AR: اضبط lang=ar في عنصر html للصفحات العربية.
- `search.title.arabic-dir`
  EN: Arabic pages not set to right to left
  AR: صفحات عربية ليست من اليمين إلى اليسار
- `search.fix.arabic-dir`
  EN: Set dir="rtl" on the html element of Arabic pages.
  AR: اضبط dir=rtl في عنصر html للصفحات العربية.
- `search.title.arabic-mirror`
  EN: Arabic layout does not look mirrored
  AR: التخطيط العربي لا يبدو معكوسًا
- `search.fix.arabic-mirror`
  EN: Check the layout in right-to-left; fix elements that stay left.
  AR: افحص التخطيط من اليمين إلى اليسار، وأصلح العناصر التي بقيت على اليسار.
- `search.title.arabic-digits`
  EN: Arabic pages mix two kinds of digits
  AR: صفحات عربية تخلط نوعين من الأرقام
- `search.fix.arabic-digits`
  EN: Choose one digit style for the Arabic pages and apply it throughout.
  AR: اختر نمط أرقام واحدًا للصفحات العربية وطبّقه في كل مكان.
- `search.title.arabic-unread`
  EN: The Arabic has not been read by a machine reader
  AR: لم يقرأ قارئ آلي النص العربي
- `search.fix.arabic-unread`
  EN: Run the Arabic check and the reader panel over these pages.
  AR: شغّل فحص العربية ولجنة القراءة على هذه الصفحات.
- `search.title.ai-robots-unreachable`
  EN: robots.txt cannot be read, so smart-search crawlers stay out
  AR: تعذّرت قراءة robots.txt فتبقى زواحف البحث الذكية خارج الموقع
- `search.fix.ai-robots-unreachable`
  EN: Make /robots.txt answer 200 or 404 so answer engines may read the site.
  AR: اجعل /robots.txt يردّ بالرمز 200 أو 404 لتتمكّن محرّكات الإجابة من قراءة
  الموقع.
- `search.title.ai-crawler-blocked`
  EN: A smart-search crawler is blocked
  AR: زاحف بحث ذكي محجوب
- `search.fix.ai-crawler-blocked`
  EN: Let the crawlers that fetch pages for answers read the public pages.
  AR: اسمح للزواحف التي تجلب الصفحات للإجابات بقراءة الصفحات العامة.
- `search.title.ai-crawler-partly`
  EN: A smart-search crawler is blocked on some pages
  AR: زاحف بحث ذكي محجوب عن بعض الصفحات
- `search.fix.ai-crawler-partly`
  EN: Open the pages that should be quoted to the crawlers that fetch for
  answers.
  AR: افتح الصفحات التي يجب الاقتباس منها أمام الزواحف التي تجلب للإجابات.
- `search.title.ai-h1`
  EN: Pages without exactly one h1
  AR: صفحات بلا h1 أو بأكثر من h1 واحد
- `search.fix.ai-h1`
  EN: Give each page one h1 that says what the page is about.
  AR: امنح كل صفحة h1 واحدًا يقول ما موضوعها.
- `search.title.ai-thin-html`
  EN: Pages with very little text in the served HTML
  AR: صفحات فيها نص قليل جدًا في HTML المُقدَّم
- `search.fix.ai-thin-html`
  EN: Put the main text in the HTML itself, not only in scripts.
  AR: ضع النص الأساسي في HTML نفسه لا في السكربتات فقط.
- `search.title.ai-answer-first`
  EN: The first paragraph is too long to quote
  AR: الفقرة الأولى أطول من أن تُقتبس
- `search.fix.ai-answer-first`
  EN: Open with a short direct answer of under 70 words.
  AR: ابدأ بجواب مباشر قصير أقل من 70 كلمة.
- `search.title.ai-no-list`
  EN: No list or table on the page
  AR: لا قائمة ولا جدول في الصفحة
- `search.fix.ai-no-list`
  EN: Set facts in a list or a table so they are easy to lift.
  AR: اعرض الحقائق في قائمة أو جدول ليسهل اقتباسها.
- `search.title.ai-lang`
  EN: No language set on the page
  AR: لم تُحدَّد لغة الصفحة
- `search.fix.ai-lang`
  EN: Set lang on the html element (en or ar).
  AR: اضبط lang في عنصر html (en أو ar).
- `search.title.ai-dir`
  EN: An Arabic page without right to left
  AR: صفحة عربية ليست من اليمين إلى اليسار
- `search.fix.ai-dir`
  EN: Set dir=rtl on the html element of Arabic pages.
  AR: اضبط dir=rtl في عنصر html للصفحات العربية.
- `search.title.ai-no-jsonld`
  EN: The business is not stated in structured data
  AR: النشاط غير مذكور في بيانات مهيكلة
- `search.fix.ai-no-jsonld`
  EN: Add JSON-LD that names the business, its address and its services.
  AR: أضف JSON-LD يذكر النشاط وعنوانه وخدماته.
- `search.title.ai-canonical`
  EN: No canonical link on the page
  AR: لا رابط canonical في الصفحة
- `search.fix.ai-canonical`
  EN: Add a canonical link to each page.
  AR: أضف رابط canonical إلى كل صفحة.
- `search.title.ai-no-date`
  EN: No date on the page
  AR: لا تاريخ في الصفحة
- `search.fix.ai-no-date`
  EN: Show and mark up the date a page was last changed.
  AR: أظهر تاريخ آخر تعديل للصفحة، وأضِفه إلى البيانات المهيكلة.
- `search.sec.technical`
  EN: Technical health
  AR: سلامة الموقع التقنية
- `search.sec.onpage`
  EN: On-page search
  AR: البحث داخل الصفحات
- `search.sec.local`
  EN: Local search in the UAE (English and Arabic)
  AR: البحث المحلي في الإمارات (بالإنجليزية والعربية)
- `search.sec.geo`
  EN: Visibility in smart answer engines
  AR: الظهور في محركات الإجابة الذكية
- `search.level.high`
  EN: High
  AR: مرتفع
- `search.level.medium`
  EN: Medium
  AR: متوسط
- `search.level.low`
  EN: Low
  AR: منخفض
- `search.owner.seo-specialist`
  EN: Search specialist
  AR: أخصائي البحث
- `search.owner.web-developer`
  EN: Web developer
  AR: مطوّر الويب
- `search.owner.arabic-editor`
  EN: Arabic editor
  AR: محرّر العربية
- `search.set.title`
  EN: Your search and smart-answer visibility change set
  AR: مجموعة تغييرات البحث والظهور في الإجابات الذكية
- `search.set.lead`
  EN: Each change below is written for your site, ranked by impact, with where
  it was seen.
  AR: كل تغيير أدناه مكتوب لموقعك ومرتّب حسب الأثر، مع موضع ظهوره.
- `search.guide.title`
  EN: How to apply the changes
  AR: كيف تطبّق التغييرات
- `search.guide.intro`
  EN: We guide you; we do not host your site or sell domains. Give each change
  to whoever manages your site, in this order.
  AR: نحن نرشدك ولا نستضيف موقعك ولا نبيع النطاقات. أعطِ كل تغيير لمن يدير
  موقعك بهذا الترتيب.
- `search.guide.step`
  EN: Apply the change, then open the page to check it.
  AR: طبّق التغيير ثم افتح الصفحة للتأكد منه.
- `search.guide.verify`
  EN: When you are done, tell us in the chat and we read the site again.
  AR: عند الانتهاء أخبرنا في المحادثة ونقرأ الموقع من جديد.
- `search.report.title`
  EN: Search and smart-answer visibility report
  AR: تقرير البحث والظهور في الإجابات الذكية
- `search.pack.readme`
  EN: Everything in this pack, and how to use it.
  AR: كل ما في هذه الحزمة وكيف تستخدمها.
- `search.msg.brief`
  EN: Tell us about your site and what you want from search.
  AR: أخبرنا عن موقعك وما تريده من البحث.
- `search.msg.readback`
  EN: Read our summary of your brief and confirm it.
  AR: اقرأ ملخصنا لطلبك وأكّد صحته.
- `search.msg.payment`
  EN: Pay to start the audit of your site.
  AR: ادفع لنبدأ فحص موقعك.
- `search.msg.working`
  EN: We are reading your site and writing your changes.
  AR: نقرأ موقعك ونكتب تغييراتك.
- `search.msg.done`
  EN: Your changes and guide are ready in your pack.
  AR: تغييراتك ودليلك جاهزة في حزمتك.
- `search.msg.preview`
  EN: Your change set is ready to read. Sign in to see it, then approve it or
  send your comments. You have two revision rounds. If we hear nothing in
  {hours} hours, we approve it.
  AR: مجموعة التغييرات جاهزة للقراءة. سجّل الدخول لتراها، ثم اعتمدها أو أرسل
  ملاحظاتك. لك جولتا تعديل. إن لم نسمع منك خلال {hours} ساعة اعتمدناها.
- `search.msg.reminder`
  EN: A reminder: your change set is waiting for you. Sign in to approve it or
  send your comments. After {hours} hours of silence we approve it.
  AR: تذكير: مجموعة التغييرات بانتظارك. سجّل الدخول لاعتمادها أو أرسل
  ملاحظاتك. بعد {hours} ساعة من الصمت نعتمدها.
- `search.msg.silence`
  EN: We heard nothing in {hours} hours, so your change set is approved and
  your pack is being prepared.
  AR: لم نسمع منك خلال {hours} ساعة، فاعتُمدت مجموعة التغييرات ونُجهّز حزمتك.
- `search.msg.revising`
  EN: We are changing your change set as you asked. You will see it again to
  approve.
  AR: نعدّل مجموعة التغييرات كما طلبت. ستراها مرة أخرى لتعتمدها.
- `search.msg.revision-used`
  EN: Your two revision rounds are used. We would be glad to make you a new
  change set instead.
  AR: استُخدمت جولتا التعديل المشمولتان. يسعدنا أن نُعدّ لك مجموعة تغييرات
  جديدة.
- `search.msg.delivery`
  EN: Your pack is ready: the change set, the guide and the set-up steps for
  your domain and host, in English and Arabic.
  AR: حزمتك جاهزة: مجموعة التغييرات والدليل وخطوات الإعداد لنطاقك واستضافتك،
  بالإنجليزية والعربية.
- `search.form.title`
  EN: Set up your search work
  AR: إعداد عمل البحث
- `search.form.lead`
  EN: Tell us your site, your sector, where you serve and what you want. We
  check your site and write the fixes for your approval.
  AR: أخبرنا بموقعك وقطاعك والمناطق التي تخدمها وما تريده. نفحص موقعك ونكتب
  الإصلاحات لتوافق عليها.
- `search.form.site`
  EN: Your site address
  AR: عنوان موقعك
- `search.form.sector`
  EN: Your sector
  AR: قطاعك
- `search.form.areas`
  EN: Where you serve (up to five)
  AR: المناطق التي تخدمها (حتى خمس)
- `search.form.goals`
  EN: What you want (up to three)
  AR: ما تريده (حتى ثلاثة)
- `search.form.send`
  EN: Save
  AR: حفظ
- `search.form.done`
  EN: Saved
  AR: تم الحفظ
- `search.form.doneBody`
  EN: We have your choices. The site check starts once payment is received.
  AR: وصلتنا اختياراتك. يبدأ فحص الموقع فور استلام الدفعة.
- `search.form.price`
  EN: Your price
  AR: السعر
- `search.form.month`
  EN: a month, paid in advance
  AR: شهريًا، يُدفع مقدّمًا
- `search.form.pay`
  EN: Pay now
  AR: ادفع الآن
- `search.form.payWait`
  EN: You can pay once your brief is confirmed.
  AR: يمكنك الدفع بعد تأكيد الملخص.
- `search.form.none`
  EN: There is no search order to set up yet.
  AR: لا يوجد طلب بحث لإعداده بعد.
- `search.form.err.bad-site`
  EN: Give the address of your public site.
  AR: أدخل عنوان موقعك العام.
- `search.form.err.bad-sector`
  EN: Choose your sector.
  AR: اختر قطاعك.
- `search.form.err.no-area`
  EN: Choose at least one area.
  AR: اختر منطقة واحدة على الأقل.
- `search.form.err.bad-area`
  EN: Choose up to five of the areas offered.
  AR: اختر حتى خمس مناطق من المناطق المعروضة.
- `search.form.err.no-goal`
  EN: Choose at least one goal.
  AR: اختر هدفًا واحدًا على الأقل.
- `search.form.err.bad-goal`
  EN: Choose up to three of the goals offered.
  AR: اختر حتى ثلاثة أهداف من الأهداف المعروضة.
- `search.form.err.already-filed`
  EN: This order is already set up.
  AR: تم إعداد هذا الطلب من قبل.
- `search.form.err.too-many`
  EN: Too many tries. Please wait a little.
  AR: محاولات كثيرة. يرجى الانتظار قليلًا.
- `search.form.err.other`
  EN: This could not be saved. Please try again.
  AR: تعذّر الحفظ. يرجى المحاولة مرة أخرى.
- `search.form.sector.food`
  EN: Food and drink
  AR: الأغذية والمشروبات
- `search.form.sector.retail`
  EN: Retail and online shops
  AR: التجزئة والمتاجر الإلكترونية
- `search.form.sector.health`
  EN: Health and clinics
  AR: الصحة والعيادات
- `search.form.sector.beauty`
  EN: Beauty and wellness
  AR: التجميل والعافية
- `search.form.sector.property`
  EN: Property
  AR: العقارات
- `search.form.sector.education`
  EN: Education
  AR: التعليم
- `search.form.sector.hospitality`
  EN: Hotels and tourism
  AR: الفنادق والسياحة
- `search.form.sector.automotive`
  EN: Cars and workshops
  AR: السيارات والورش
- `search.form.sector.professional`
  EN: Professional services
  AR: الخدمات المهنية
- `search.form.sector.trades`
  EN: Home and trade services
  AR: خدمات المنازل والحِرَف
- `search.form.sector.technology`
  EN: Technology
  AR: التقنية
- `search.form.sector.other`
  EN: Something else
  AR: نشاط آخر
- `search.form.area.dubai`
  EN: Dubai
  AR: دبي
- `search.form.area.abu-dhabi`
  EN: Abu Dhabi
  AR: أبوظبي
- `search.form.area.sharjah`
  EN: Sharjah
  AR: الشارقة
- `search.form.area.ajman`
  EN: Ajman
  AR: عجمان
- `search.form.area.umm-al-quwain`
  EN: Umm Al Quwain
  AR: أم القيوين
- `search.form.area.ras-al-khaimah`
  EN: Ras Al Khaimah
  AR: رأس الخيمة
- `search.form.area.fujairah`
  EN: Fujairah
  AR: الفجيرة
- `search.form.area.al-ain`
  EN: Al Ain
  AR: العين
- `search.form.area.dubai-marina`
  EN: Dubai Marina
  AR: مرسى دبي
- `search.form.area.downtown-dubai`
  EN: Downtown Dubai
  AR: وسط مدينة دبي
- `search.form.area.business-bay`
  EN: Business Bay
  AR: الخليج التجاري
- `search.form.area.jumeirah`
  EN: Jumeirah
  AR: جميرا
- `search.form.area.yas-island`
  EN: Yas Island
  AR: جزيرة ياس
- `search.form.goal.calls`
  EN: More phone calls
  AR: مكالمات أكثر
- `search.form.goal.enquiries`
  EN: More enquiries
  AR: استفسارات أكثر
- `search.form.goal.bookings`
  EN: More bookings
  AR: حجوزات أكثر
- `search.form.goal.orders`
  EN: More online orders
  AR: طلبات أكثر عبر الإنترنت
- `search.form.goal.footfall`
  EN: More visitors to my shop
  AR: زوار أكثر لمتجري
- `search.form.goal.ai-answers`
  EN: Be named in smart assistant answers
  AR: أن يُذكر نشاطي في إجابات المساعد الذكي
- `search.pages.title`
  EN: Pages to write
  AR: صفحات للكتابة
- `search.pages.lead`
  EN: New pages your site needs for the sector, areas and goals you gave us.
  AR: صفحات جديدة يحتاجها موقعك بحسب القطاع والمناطق والأهداف التي ذكرتها لنا.
- `search.pages.area.title`
  EN: {sector} in {area}
  AR: {sector} في {area}
- `search.pages.area.fix`
  EN: Write one page for customers in {area}. Say what you offer, the
  districts you reach, your address or service area and your opening hours, in
  English and Arabic.
  AR: اكتب صفحة واحدة للعملاء في {area}. اذكر ما تقدمه والأحياء التي تصل إليها
  وعنوانك أو نطاق خدمتك وساعات عملك، بالإنجليزية والعربية.
- `search.pages.goal.calls.title`
  EN: A page that gets the phone ringing
  AR: صفحة تدفع الزائر إلى الاتصال بك
- `search.pages.goal.calls.fix`
  EN: Put your phone number, a call button and your opening hours at the top,
  with the three questions callers ask first.
  AR: ضع رقم هاتفك وزر الاتصال وساعات عملك في أعلى الصفحة، مع الأسئلة الثلاثة
  التي يسألها المتصلون أولًا.
- `search.pages.goal.enquiries.title`
  EN: A page that brings enquiries
  AR: صفحة تجلب الاستفسارات
- `search.pages.goal.enquiries.fix`
  EN: Add a short enquiry form that says when you reply, and answer the
  questions people ask before they write.
  AR: أضف نموذج استفسار قصيرًا يذكر موعد ردّك، وأجب عن الأسئلة التي يطرحها
  الناس قبل أن يكتبوا لك.
- `search.pages.goal.bookings.title`
  EN: A page that takes bookings
  AR: صفحة تستقبل الحجوزات
- `search.pages.goal.bookings.fix`
  EN: Show your services, their prices and the free times, with one clear
  button to book.
  AR: اعرض خدماتك وأسعارها والأوقات المتاحة، مع زر واضح واحد للحجز.
- `search.pages.goal.orders.title`
  EN: A page that takes orders
  AR: صفحة تستقبل الطلبات
- `search.pages.goal.orders.fix`
  EN: Show what can be ordered, its price, your delivery areas and times, with
  one clear button to order.
  AR: اعرض ما يمكن طلبه وسعره ومناطق التوصيل وأوقاته، مع زر واضح واحد للطلب.
- `search.pages.goal.footfall.title`
  EN: A page that brings people to your shop
  AR: صفحة تجلب الزوار إلى متجرك
- `search.pages.goal.footfall.fix`
  EN: Show your address, a map, your opening hours, where to park and the
  nearest landmark.
  AR: اعرض عنوانك وخريطة توضّح مكانك وساعات عملك وأماكن الوقوف وأقرب معلم.
- `search.pages.goal.ai-answers.title`
  EN: A questions and answers page
  AR: صفحة أسئلة وأجوبة
- `search.pages.goal.ai-answers.fix`
  EN: Answer the ten questions customers ask most. Start each answer with a
  plain sentence that a smart assistant can quote, and name your business in
  it.
  AR: أجب عن الأسئلة العشرة التي يطرحها العملاء أكثر من غيرها. ابدأ كل جواب
  بجملة واضحة يستطيع المساعد الذكي اقتباسها، واذكر اسم نشاطك فيها.
- `search.report.gsc.read`
  EN: Google Search Console, {from} to {to}: {clicks} clicks, {impressions}
  impressions, average position {position}.
  AR: ‏Google Search Console، من {from} إلى {to}: النقرات {clicks}، ومرات
  الظهور {impressions}، ومتوسط الترتيب {position}.
- `search.report.gsc.empty`
  EN: Google Search Console, {from} to {to}: your site has not shown in any
  search yet.
  AR: ‏Google Search Console، من {from} إلى {to}: لم يظهر موقعك في أي بحث بعد.
- `search.report.gsc.none`
  EN: Google Search Console is not connected, so there are no clicks,
  impressions or positions to show. Connect it in your account and next
  month's report will include them.
  AR: ‏Google Search Console غير مربوط بحسابك، لذلك لا توجد نقرات أو ظهور أو
  ترتيب لعرضها. اربطه من حسابك وسيتضمنها تقرير الشهر القادم.
- `search.report.gsc.failed`
  EN: Google Search Console is connected but could not be read this month, so
  no figures are shown. We will try again next month.
  AR: ‏Google Search Console مربوط لكن تعذّرت قراءته هذا الشهر، لذلك لا نعرض
  أي أرقام. سنحاول مرة أخرى الشهر القادم.
- `search.report.ai.line`
  EN: We put {asked} of your agreed questions to a smart assistant; it named
  your business in {named}.
  AR: طرحنا {asked} من أسئلتك المتفق عليها على مساعد ذكي، وذكر نشاطك في
  {named} منها.
- `search.report.ai.none`
  EN: No smart assistant check was made this month.
  AR: لم يُجرَ فحص لإجابات المساعد الذكي هذا الشهر.
- `search.report.ai.failed`
  EN: The smart assistant check could not be made this month, so no result is
  shown.
  AR: تعذّر إجراء فحص إجابات المساعد الذكي هذا الشهر، لذلك لا نعرض نتيجة.

### logo (26 lines, gated)

- `logo.msg.concept`
  EN: Logo concept {n} is ready to look at. Open it to pick it, or tell us
  what you would change.
  AR: مفهوم الشعار {n} جاهز للاطّلاع. افتحه لاختياره أو أخبرنا بما تودّ
  تغييره.
- `logo.msg.card`
  EN: Business card draft {n} is ready to look at. Open it to approve it or
  tell us what to change.
  AR: مسوّدة بطاقة العمل {n} جاهزة للاطّلاع. افتحها لاعتمادها أو أخبرنا بما
  نغيّره.
- `logo.msg.reminder`
  EN: Your logo kit is waiting for you. Open it to approve it or tell us what
  to change. If we hear nothing, we will treat it as approved at the
  {hours}-hour mark.
  AR: حقيبة شعارك بانتظارك. افتحها لاعتمادها أو أخبرنا بما نغيّره. إن لم نسمع
  منك شيئًا فسنعدّها معتمدة عند بلوغ {hours} ساعة.
- `logo.msg.reminder-regulated`
  EN: Your logo kit is waiting for you. Open it to approve it or tell us what
  to change. We will not treat silence as approval: your kit waits for your
  answer.
  AR: حقيبة شعارك بانتظارك. افتحها لاعتمادها أو أخبرنا بما نغيّره. لن نعدّ
  سكوتك موافقة: حقيبتك تنتظر جوابك.
- `logo.msg.silence`
  EN: We heard nothing for {hours} hours, so we have treated your logo kit as
  approved and will deliver it now.
  AR: لم نسمع منك شيئًا طوال {hours} ساعة، فعددنا حقيبة شعارك معتمدة وسنسلّمها
  الآن.
- `logo.msg.revising`
  EN: We are making the change you asked for. You will get the new version to
  look at.
  AR: نعمل الآن على التعديل الذي طلبته، وسنرسل لك النسخة الجديدة لتطّلع عليها.
- `logo.msg.revision-used`
  EN: Your two revision rounds for this piece are used. Another change would
  be a new piece: tell us if you want one.
  AR: استُخدمت جولتا التعديل لهذه القطعة. أي تعديل آخر يُعدّ قطعة جديدة:
  أخبرنا إن رغبت بها.
- `logo.msg.pick-locked`
  EN: You can change your pick for {minutes} minutes. After that it is locked
  and we start on your kit.
  AR: يمكنك تغيير اختيارك خلال {minutes} دقائق. بعدها يُقفل الاختيار ونبدأ
  العمل على حقيبتك.
- `logo.msg.working`
  EN: We are now working on {what}. Expect it by {by}.
  AR: نعمل الآن على {what}. توقّع أن يصلك ذلك بحلول {by}.
- `logo.msg.needs-you`
  EN: Your turn: please {step}. We carry on within a day of your reply, and
  expect to finish by {by}.
  AR: دورك الآن: يرجى {step}. نواصل العمل خلال يوم من ردّك ونتوقع الانتهاء
  بحلول {by}.
- `logo.msg.finished`
  EN: Your logo kit is complete. Thank you for working with us.
  AR: حقيبة شعارك مكتملة. شكرًا لتعاملك معنا.
- `logo.ask.default`
  EN: take the next step
  AR: اتخاذ الخطوة التالية
- `logo.ask.intake`
  EN: tell us about your business in the short chat
  AR: إخبارنا عن نشاطك في المحادثة القصيرة
- `logo.ask.brief-confirm`
  EN: read your brief and confirm it
  AR: قراءة ملخص طلبك وتأكيده
- `logo.ask.payment`
  EN: pay in full, so the design work can start
  AR: الدفع كاملًا ليبدأ العمل على التصميم
- `logo.ask.pick`
  EN: choose the logo concept you like best
  AR: اختيار مفهوم الشعار الذي يعجبك أكثر
- `logo.ask.review`
  EN: approve your logo kit, or tell us what to change
  AR: اعتماد حقيبة شعارك أو إخبارنا بما نغيّره
- `logo.auto.default`
  EN: your logo kit
  AR: حقيبة شعارك
- `logo.auto.routes`
  EN: your logo concepts
  AR: مفاهيم شعارك
- `logo.auto.routes-more`
  EN: five more logo concepts
  AR: خمسة مفاهيم إضافية للشعار
- `logo.auto.adjust`
  EN: the change to the concept you chose
  AR: تعديل المفهوم الذي اخترته
- `logo.auto.revise`
  EN: the change you asked for
  AR: التعديل الذي طلبته
- `logo.auto.fix`
  EN: the correction to your details
  AR: تصحيح بياناتك
- `logo.auto.kit-gates`
  EN: the checks on your kit
  AR: فحوصات حقيبتك
- `logo.auto.approval`
  EN: the final check of your kit
  AR: الفحص الأخير لحقيبتك
- `logo.auto.delivery`
  EN: the zip with your guides
  AR: الملف المضغوط الذي يضم أدلتك

### ads (2 lines, gated)

- `ads.figures.first`
  EN: Your ads have spent AED {spent} of the AED {total} you approved
  ({pct}%), over {days} days. They pause by themselves at that amount; nothing
  goes beyond it. These are the figures the platforms report.
  AR: صُرف حتى الآن {spent} درهمًا ({pct}%) من الميزانية التي وافقتم عليها،
  وقدرها {total} درهمًا، خلال {days} أيام. تتوقف الحملات تلقائيًا عند هذا
  المبلغ ولا يُصرف شيء فوقه. الأرقام أعلاه كما تعلنها المنصات.
- `ads.figures.week`
  EN: Your weekly ads figures: AED {week} spent in the last {span} days, AED
  {spent} of the AED {total} you approved in all ({pct}%). They pause by
  themselves at that amount; nothing goes beyond it. These are the figures the
  platforms report.
  AR: أرقام إعلاناتكم الأسبوعية: صُرف {week} درهمًا في آخر {span} أيام،
  و{spent} درهمًا ({pct}%) من الميزانية التي وافقتم عليها، وقدرها {total}
  درهمًا إجمالًا. تتوقف الحملات تلقائيًا عند هذا المبلغ ولا يُصرف شيء فوقه.
  الأرقام أعلاه كما تعلنها المنصات.

### micro (35 lines, waiting)

- `micro.style`
  EN: Style
  AR: النمط
- `micro.maximumLength`
  EN: Maximum length
  AR: الحد الأقصى للطول
- `micro.showCounter`
  EN: Show counter
  AR: إظهار العدّاد
- `micro.layout`
  EN: Layout
  AR: التخطيط
- `micro.speedMs`
  EN: Speed (ms)
  AR: السرعة (مللي ثانية)
- `micro.placement`
  EN: Placement
  AR: الموضع
- `micro.delayMs`
  EN: Delay (ms)
  AR: التأخير (مللي ثانية)
- `micro.pagesBesideCurrent`
  EN: Pages beside current
  AR: الصفحات المجاورة
- `micro.showFirstAndLast`
  EN: Show first and last
  AR: إظهار الأولى والأخيرة
- `micro.separator`
  EN: Separator
  AR: الفاصل
- `micro.itemsBeforeCollapsing`
  EN: Items before collapsing
  AR: العناصر قبل الطيّ
- `micro.allowSeveralOpen`
  EN: Allow several open
  AR: السماح بفتح أكثر من عنصر
- `micro.firstItemOpen`
  EN: First item open
  AR: العنصر الأول مفتوح
- `micro.width`
  EN: Width
  AR: العرض
- `micro.closeOnBackdropClick`
  EN: Close on backdrop click
  AR: الإغلاق بالنقر على الخلفية
- `micro.size`
  EN: Size
  AR: الحجم
- `micro.showOnOff`
  EN: Show On / Off
  AR: إظهار مفعّل / متوقف
- `micro.cornerRadius`
  EN: Corner radius
  AR: استدارة الزوايا
- `micro.mixedState`
  EN: Mixed state
  AR: حالة مختلطة
- `micro.minimum`
  EN: Minimum
  AR: الحد الأدنى
- `micro.maximum`
  EN: Maximum
  AR: الحد الأقصى
- `micro.step`
  EN: Step
  AR: الخطوة
- `micro.handleSize`
  EN: Handle size
  AR: حجم المقبض
- `micro.showValue`
  EN: Show value
  AR: إظهار القيمة
- `micro.switch`
  EN: Switch
  AR: مفتاح تبديل
- `micro.checkbox`
  EN: Checkbox
  AR: خانة اختيار
- `micro.range`
  EN: Range
  AR: شريط مدى
- `micro.stepper`
  EN: Stepper
  AR: عدّاد
- `micro.tooltip`
  EN: Tooltip
  AR: تلميح
- `micro.input`
  EN: Input
  AR: حقل إدخال
- `micro.selector`
  EN: Selector
  AR: محدّد
- `micro.pagination`
  EN: Pagination
  AR: ترقيم الصفحات
- `micro.breadcrumb`
  EN: Breadcrumb
  AR: مسار التنقل
- `micro.accordion`
  EN: Accordion
  AR: أكورديون
- `micro.modal`
  EN: Modal
  AR: نافذة منبثقة

### motion (19 lines, waiting)

- `motion.dotsLoader`
  EN: Dots loader
  AR: مؤشر النقاط
- `motion.barLoader`
  EN: Bar loader
  AR: مؤشر الشريط
- `motion.ringLoader`
  EN: Ring loader
  AR: مؤشر الحلقة
- `motion.thinkingState`
  EN: Thinking state
  AR: حالة التفكير
- `motion.assistantPill`
  EN: Assistant pill
  AR: زر المساعد
- `motion.orb`
  EN: Orb
  AR: كرة متوهجة
- `motion.glowCard`
  EN: Glow card
  AR: بطاقة متوهجة
- `motion.animatedChartBars`
  EN: Animated chart bars
  AR: أعمدة بيانية متحركة
- `motion.loading`
  EN: Loading
  AR: جارٍ التحميل
- `motion.thinking`
  EN: Thinking
  AR: جارٍ التفكير
- `motion.askTheAssistant`
  EN: Ask the assistant
  AR: اسأل المساعد
- `motion.weeklyReport`
  EN: Weekly report
  AR: تقرير الأسبوع
- `motion.campaignsLive`
  EN: 3 campaigns live
  AR: ٣ حملات نشطة
- `motion.enquiries`
  EN: Enquiries
  AR: الاستفسارات
- `motion.day.sat`
  EN: Sat
  AR: السبت
- `motion.day.sun`
  EN: Sun
  AR: الأحد
- `motion.day.mon`
  EN: Mon
  AR: الإثنين
- `motion.day.tue`
  EN: Tue
  AR: الثلاثاء
- `motion.day.wed`
  EN: Wed
  AR: الأربعاء

### micro-words (13 lines, waiting)

- `micro-words.on`
  EN: On
  AR: مفعّل
- `micro-words.off`
  EN: Off
  AR: متوقف
- `micro-words.close`
  EN: Close
  AR: إغلاق
- `micro-words.previous`
  EN: Previous page
  AR: الصفحة السابقة
- `micro-words.next`
  EN: Next page
  AR: الصفحة التالية
- `micro-words.page`
  EN: Page
  AR: صفحة
- `micro-words.increase`
  EN: Increase
  AR: زيادة
- `micro-words.decrease`
  EN: Decrease
  AR: إنقاص
- `micro-words.pagination`
  EN: Pagination
  AR: التنقل بين الصفحات
- `micro-words.breadcrumb`
  EN: Breadcrumb
  AR: مسار التنقل
- `micro-words.showPath`
  EN: Show full path
  AR: إظهار المسار كاملاً
- `micro-words.cancel`
  EN: Cancel
  AR: إلغاء
- `micro-words.confirm`
  EN: Confirm
  AR: تأكيد

### site-words (11 lines, gated)

- `site-words.ar-button`
  EN: View in your space
  AR: اعرضه في مساحتك
- `site-words.ar-hint`
  EN: Drag to turn the model
  AR: اسحب لتدوير النموذج
- `site-words.ar-loading`
  EN: Loading the 3D view
  AR: جارٍ تحميل العرض ثلاثي الأبعاد
- `site-words.ar-failed`
  EN: The 3D view could not load
  AR: تعذّر تحميل العرض ثلاثي الأبعاد
- `site-words.sound-on`
  EN: Sound on
  AR: الصوت يعمل
- `site-words.sound-off`
  EN: Sound off
  AR: الصوت متوقف
- `site-words.play-film`
  EN: Play film
  AR: تشغيل الفيلم
- `site-words.loader-busy`
  EN: Loading
  AR: جارٍ التحميل
- `site-words.loader-skip`
  EN: Skip
  AR: تخطّي
- `site-words.loader-done`
  EN: Loaded
  AR: اكتمل التحميل
- `site-words.percent-arabic`
  EN: %
  AR: ٪

### combo (4 lines, waiting)

- `combo.concept`
  EN: Your logo and your website share one idea. Choose the concept you like:
  it is used for both.
  AR: شعاركم وموقعكم يشتركان في فكرة واحدة. اختاروا المفهوم الذي يعجبكم:
  سنعتمده للإثنين.
- `combo.fixed`
  EN: Your concept is set: {headline}. Your logo and your website both follow
  it.
  AR: تم اعتماد مفهومكم: {headline}. شعاركم وموقعكم يتبعانه معاً.
- `combo.roundsUsedLogo`
  EN: The changes for your logo are used. Your website keeps its own changes.
  AR: انتهت تعديلات الشعار. الموقع يحتفظ بتعديلاته الخاصة.
- `combo.roundsUsedSite`
  EN: The changes for your website are used. Your logo keeps its own changes.
  AR: انتهت تعديلات الموقع. الشعار يحتفظ بتعديلاته الخاصة.

### platforms (8 lines, waiting)

- `platforms.meta`
  EN: Facebook and Instagram
  AR: Facebook وInstagram
- `platforms.tiktok`
  EN: TikTok
  AR: TikTok
- `platforms.google`
  EN: Google
  AR: Google
- `platforms.snapchat`
  EN: Snapchat
  AR: Snapchat
- `platforms.linkedin`
  EN: LinkedIn
  AR: LinkedIn
- `platforms.x`
  EN: X
  AR: X
- `platforms.ads`
  EN: your {name} ads
  AR: إعلانات {name}
- `platforms.adsAll`
  EN: your ads and pages
  AR: إعلاناتكم وصفحاتكم

### site-empty (2 lines, gated)

- `site-empty.blogNone`
  EN: There are no posts yet. New posts will appear here.
  AR: لا توجد مقالات بعد. ستظهر المقالات الجديدة هنا.
- `site-empty.cartNone`
  EN: Your cart is empty.
  AR: سلتك فارغة.

### handover (2 lines, waiting)

- `handover.originNeeded`
  EN: Your website is built and ready. Before we hand it over we need the web
  address (domain name) it will use, for example yourname.ae: it is written
  into the files that search engines read. Please add it on your order page
  and we will hand the site over straight after.
  AR: موقعك الإلكتروني جاهز. قبل أن نسلّمه نحتاج إلى عنوانه على الإنترنت (اسم
  النطاق)، مثل اسمك.ae، لأنه يُكتب في الملفات التي تقرأها محركات البحث. يُرجى
  إضافته في صفحة طلبك وسنسلّم الموقع بعد ذلك مباشرة.
- `handover.originInvalid`
  EN: The address "{domain}" does not look like a domain name (for example
  yourname.ae). Please correct it on your order page and we will hand the site
  over straight after.
  AR: العنوان "{domain}" لا يبدو اسم نطاق (مثل اسمك.ae). يُرجى تصحيحه في صفحة
  طلبك وسنسلّم الموقع بعد ذلك مباشرة.

### finish-controls (4 lines, gated)

- `finish-controls.exposure`
  EN: Brightness
  AR: السطوع
- `finish-controls.contrast`
  EN: Contrast
  AR: التباين
- `finish-controls.saturation`
  EN: Colour strength
  AR: قوة اللون
- `finish-controls.warmth`
  EN: Warmth
  AR: الدفء

### site-forms (13 lines, waiting)

- `site-forms.name`
  EN: Full name
  AR: الاسم
- `site-forms.email`
  EN: Email address
  AR: البريد الإلكتروني
- `site-forms.phone`
  EN: Phone number
  AR: رقم الهاتف
- `site-forms.message`
  EN: Your message
  AR: رسالتك
- `site-forms.send`
  EN: Send
  AR: إرسال
- `site-forms.trap`
  EN: Leave this empty
  AR: اتركه فارغًا
- `site-forms.consent`
  EN: I agree that {business} may use my name, email address and phone number
  to reply to this enquiry and follow it up. I can ask them to stop at any
  time.
  AR: أوافق على أن تستخدم {business} اسمي وبريدي الإلكتروني ورقم هاتفي للرد
  على هذا الاستفسار ومتابعته، ويمكنني أن أطلب منها التوقف عن ذلك في أي وقت.
- `site-forms.received`
  EN: Thank you. We have your message.
  AR: شكرًا لك. وصلتنا رسالتك.
- `site-forms.noConsent`
  EN: Please tick the box to agree before sending.
  AR: يرجى وضع علامة في المربع للموافقة قبل الإرسال.
- `site-forms.invalid`
  EN: Some details are missing or not valid. Please check them and send again.
  AR: بعض البيانات ناقصة أو غير صحيحة. يرجى مراجعتها ثم الإرسال مرة أخرى.
- `site-forms.spam`
  EN: We could not accept this message.
  AR: تعذّر قبول هذه الرسالة.
- `site-forms.held`
  EN: We could not pass your message on just now. Please send it again in a
  few minutes.
  AR: تعذّر إيصال رسالتك الآن. يرجى إرسالها مرة أخرى بعد دقائق.
- `site-forms.wrongForm`
  EN: This form is not available.
  AR: هذا النموذج غير متاح.

### site-booking (34 lines, waiting)

- `site-booking.sun`
  EN: Sunday
  AR: الأحد
- `site-booking.mon`
  EN: Monday
  AR: الاثنين
- `site-booking.tue`
  EN: Tuesday
  AR: الثلاثاء
- `site-booking.wed`
  EN: Wednesday
  AR: الأربعاء
- `site-booking.thu`
  EN: Thursday
  AR: الخميس
- `site-booking.fri`
  EN: Friday
  AR: الجمعة
- `site-booking.sat`
  EN: Saturday
  AR: السبت
- `site-booking.jan`
  EN: January
  AR: يناير
- `site-booking.feb`
  EN: February
  AR: فبراير
- `site-booking.mar`
  EN: March
  AR: مارس
- `site-booking.apr`
  EN: April
  AR: أبريل
- `site-booking.may`
  EN: May
  AR: مايو
- `site-booking.jun`
  EN: June
  AR: يونيو
- `site-booking.jul`
  EN: July
  AR: يوليو
- `site-booking.aug`
  EN: August
  AR: أغسطس
- `site-booking.sep`
  EN: September
  AR: سبتمبر
- `site-booking.oct`
  EN: October
  AR: أكتوبر
- `site-booking.nov`
  EN: November
  AR: نوفمبر
- `site-booking.dec`
  EN: December
  AR: ديسمبر
- `site-booking.when`
  EN: {day}, {span} UAE time (UTC+4)
  AR: {day}، {span} بتوقيت الإمارات (UTC+4)
- `site-booking.hello`
  EN: Hello {name},
  AR: أهلًا {name}،
- `site-booking.confirmedSubject`
  EN: Your booking is confirmed
  AR: تم تأكيد حجزك
- `site-booking.confirmedLead`
  EN: Your booking is confirmed for
  AR: تم تأكيد حجزك في يوم
- `site-booking.confirmedLinks`
  EN: Need a different time?
  AR: هل تحتاج إلى موعد آخر؟
- `site-booking.changedSubject`
  EN: Your booking has moved
  AR: تم نقل حجزك
- `site-booking.changedLead`
  EN: Your booking has moved to
  AR: تم نقل حجزك إلى يوم
- `site-booking.changedLinks`
  EN: Need another change?
  AR: هل تحتاج إلى تغيير آخر؟
- `site-booking.cancelledSubject`
  EN: Your booking is cancelled
  AR: تم إلغاء حجزك
- `site-booking.cancelledLead`
  EN: Your booking is cancelled. It was set for
  AR: تم إلغاء حجزك. كان الموعد يوم
- `site-booking.heldSubject`
  EN: We have your request
  AR: استلمنا طلبك
- `site-booking.heldLead`
  EN: We hold this time for you, and will confirm it shortly:
  AR: نحجز لك هذا الموعد وسنؤكده قريبًا:
- `site-booking.heldLinks`
  EN: You can already change or cancel it:
  AR: يمكنك تغيير الموعد أو إلغاؤه من الآن:
- `site-booking.change`
  EN: Change
  AR: تغيير الموعد
- `site-booking.cancel`
  EN: Cancel
  AR: إلغاء الموعد

### site-blog (1 line, gated)

- `site-blog.blog`
  EN: Blog
  AR: المدونة

### site-shop (18 lines, gated)

- `site-shop.add`
  EN: Add to cart
  AR: أضف إلى السلة
- `site-shop.total`
  EN: Total
  AR: المجموع
- `site-shop.name`
  EN: Full name
  AR: الاسم الكامل
- `site-shop.phone`
  EN: UAE mobile
  AR: رقم الجوال الإماراتي
- `site-shop.emirate`
  EN: Emirate
  AR: الإمارة
- `site-shop.address`
  EN: Delivery address
  AR: عنوان التوصيل
- `site-shop.pay`
  EN: Pay on the secure page
  AR: ادفع في الصفحة الآمنة
- `site-shop.refund`
  EN: Refund policy
  AR: سياسة الاسترداد
- `site-shop.delivery`
  EN: Delivery
  AR: التوصيل
- `site-shop.cart`
  EN: Your cart
  AR: سلتك
- `site-shop.aed`
  EN: AED
  AR: د.إ
- `site-shop.abu-dhabi`
  EN: Abu Dhabi
  AR: أبوظبي
- `site-shop.dubai`
  EN: Dubai
  AR: دبي
- `site-shop.sharjah`
  EN: Sharjah
  AR: الشارقة
- `site-shop.ajman`
  EN: Ajman
  AR: عجمان
- `site-shop.umm-al-quwain`
  EN: Umm Al Quwain
  AR: أم القيوين
- `site-shop.ras-al-khaimah`
  EN: Ras Al Khaimah
  AR: رأس الخيمة
- `site-shop.fujairah`
  EN: Fujairah
  AR: الفجيرة

### fx-globe (1 line, gated)

- `fx-globe.label`
  EN: Map of the UAE with pins and arcs between its emirates
  AR: خريطة الإمارات مع دبابيس وأقواس بين إماراتها

### fx-tactile (9 lines, waiting)

- `fx-tactile.digits`
  EN: 0123456789
  AR: ٠١٢٣٤٥٦٧٨٩
- `fx-tactile.holdHint`
  EN: Hold Enter or press and hold for {s} seconds
  AR: اضغط باستمرار مدة {s} ثوانٍ
- `fx-tactile.holdDone`
  EN: Confirmed
  AR: تم التأكيد
- `fx-tactile.holdCancel`
  EN: Cancelled, hold for longer
  AR: تم الإلغاء، اضغط مدة أطول
- `fx-tactile.slideHint`
  EN: Use the arrow keys to slide to the end
  AR: استخدم مفاتيح الأسهم للوصول إلى النهاية
- `fx-tactile.slideDone`
  EN: Confirmed
  AR: تم التأكيد
- `fx-tactile.switchOn`
  EN: On
  AR: مفعّل
- `fx-tactile.switchOff`
  EN: Off
  AR: متوقف
- `fx-tactile.scrubHint`
  EN: Drag, use the arrow keys, or type a number
  AR: اسحب أو استخدم مفاتيح الأسهم أو اكتب رقمًا

### fx-webcam (12 lines, gated)

- `fx-webcam.on`
  EN: Turn on camera
  AR: تشغيل الكاميرا
- `fx-webcam.off`
  EN: Turn off camera
  AR: إيقاف الكاميرا
- `fx-webcam.again`
  EN: Take another
  AR: التقاط صورة أخرى
- `fx-webcam.note`
  EN: Your picture stays on this device. Nothing is recorded or sent.
  AR: تبقى صورتك على جهازك. لا يتم تسجيل أي شيء أو إرساله.
- `fx-webcam.label`
  EN: Your camera picture drawn as a grid of squares
  AR: صورة الكاميرا مرسومة على شكل شبكة من المربعات
- `fx-webcam.stillLabel`
  EN: A sample picture drawn as a grid of squares
  AR: صورة نموذجية مرسومة على شكل شبكة من المربعات
- `fx-webcam.idle`
  EN: Showing a sample picture. The camera is off.
  AR: تظهر صورة نموذجية. الكاميرا متوقفة.
- `fx-webcam.asking`
  EN: Waiting for your answer in the browser...
  AR: في انتظار ردّك في المتصفح...
- `fx-webcam.live`
  EN: The camera is on.
  AR: الكاميرا قيد التشغيل.
- `fx-webcam.snapshot`
  EN: One picture taken. The camera is off.
  AR: تم التقاط صورة واحدة. الكاميرا متوقفة.
- `fx-webcam.denied`
  EN: The camera was not allowed. Showing a sample picture.
  AR: لم يتم السماح بالكاميرا. تظهر صورة نموذجية.
- `fx-webcam.unavailable`
  EN: No camera is available. Showing a sample picture.
  AR: لا توجد كاميرا متاحة. تظهر صورة نموذجية.

### consent (17 lines, gated)

- `consent.title`
  EN: Your choice about cookies
  AR: خيارك بشأن ملفات تعريف الارتباط
- `consent.description`
  EN: We use cookies the site needs to work. With your agreement we also
  measure visits and show relevant adverts. Nothing else runs until you
  choose.
  AR: نستخدم ملفات تعريف الارتباط اللازمة لعمل الموقع. وبموافقتك نقيس الزيارات
  ونعرض إعلانات مناسبة. لا يعمل شيء آخر حتى تختار.
- `consent.acceptAll`
  EN: Accept all
  AR: قبول الكل
- `consent.rejectAll`
  EN: Reject all
  AR: رفض الكل
- `consent.manage`
  EN: Manage choices
  AR: إدارة الخيارات
- `consent.prefsTitle`
  EN: Cookie choices
  AR: خيارات ملفات تعريف الارتباط
- `consent.save`
  EN: Save my choices
  AR: حفظ خياراتي
- `consent.close`
  EN: Close
  AR: إغلاق
- `consent.accept`
  EN: Accept all
  AR: قبول الكل
- `consent.necessary.title`
  EN: Needed for the site
  AR: ما يلزم لعمل الموقع
- `consent.necessary.description`
  EN: Keeps the site working and remembers this choice. Always on.
  AR: تُبقي الموقع يعمل وتحفظ هذا الاختيار. مفعّلة دائمًا.
- `consent.analytics.title`
  EN: Measuring visits
  AR: قياس الزيارات
- `consent.analytics.description`
  EN: Counts visits and pages so we can improve the site.
  AR: تحصي الزيارات والصفحات لنحسّن الموقع.
- `consent.marketing.title`
  EN: Adverts
  AR: الإعلانات
- `consent.marketing.description`
  EN: Lets us measure our adverts and show you relevant ones, including by
  sending sign-up and purchase events to advertising platforms.
  AR: تتيح لنا قياس إعلاناتنا وعرض إعلانات مناسبة لك، ومنها إرسال أحداث
  التسجيل والشراء إلى منصات الإعلان.
- `consent.preferences.title`
  EN: Your settings
  AR: إعداداتك
- `consent.preferences.description`
  EN: Remembers choices such as language.
  AR: تحفظ خيارات مثل اللغة.

### editor-words (34 lines, gated)

- `editor-words.title`
  EN: Live editor
  AR: المحرر المباشر
- `editor-words.preset`
  EN: Effect
  AR: التأثير
- `editor-words.language`
  EN: Language
  AR: اللغة
- `editor-words.section`
  EN: Edit as a page section
  AR: التحرير كقسم في الصفحة
- `editor-words.panel`
  EN: Settings
  AR: الإعدادات
- `editor-words.preview`
  EN: Live preview
  AR: معاينة مباشرة
- `editor-words.exported`
  EN: Goes into the export
  AR: يدخل في التصدير
- `editor-words.previewOnly`
  EN: Preview only
  AR: للمعاينة فقط
- `editor-words.copy`
  EN: Copy export
  AR: نسخ التصدير
- `editor-words.copied`
  EN: Copied
  AR: تم النسخ
- `editor-words.export`
  EN: Export
  AR: تصدير
- `editor-words.code`
  EN: Exported code
  AR: الشيفرة المصدّرة
- `editor-words.reset`
  EN: Reset
  AR: إعادة الضبط
- `editor-words.on`
  EN: On
  AR: مفعّل
- `editor-words.off`
  EN: Off
  AR: معطّل
- `editor-words.colour`
  EN: Colour
  AR: اللون
- `editor-words.scrollRate`
  EN: Scroll rate
  AR: معدل التمرير
- `editor-words.maxDpr`
  EN: Sharpness
  AR: الحدّة
- `editor-words.budget`
  EN: Slow-device guard
  AR: حماية الأجهزة البطيئة
- `editor-words.atlas`
  EN: Card pictures
  AR: صور البطاقات
- `editor-words.titleText`
  EN: Headline
  AR: العنوان
- `editor-words.lead`
  EN: Lead line
  AR: السطر التمهيدي
- `editor-words.layout`
  EN: Layout
  AR: التخطيط
- `editor-words.dark`
  EN: Dark page
  AR: صفحة داكنة
- `editor-words.paused`
  EN: Pause preview
  AR: إيقاف المعاينة مؤقتًا
- `editor-words.time`
  EN: Time (seconds)
  AR: الزمن (بالثواني)
- `editor-words.pointerX`
  EN: Pointer, across
  AR: المؤشر، أفقيًا
- `editor-words.pointerY`
  EN: Pointer, up
  AR: المؤشر، عموديًا
- `editor-words.band`
  EN: Band
  AR: شريط
- `editor-words.side`
  EN: Side
  AR: جانبي
- `editor-words.full`
  EN: Full
  AR: كامل
- `editor-words.size`
  EN: Size
  AR: الحجم
- `editor-words.noWebgl`
  EN: This browser cannot draw the preview.
  AR: لا يستطيع هذا المتصفح رسم المعاينة.
- `editor-words.langArabic`
  EN: Arabic
  AR: العربية

### ui-count (4 lines, waiting)

- `ui-count.oneResult`
  EN: 1 result
  AR: نتيجة واحدة
- `ui-count.twoResults`
  EN: 2 results
  AR: نتيجتان
- `ui-count.fewResults`
  EN: {n} results
  AR: {n} نتائج
- `ui-count.manyResults`
  EN: {n} results
  AR: {n} نتيجة

### ui-words (37 lines, gated)

- `ui-words.menu`
  EN: Menu
  AR: القائمة
- `ui-words.closeMenu`
  EN: Close menu
  AR: إغلاق القائمة
- `ui-words.close`
  EN: Close
  AR: إغلاق
- `ui-words.previous`
  EN: Previous
  AR: السابق
- `ui-words.next`
  EN: Next
  AR: التالي
- `ui-words.play`
  EN: Play
  AR: تشغيل
- `ui-words.pause`
  EN: Pause
  AR: إيقاف مؤقت
- `ui-words.skip`
  EN: Skip to content
  AR: انتقل إلى المحتوى
- `ui-words.mostChosen`
  EN: Most chosen
  AR: الأكثر اختيارًا
- `ui-words.required`
  EN: required
  AR: مطلوب
- `ui-words.sent`
  EN: Thank you. We received it.
  AR: شكرًا لك. استلمنا طلبك.
- `ui-words.dismiss`
  EN: Dismiss
  AR: تجاهل
- `ui-words.breadcrumb`
  EN: Breadcrumb
  AR: مسار التصفح
- `ui-words.pages`
  EN: Pages
  AR: الصفحات
- `ui-words.page`
  EN: Page
  AR: صفحة
- `ui-words.slide`
  EN: Slide
  AR: شريحة
- `ui-words.of`
  EN: of
  AR: من
- `ui-words.zoom`
  EN: View larger
  AR: عرض أكبر
- `ui-words.compare`
  EN: Compare before and after
  AR: قارن بين قبل وبعد
- `ui-words.accept`
  EN: Accept
  AR: موافق
- `ui-words.decline`
  EN: Decline
  AR: رفض
- `ui-words.days`
  EN: days
  AR: أيام
- `ui-words.hours`
  EN: hours
  AR: ساعات
- `ui-words.minutes`
  EN: minutes
  AR: دقائق
- `ui-words.seconds`
  EN: seconds
  AR: ثوانٍ
- `ui-words.ends`
  EN: Offer ends in
  AR: ينتهي العرض بعد
- `ui-words.language`
  EN: Language
  AR: اللغة
- `ui-words.included`
  EN: Included
  AR: مشمول
- `ui-words.notIncluded`
  EN: Not included
  AR: غير مشمول
- `ui-words.stepOf`
  EN: Step
  AR: الخطوة
- `ui-words.total`
  EN: Total
  AR: المجموع
- `ui-words.before`
  EN: Before
  AR: قبل
- `ui-words.after`
  EN: After
  AR: بعد
- `ui-words.oneDay`
  EN: for 1 day
  AR: لمدة يوم واحد
- `ui-words.twoDays`
  EN: for 2 days
  AR: لمدة يومين
- `ui-words.fewDays`
  EN: for {n} days
  AR: لمدة {n} أيام
- `ui-words.manyDays`
  EN: for {n} days
  AR: لمدة {n} يومًا

### element-words (5 lines, gated)

- `element-words.switchLabel`
  EN: Show the index as
  AR: عرض الفهرس على شكل
- `element-words.listLabel`
  EN: Index
  AR: الفهرس
- `element-words.view.vertical`
  EN: List
  AR: قائمة
- `element-words.view.horizontal`
  EN: Row
  AR: صف
- `element-words.view.grid`
  EN: Grid
  AR: شبكة

### notices (26 lines, waiting)

- `notices.conceptsReadyTitle`
  EN: Your concepts are ready
  AR: تصاميمك جاهزة
- `notices.conceptsReadyBody`
  EN: Have a look and pick the one you like.
  AR: اطّلع على التصاميم واختر ما يعجبك.
- `notices.questionWaitingTitle`
  EN: We need one answer from you
  AR: نحتاج إجابة واحدة منك
- `notices.questionWaitingBody`
  EN: A question is waiting so your work can go on.
  AR: هناك سؤال ينتظرك حتى يستمر العمل.
- `notices.briefToApproveTitle`
  EN: Your brief is ready to approve
  AR: ملخص مشروعك جاهز للاعتماد
- `notices.briefToApproveBody`
  EN: Read it and confirm, and we will begin.
  AR: اقرأه وأكّد، ثم نبدأ العمل.
- `notices.roundDoneTitle`
  EN: Your round of changes is done
  AR: اكتملت جولة التعديلات
- `notices.roundDoneBody`
  EN: See what changed and tell us if it is right.
  AR: اطّلع على ما تغيّر وأخبرنا إن كان مناسبًا.
- `notices.siteLiveTitle`
  EN: Your website is live
  AR: موقعك أصبح مباشرًا
- `notices.siteLiveBody`
  EN: It is now public. Take a look.
  AR: الموقع متاح الآن للجميع. يمكنك زيارته الآن.
- `notices.reminderTitle`
  EN: A small reminder
  AR: تذكير بسيط
- `notices.reminderBody`
  EN: Something is still waiting for you.
  AR: ما زال هناك أمر ينتظرك.
- `notices.issueAskedTitle`
  EN: Tell us what is not right
  AR: أخبرنا ما الذي لا يرضيك
- `notices.issueAskedBody`
  EN: We would like to hear exactly what the issue is.
  AR: نودّ أن نعرف بالضبط ما هي المشكلة.
- `notices.newMessageTitle`
  EN: You have a new message
  AR: لديك رسالة جديدة
- `notices.newMessageBody`
  EN: Your team has written to you.
  AR: وصلتك رسالة من فريقك.
- `notices.uiAsk`
  EN: Tell me when something needs me
  AR: أخبرني عندما يحتاج أمر إلى انتباهي
- `notices.uiOn`
  EN: Notifications are on
  AR: الإشعارات مفعّلة
- `notices.uiOff`
  EN: Turn on notifications
  AR: تفعيل الإشعارات
- `notices.uiWait`
  EN: Turning on...
  AR: جارٍ التفعيل...
- `notices.uiDenied`
  EN: Notifications are blocked in this browser. Allow them in the site
  settings.
  AR: الإشعارات محظورة في هذا المتصفح. اسمح بها من إعدادات الموقع.
- `notices.uiUnsupported`
  EN: This browser cannot show notifications.
  AR: لا يدعم هذا المتصفح عرض الإشعارات.
- `notices.uiBell`
  EN: Notifications
  AR: الإشعارات
- `notices.uiNone`
  EN: Nothing new.
  AR: لا جديد.
- `notices.uiRead`
  EN: Mark all read
  AR: تعليم الكل كمقروء
- `notices.uiUnread`
  EN: {n} unread
  AR: {n} غير مقروء

### search-fix (21 lines, waiting)

- `search-fix.offer`
  EN: We can make {count} small changes to your WordPress site for you: page
  titles and descriptions. Sign in to see each one as it is now and as it will
  be, then say yes or no. Nothing is changed until you say yes.
  AR: يمكننا إجراء {count} من التعديلات البسيطة على موقعك في WordPress نيابةً
  عنك، وهي عناوين الصفحات وأوصافها. سجّل الدخول لترى كل تعديل كما هو الآن وكما
  سيصبح، ثم أجب بنعم أو لا. لا يتغيّر شيء قبل أن تقول نعم.
- `search-fix.applied`
  EN: Your changes are made on your site. You can put them back from the same
  page whenever you like.
  AR: تم إجراء تعديلاتك على موقعك. يمكنك إعادتها كما كانت من الصفحة نفسها في
  أي وقت.
- `search-fix.rolledBack`
  EN: One change did not go through, so we put back what we had changed. Your
  site is as it was. The changes stay in your pack for your developer.
  AR: لم يتم أحد التعديلات، فأعدنا ما غيّرناه كما كان. موقعك كما كان، وتبقى
  التعديلات في حزمتك لمطوّرك.
- `search-fix.check`
  EN: A change did not go through and we could not put everything back. Please
  check your site; the page lists what was written.
  AR: لم يتم أحد التعديلات ولم نتمكن من إعادة كل شيء كما كان. يُرجى مراجعة
  موقعك؛ تعرض الصفحة ما تمت كتابته.
- `search-fix.declined`
  EN: You said no, so nothing on your site was changed. The changes stay in
  your pack for your developer.
  AR: أجبتَ بلا، فلم يتغيّر شيء في موقعك. وتبقى التعديلات في حزمتك لمطوّرك.
- `search-fix.undone`
  EN: The changes are put back. Your site is as it was before.
  AR: أُعيدت التعديلات كما كانت. موقعك كما كان قبلها.
- `search-fix.title`
  EN: Changes we can make on your site
  AR: تعديلات يمكننا إجراؤها على موقعك
- `search-fix.intro`
  EN: Each change is shown as it is now and as it will be. We write nothing to
  your site before you say yes.
  AR: يظهر كل تعديل كما هو الآن وكما سيصبح. لا نكتب شيئاً في موقعك قبل أن تقول
  نعم.
- `search-fix.now`
  EN: Now
  AR: الآن
- `search-fix.will`
  EN: Will be
  AR: سيصبح
- `search-fix.yes`
  EN: Yes, make these changes
  AR: نعم، أجرِ هذه التعديلات
- `search-fix.no`
  EN: No, leave my site as it is
  AR: لا، اترك موقعي كما هو
- `search-fix.undo`
  EN: Put the changes back
  AR: أعد التعديلات كما كانت
- `search-fix.left`
  EN: {count} more items stay in your pack for your developer.
  AR: يبقى {count} من البنود الأخرى في حزمتك لمطوّرك.
- `search-fix.state.offered`
  EN: Waiting for your answer
  AR: بانتظار جوابك
- `search-fix.state.yes`
  EN: Making your changes
  AR: جارٍ إجراء تعديلاتك
- `search-fix.state.applied`
  EN: Made on your site
  AR: تم إجراؤها على موقعك
- `search-fix.state.declined`
  EN: Not made
  AR: لم تُجرَ
- `search-fix.state.rolledBack`
  EN: Put back
  AR: أُعيدت كما كانت
- `search-fix.state.check`
  EN: Please check your site
  AR: يُرجى مراجعة موقعك
- `search-fix.state.rollbackAsked`
  EN: Putting the changes back
  AR: جارٍ إعادة التعديلات

### search-weekly (9 lines, waiting)

- `search-weekly.title`
  EN: Your search update: week {n} of {weeks}, {from} to {to}
  AR: ‏تحديثك الأسبوعي للبحث: الأسبوع {n} من {weeks}، من {from} إلى {to}
- `search-weekly.gsc.read`
  EN: Google Search Console, {from} to {to}: {clicks} clicks, {impressions}
  impressions, average position {position}.
  AR: ‏Google Search Console، من {from} إلى {to}: {clicks} نقرة،
  و{impressions} ظهور، ومتوسط الترتيب {position}.
- `search-weekly.gsc.readNoPosition`
  EN: Google Search Console, {from} to {to}: {clicks} clicks, {impressions}
  impressions. No average position was reported.
  AR: ‏Google Search Console، من {from} إلى {to}: {clicks} نقرة،
  و{impressions} ظهور. لم يُبلَّغ عن متوسط الترتيب.
- `search-weekly.gsc.empty`
  EN: Google Search Console, {from} to {to}: your site has not shown in any
  search this week.
  AR: ‏Google Search Console، من {from} إلى {to}: لم يظهر موقعك في أي بحث هذا
  الأسبوع.
- `search-weekly.gsc.none`
  EN: No search figures were recorded this week, because Google Search Console
  is not connected. Connect it in your account and next week's update will
  include them.
  AR: لم تُسجَّل أي أرقام للبحث هذا الأسبوع لأن Google Search Console غير
  مربوط بحسابك. اربطه من حسابك وسيتضمنها تحديث الأسبوع القادم.
- `search-weekly.gsc.failed`
  EN: Google Search Console is connected but could not be read this week, so
  no figures are shown. We will try again next week.
  AR: ‏Google Search Console مربوط لكن تعذّرت قراءته هذا الأسبوع، لذلك لا
  تُعرض أي أرقام. سنحاول مجددًا الأسبوع القادم.
- `search-weekly.before.read`
  EN: The week before, Google Search Console, {from} to {to}: {clicks} clicks,
  {impressions} impressions, average position {position}.
  AR: ‏الأسبوع السابق، Google Search Console، من {from} إلى {to}: {clicks}
  نقرة، و{impressions} ظهور، ومتوسط الترتيب {position}.
- `search-weekly.before.readNoPosition`
  EN: The week before, Google Search Console, {from} to {to}: {clicks} clicks,
  {impressions} impressions.
  AR: ‏الأسبوع السابق، Google Search Console، من {from} إلى {to}: {clicks}
  نقرة، و{impressions} ظهور.
- `search-weekly.source`
  EN: Every figure here is what Google Search Console reported. Nothing is
  estimated.
  AR: كل رقم هنا هو ما أبلغ عنه Google Search Console. لا شيء مقدَّر.

### site-story (8 lines, gated)

- `site-story.claim`
  EN: A claim
  AR: مطالبة
- `site-story.client`
  EN: A client
  AR: عميل
- `site-story.company`
  EN: A company
  AR: شركة
- `site-story.about`
  EN: About you
  AR: بياناتك
- `site-story.papers`
  EN: Documents
  AR: المستندات
- `site-story.quotes`
  EN: Quotes
  AR: العروض
- `site-story.pay`
  EN: Payment
  AR: الدفع
- `site-story.policy`
  EN: Policy
  AR: الوثيقة

### commerce (37 lines, waiting)

- `commerce.confirmAsk`
  EN: Confirm your request
  AR: تأكيد طلبك
- `commerce.confirmYes`
  EN: Confirm
  AR: تأكيد
- `commerce.confirmedThanks`
  EN: Thank you. It is confirmed.
  AR: شكرًا لك. تم التأكيد.
- `commerce.confirmNote`
  EN: Held for 24 hours. Confirm with the link in your mail, or wait for our
  call.
  AR: محجوز لمدة ٢٤ ساعة. يرجى التأكيد من الرابط في بريدك، أو انتظار اتصالنا.
- `commerce.byShop`
  EN: The shop cancelled this order. Nothing was taken.
  AR: ألغى المتجر هذا الطلب. لم يؤخذ أي مبلغ.
- `commerce.vatIncluded`
  EN: Prices include VAT.
  AR: الأسعار تشمل ضريبة القيمة المضافة.
- `commerce.vatNone`
  EN: No VAT is charged.
  AR: لا تُحتسب ضريبة القيمة المضافة.
- `commerce.passed`
  EN: That booking has passed.
  AR: انتهى موعد هذا الحجز.
- `commerce.email`
  EN: Email (optional)
  AR: البريد الإلكتروني (اختياري)
- `commerce.bookTitle`
  EN: Book a time
  AR: احجز موعدًا
- `commerce.free`
  EN: Free times
  AR: المواعيد المتاحة
- `commerce.noTimes`
  EN: No free times just now.
  AR: لا توجد مواعيد متاحة الآن.
- `commerce.nameLabel`
  EN: Full name
  AR: الاسم الكامل
- `commerce.contact`
  EN: Mobile or email
  AR: الجوال أو البريد الإلكتروني
- `commerce.take`
  EN: Book this time
  AR: احجز هذا الموعد
- `commerce.move`
  EN: Move to this time
  AR: انقل إلى هذا الموعد
- `commerce.cancelAsk`
  EN: Cancel this booking?
  AR: هل تريد إلغاء هذا الحجز؟
- `commerce.cancelYes`
  EN: Cancel the booking
  AR: إلغاء الحجز
- `commerce.payArrival`
  EN: You pay on arrival. No payment is taken on this page.
  AR: الدفع عند الوصول. لا يؤخذ أي مبلغ في هذه الصفحة.
- `commerce.payDelivery`
  EN: You pay on delivery. No payment is taken on this page.
  AR: الدفع عند الاستلام. لا يؤخذ أي مبلغ في هذه الصفحة.
- `commerce.shopTitle`
  EN: Our shop
  AR: متجرنا
- `commerce.quantity`
  EN: Quantity
  AR: الكمية
- `commerce.soldOut`
  EN: Sold out
  AR: نفدت الكمية
- `commerce.order`
  EN: Place the order
  AR: أرسل الطلب
- `commerce.placed`
  EN: Your order is placed. Order number: {id}
  AR: تم تسجيل طلبك. رقم الطلب: {id}
- `commerce.orderTotal`
  EN: Total to pay: {total}
  AR: المبلغ المطلوب: {total}
- `commerce.payNow`
  EN: Pay on the secure page
  AR: ادفع في الصفحة الآمنة
- `commerce.paid`
  EN: Your payment is received.
  AR: استلمنا دفعتك.
- `commerce.unpaid`
  EN: This order is not paid yet.
  AR: لم يُدفع هذا الطلب بعد.
- `commerce.late`
  EN: This order had expired. Your payment is being returned.
  AR: انتهت مهلة هذا الطلب، وسيُعاد إليك المبلغ.
- `commerce.lapsed`
  EN: This order had expired. Nothing was taken.
  AR: انتهت مهلة هذا الطلب. لم يؤخذ أي مبلغ.
- `commerce.taken`
  EN: That time was just taken. Choose another.
  AR: حُجز هذا الموعد للتو. اختر موعدًا آخر.
- `commerce.noStock`
  EN: An item is no longer available.
  AR: بعض المنتجات لم تعد متوفرة.
- `commerce.badForm`
  EN: Please check the details and send them again.
  AR: يرجى مراجعة البيانات وإرسالها مرة أخرى.
- `commerce.tooMany`
  EN: Too many tries. Please wait and try again.
  AR: محاولات كثيرة. يرجى الانتظار ثم المحاولة مرة أخرى.
- `commerce.closedPage`
  EN: This page is not open yet.
  AR: هذه الصفحة غير متاحة بعد.
- `commerce.back`
  EN: Back
  AR: رجوع

### commerce-owner (45 lines, waiting)

- `commerce-owner.callThem`
  EN: Not confirmed. Call them to confirm.
  AR: غير مؤكد. يرجى الاتصال للتأكيد.
- `commerce-owner.confirm`
  EN: Confirm
  AR: تأكيد
- `commerce-owner.noOrigin`
  EN: Your public pages are closed until we set the app address.
  AR: صفحاتك العامة مغلقة إلى أن نضبط عنوان التطبيق.
- `commerce-owner.vatLabel`
  EN: Your prices
  AR: أسعارك
- `commerce-owner.vatIncludedChoice`
  EN: Include VAT
  AR: تشمل ضريبة القيمة المضافة
- `commerce-owner.vatNoneChoice`
  EN: I charge no VAT
  AR: لا أحتسب ضريبة القيمة المضافة
- `commerce-owner.bookings`
  EN: Bookings
  AR: الحجوزات
- `commerce-owner.noBookings`
  EN: No bookings yet.
  AR: لا توجد حجوزات بعد.
- `commerce-owner.orders`
  EN: Orders
  AR: الطلبات
- `commerce-owner.noOrders`
  EN: No orders yet.
  AR: لا توجد طلبات بعد.
- `commerce-owner.settings`
  EN: Booking page and shop
  AR: صفحة الحجز والمتجر
- `commerce-owner.links`
  EN: Your public pages
  AR: صفحاتك العامة
- `commerce-owner.confirmed`
  EN: Confirmed
  AR: مؤكد
- `commerce-owner.held`
  EN: Waiting
  AR: قيد الانتظار
- `commerce-owner.cancelled`
  EN: Cancelled
  AR: ملغى
- `commerce-owner.awaiting-payment`
  EN: Not paid yet
  AR: لم يُدفع بعد
- `commerce-owner.onDelivery`
  EN: Pay on delivery
  AR: الدفع عند الاستلام
- `commerce-owner.paidState`
  EN: Paid
  AR: مدفوع
- `commerce-owner.fulfilled`
  EN: Delivered
  AR: تم التسليم
- `commerce-owner.refunded`
  EN: Refunded
  AR: أُعيد المبلغ
- `commerce-owner.refund-requested`
  EN: Refund due
  AR: بانتظار الاسترداد
- `commerce-owner.markDelivered`
  EN: Mark as delivered
  AR: تسجيل التسليم
- `commerce-owner.cancelOrder`
  EN: Cancel the order
  AR: إلغاء الطلب
- `commerce-owner.serviceEn`
  EN: What is booked, in English
  AR: الخدمة بالإنجليزية
- `commerce-owner.serviceAr`
  EN: What is booked, in Arabic
  AR: الخدمة بالعربية
- `commerce-owner.minutes`
  EN: Minutes for one booking
  AR: مدة الحجز بالدقائق
- `commerce-owner.days`
  EN: Opening hours
  AR: ساعات العمل
- `commerce-owner.from`
  EN: From
  AR: من
- `commerce-owner.to`
  EN: To
  AR: إلى
- `commerce-owner.closed`
  EN: Closed dates
  AR: أيام الإغلاق
- `commerce-owner.seller`
  EN: Shop name
  AR: اسم المتجر
- `commerce-owner.products`
  EN: Products
  AR: المنتجات
- `commerce-owner.productEn`
  EN: Name in English
  AR: الاسم بالإنجليزية
- `commerce-owner.productAr`
  EN: Name in Arabic
  AR: الاسم بالعربية
- `commerce-owner.price`
  EN: Price in AED
  AR: السعر بالدرهم
- `commerce-owner.stock`
  EN: All you hold
  AR: كل ما لديك
- `commerce-owner.stockNote`
  EN: Stock is every unit you hold, counting those in orders not yet marked
  delivered. Type the new figure after you count or restock.
  AR: المخزون هو كل ما لديك من وحدات، بما فيها المطلوبة ولم يُسجَّل تسليمها
  بعد. اكتب العدد الجديد بعد الجرد أو التزويد.
- `commerce-owner.fees`
  EN: Delivery fee in AED
  AR: رسوم التوصيل بالدرهم
- `commerce-owner.refundEn`
  EN: Refund rule in English
  AR: سياسة الاسترداد بالإنجليزية
- `commerce-owner.refundAr`
  EN: Refund rule in Arabic
  AR: سياسة الاسترداد بالعربية
- `commerce-owner.refundDays`
  EN: Days to ask for a refund
  AR: مهلة طلب الاسترداد بالأيام
- `commerce-owner.save`
  EN: Save
  AR: حفظ
- `commerce-owner.saved`
  EN: Saved.
  AR: تم الحفظ.
- `commerce-owner.notSaved`
  EN: Not saved. Please check: {field}
  AR: لم يتم الحفظ. يرجى مراجعة: {field}
- `commerce-owner.actionFailed`
  EN: That could not be done.
  AR: تعذر تنفيذ ذلك.

### host-access (58 lines, waiting)

- `host-access.waits-old`
  EN: Your host runs a version too old for us to publish safely. Ask your host
  to update it, or use the zip and its guide. Nothing was changed.
  AR: يعمل المستضيف بإصدار قديم لا يسمح بالنشر الآمن. اطلب منه التحديث، أو
  استخدم الملف المضغوط ودليله. لم يتغير شيء.
- `host-access.waits-folder`
  EN: The folder you gave is not the one your domain is served from. Give us
  the right folder below. Nothing was changed.
  AR: المجلد الذي ذكرته ليس المجلد الذي يُعرض منه نطاقك. اذكر المجلد الصحيح
  أدناه. لم يتغير شيء.
- `host-access.waits-other`
  EN: Publishing is waiting. Our team has been told.
  AR: النشر متوقف مؤقتًا. أُبلغ فريقنا.
- `host-access.waits-key`
  EN: Your host no longer accepts our key. Give us access again below.
  AR: لم يعد المستضيف يقبل المفتاح. امنحنا الوصول من جديد أدناه.
- `host-access.waits-first`
  EN: The new site did not load correctly and there was no earlier version.
  Our team has been told.
  AR: لم يظهر الموقع الجديد بشكل صحيح ولا توجد نسخة سابقة. أُبلغ فريقنا.
- `host-access.copy-part`
  EN: We kept a copy of your site as it was before. Pictures, fonts and
  similar files may not be in it.
  AR: احتفظنا بنسخة من موقعك كما كان. وقد لا تشمل الصور والخطوط والملفات
  المشابهة.
- `host-access.copy-none`
  EN: We could not take a copy of your site as it was before. None of your
  files was written over.
  AR: تعذر أخذ نسخة من موقعك كما كان. ولم يُكتب فوق أي ملف من ملفاتك.
- `host-access.waits-nothing`
  EN: Your website was not published and nothing on your site was changed.
  Your host does not do something we need. Our team has been told. You can
  also use the zip and its guide.
  AR: لم يُنشر موقعك ولم يتغير فيه شيء. فالمستضيف لا يوفر أمرًا نحتاج إليه.
  أُبلغ فريقنا. ويمكنك أيضًا استخدام الملف المضغوط ودليله.
- `host-access.waits-another-release`
  EN: Another release of your website went live while we prepared ours, so we
  did not publish over it. We will try again.
  AR: نُشر إصدار آخر من موقعك أثناء تجهيز إصدارنا، فلم ننشر فوقه. وسنعيد
  المحاولة.
- `host-access.waits-theirs-live`
  EN: A newer release of your website went live while ours was being
  published. Yours is live and ours is not. Our team has been told.
  AR: نُشر إصدار أحدث من موقعك أثناء نشر إصدارنا. وإصدارك هو الظاهر الآن لا
  إصدارنا. وقد أُبلغ فريقنا.
- `host-access.waits-held`
  EN: Publishing failed several times, so it waits for one of our team. You do
  not need to do anything.
  AR: تعذر النشر عدة مرات، لذا ينتظر أحد أعضاء فريقنا. ولا يلزمك فعل شيء.
- `host-access.waits-not-restored`
  EN: We could not put your site back as it was before. Our team has been
  told. You can also restore it from your host's backup.
  AR: لم نتمكن من إعادة موقعك كما كان. أُبلغ فريقنا. ويمكنك أيضًا استعادته من
  النسخة الاحتياطية لدى المستضيف.
- `host-access.waits-back`
  EN: The new version did not load correctly, so your earlier site was put
  back. We are looking into it.
  AR: لم تظهر النسخة الجديدة بشكل صحيح، فأعدنا موقعك السابق. نحن ننظر في
  الأمر.
- `host-access.waits-domain`
  EN: Your hosting account does not serve your domain yet. Add the domain
  there, then set the DNS record it shows at your registrar. Nothing was
  changed.
  AR: استضافتك لا تعرض نطاقك بعد. أضف النطاق هناك، ثم اضبط سجل DNS الذي تعرضه
  لدى مسجل النطاق. لم يتغير شيء.
- `host-access.title`
  EN: Access to your hosting
  AR: الوصول إلى استضافتك
- `host-access.lead`
  EN: We put your website live on your own hosting. Choose where it is hosted
  and give us one key.
  AR: ننشر موقعك على استضافتك أنت. اختر أين يُستضاف وأعطنا مفتاحًا واحدًا.
- `host-access.choose`
  EN: Where is your website hosted?
  AR: أين يُستضاف موقعك؟
- `host-access.notOffered`
  EN: We cannot yet put a site live over SFTP or FTP, or into WordPress. For
  those, use the zip and its guide.
  AR: لا يمكننا بعد نشر موقع عبر SFTP أو FTP أو داخل WordPress. في هذه الحالة
  استخدم الملف المضغوط ودليله.
- `host-access.cpanel1`
  EN: Sign in to cPanel and open Security, then Manage API Tokens.
  AR: سجّل الدخول إلى cPanel وافتح Security ثم Manage API Tokens.
- `host-access.cpanel2`
  EN: Create a token with an end date and copy it.
  AR: أنشئ رمزًا له تاريخ انتهاء وانسخه.
- `host-access.cpanel3`
  EN: Write your server name, your cPanel user name and the folder your site
  is served from.
  AR: اكتب اسم الخادم واسم مستخدم cPanel والمجلد الذي يُعرض منه موقعك.
- `host-access.netlify1`
  EN: In Netlify open User settings, Applications, then Personal access
  tokens.
  AR: في Netlify افتح User settings ثم Applications ثم Personal access tokens.
- `host-access.netlify2`
  EN: Create a token with an end date and copy it.
  AR: أنشئ رمزًا له تاريخ انتهاء وانسخه.
- `host-access.netlify3`
  EN: Copy the Site ID from your site's Site configuration page.
  AR: انسخ Site ID من صفحة Site configuration لموقعك.
- `host-access.vercel1`
  EN: In Vercel open Account Settings, then Tokens.
  AR: في Vercel افتح Account Settings ثم Tokens.
- `host-access.vercel2`
  EN: Create a token for your one team, with an end date, and copy it.
  AR: أنشئ رمزًا لفريقك وحده، له تاريخ انتهاء، وانسخه.
- `host-access.vercel3`
  EN: Copy your Team ID and the name of the project.
  AR: انسخ Team ID واسم المشروع.
- `host-access.host`
  EN: Server name
  AR: اسم الخادم
- `host-access.cpanelUser`
  EN: cPanel user name
  AR: اسم مستخدم cPanel
- `host-access.docroot`
  EN: Folder, such as /public_html
  AR: المجلد، مثل /public_html
- `host-access.siteId`
  EN: Site ID
  AR: معرّف الموقع
- `host-access.teamId`
  EN: Team ID
  AR: معرّف الفريق
- `host-access.projectName`
  EN: Project name
  AR: اسم المشروع
- `host-access.token`
  EN: Access key
  AR: مفتاح الوصول
- `host-access.tick`
  EN: I own this account or I am authorised to give this access.
  AR: هذا الحساب لي أو أنا مخوّل بمنح هذا الوصول.
- `host-access.safe`
  EN: We keep the key encrypted and never show it. We check that it opens your
  site before we accept it.
  AR: نحفظ المفتاح مشفرًا ولا نعرضه أبدًا. ونتأكد من أنه يفتح موقعك قبل قبوله.
- `host-access.send`
  EN: Check and save access
  AR: تحقّق واحفظ الوصول
- `host-access.held`
  EN: Access is held for your {host} hosting.
  AR: لدينا وصول إلى استضافتك على {host}.
- `host-access.replace`
  EN: Replace the access
  AR: استبدال الوصول
- `host-access.remove`
  EN: Remove access
  AR: إزالة الوصول
- `host-access.removeWarn`
  EN: Your website stays online, but we cannot update it until you give access
  again. Delete the key at your host too.
  AR: يبقى موقعك على الإنترنت، لكن لا يمكننا تحديثه حتى تمنح الوصول من جديد.
  احذف المفتاح لدى المستضيف أيضًا.
- `host-access.removeConfirm`
  EN: Yes, remove access
  AR: نعم، أزل الوصول
- `host-access.ownerOnly`
  EN: Only the account owner can give or remove this access.
  AR: يمنح صاحب الحساب وحده هذا الوصول أو يزيله.
- `host-access.live`
  EN: Your website is live at {host}.
  AR: موقعك منشور على {host}.
- `host-access.saved`
  EN: Access checked and saved.
  AR: تم التحقق من الوصول وحفظه.
- `host-access.removed`
  EN: Access removed. We no longer hold the key.
  AR: أُزيل الوصول. لم نعد نحتفظ بالمفتاح.
- `host-access.token-missing`
  EN: Paste the access key, with no spaces.
  AR: الصق مفتاح الوصول بلا مسافات.
- `host-access.token-rejected`
  EN: Your host did not accept the key. Nothing was changed.
  AR: لم يقبل المستضيف المفتاح. لم يتغير شيء.
- `host-access.scope-too-narrow`
  EN: The key lacks a permission. Nothing was changed.
  AR: ينقص المفتاح إذن. لم يتغير شيء.
- `host-access.not-found`
  EN: Your host does not know that site, project or folder. Nothing was
  changed.
  AR: لا يعرف المستضيف هذا الموقع أو المشروع أو المجلد. لم يتغير شيء.
- `host-access.rate-limited`
  EN: Your host asked us to wait. Try again a little later.
  AR: طلب المستضيف الانتظار. حاول بعد قليل.
- `host-access.host-error`
  EN: We could not reach your host. Try again. Nothing was changed.
  AR: تعذّر الوصول إلى المستضيف. حاول مرة أخرى. لم يتغير شيء.
- `host-access.bad-address`
  EN: The server name must be your host's public address.
  AR: يجب أن يكون اسم الخادم العنوان العام لدى المستضيف.
- `host-access.bad-folder`
  EN: The folder must be a folder path, such as /public_html.
  AR: يجب أن يكون المجلد مسار مجلد، مثل /public_html.
- `host-access.fields-missing`
  EN: Fill in every field.
  AR: املأ كل الحقول.
- `host-access.secret-in-fact`
  EN: A field holds something that looks like a key. Put the key in the key
  box only.
  AR: في أحد الحقول ما يشبه المفتاح. ضع المفتاح في خانته فقط.
- `host-access.ownership-not-confirmed`
  EN: Tick the box to say the account is yours to give.
  AR: ضع علامة في المربع لتأكيد أن لك منح هذا الحساب.
- `host-access.other`
  EN: We could not do that and nothing was changed. Try again.
  AR: تعذّر ذلك ولم يتغير شيء. حاول مرة أخرى.

### ads-close (1 line, gated)

- `ads-close.closed`
  EN: Your ads order is closed, so we paused every ad that was running.
  Nothing more is spent. Nothing starts again unless you ask us for a new one.
  AR: تم إغلاق طلب الإعلانات، فأوقفنا كل إعلان كان يعمل. لن يُصرف أي مبلغ آخر.
  لن يبدأ شيء من جديد إلا إذا طلبتم منا طلبًا جديدًا.

### ads-commerce (2 lines, gated)

- `ads-commerce.ready`
  EN: Your shop's products are ready as a catalogue ad, built and paused: {n}
  products are in it{left}. It uses AED {total} of the AED {all} you approved,
  never more, and it stays paused until you ask us to start it.
  AR: منتجات متجركم جاهزة كإعلان كتالوج، مبني ومتوقف. عدد المنتجات فيه:
  {n}{left}. يستعمل مبلغ {total} درهم من مبلغ {all} درهم الذي وافقتم عليه دون
  زيادة، ويبقى متوقفًا حتى تطلبوا منا تشغيله.
- `ads-commerce.left`
  EN: , {out} left out because the shop gives no usable price, picture or
  stock for them
  AR: ، وتركنا {out} خارجه لأن المتجر لا يوفر لها سعرًا أو صورة أو مخزونًا
  صالحًا

### ads-core (3 lines, gated)

- `ads-core.owesLink`
  EN: link your own ad accounts
  AR: ربط حساباتكم الإعلانية الخاصة
- `ads-core.owesCreatives`
  EN: approve your ads or tell us what to change
  AR: الموافقة على إعلاناتكم أو إخبارنا بما نغيّره
- `ads-core.owesMoney`
  EN: approve your ad budget
  AR: الموافقة على ميزانية إعلاناتكم

### ads-crisis (6 lines, gated)

- `ads-crisis.alert`
  EN: Comments on {name} have risen sharply, and many are unhappy or make
  serious claims. Nothing new is spent and no automatic reply goes out. Our
  plan now: one calm voice and one clear line; honest criticism is never
  hidden (only abuse, spam and personal details); the evidence is saved with
  its times. Please read the comments and tell us the line you want. Nothing
  restarts by itself: when it is calm, tell us in the app and your ads and
  replies start again. Silence never restarts them.
  AR: ارتفعت التعليقات على {name} ارتفاعًا حادًا، وكثير منها غاضب أو يتضمن
  ادعاءات جدية. لا يُصرف شيء جديد ولا يخرج أي رد تلقائي. خطتنا الآن: صوت هادئ
  واحد وعبارة واضحة واحدة؛ لا نخفي النقد الصادق (نخفي فقط الإساءة والرسائل
  المزعجة والبيانات الشخصية)؛ ونحفظ الأدلة مع أوقاتها. نرجو قراءة التعليقات
  وإخبارنا بالعبارة المناسبة لكم. لا يعود شيء من تلقاء نفسه: حين يهدأ الوضع
  أخبرونا من التطبيق فتعود إعلاناتكم وردودكم. الصمت لا يعيدها أبدًا.
- `ads-crisis.major`
  EN: This is a major rise, so please answer today.
  AR: الارتفاع كبير، فنرجو أن تردوا علينا اليوم.
- `ads-crisis.sensitive`
  EN: The subject is sensitive: please speak to us before anything is said in
  public.
  AR: الموضوع حساس: نرجو أن تتواصلوا معنا قبل أن يُقال شيء علنًا.
- `ads-crisis.notPaused`
  EN: We could not pause {names} yet and are trying again. We will tell you
  when it is done.
  AR: لم نتمكن بعد من إيقاف {names} ونعيد المحاولة. سنخبركم عند الانتهاء.
- `ads-crisis.liftedAll`
  EN: Thank you: you lifted the hold. Your ads start again within the amount
  you approved, and automatic replies resume.
  AR: شكرًا لكم: رفعتم الإيقاف. تعود إعلاناتكم ضمن المبلغ الذي وافقتم عليه
  وتُستأنف الردود التلقائية.
- `ads-crisis.liftedOne`
  EN: Thank you: that hold is lifted. Another one is still open, so nothing
  restarts yet.
  AR: شكرًا لكم: رُفع ذلك الإيقاف. ما زال آخر مفتوحًا، فلا يعود شيء بعد.

### ads-listen (13 lines, gated)

- `ads-listen.noShareRival`
  EN: No share of voice yet: name at least one rival.
  AR: لا حصة حضور بعد: سمّوا منافسًا واحدًا على الأقل.
- `ads-listen.noShareTest`
  EN: No share of voice this week: a rival's search is not tested yet.
  AR: لا حصة حضور هذا الأسبوع: بحث أحد المنافسين لم يُختبر بعد.
- `ads-listen.noShareNone`
  EN: No share of voice this week: nothing was counted.
  AR: لا حصة حضور هذا الأسبوع: لم يُحصَ شيء.
- `ads-listen.share`
  EN: Share of voice over {n} public posts: {rows}.
  AR: حصة الحضور، محسوبة على المنشورات العامة وعددها {n}: {rows}.
- `ads-listen.moveNoise`
  EN: Against last week this is within normal weekly movement.
  AR: بالمقارنة مع الأسبوع الماضي، هذا ضمن التذبذب الأسبوعي المعتاد.
- `ads-listen.moveUp`
  EN: Against last week, {own} is up {p} points.
  AR: بالمقارنة مع الأسبوع الماضي، ارتفعت حصة {own}، والفرق بالنقاط: {p}.
- `ads-listen.moveDown`
  EN: Against last week, {own} is down {p} points.
  AR: بالمقارنة مع الأسبوع الماضي، انخفضت حصة {own}، والفرق بالنقاط: {p}.
- `ads-listen.feelingNone`
  EN: We show no sentiment split this week: our reading is not reliable enough
  yet.
  AR: لا نعرض تقسيمًا للمشاعر هذا الأسبوع: قراءتنا ليست موثوقة بعد.
- `ads-listen.feeling`
  EN: Feeling in {own}'s mentions: {pos} positive, {neg} negative, {neu}
  neutral{hand}.
  AR: المشاعر في الإشارات إلى {own}: {pos} إيجابي، {neg} سلبي، {neu}
  محايد{hand}.
- `ads-listen.hand`
  EN: (read by hand: this is a guide, not a count)
  AR: (تُقرأ يدويًا: هذا مؤشر وليس عدًّا)
- `ads-listen.mix`
  EN: {en} English, {ar} Arabic
  AR: ‏{en} بالإنجليزية، {ar} بالعربية
- `ads-listen.empty`
  EN: Your weekly listening digest ({from} to {to}). We found no public
  mentions this week.
  AR: ملخص الاستماع الأسبوعي ({from} إلى {to}). لم نجد أي إشارة عامة هذا
  الأسبوع.
- `ads-listen.digest`
  EN: Your weekly listening digest ({from} to {to}). We found {counted} public
  mentions across your brand and the rivals you named ({mix}).
  {share}{move}{feeling} These are public mentions we could find, not every
  mention.
  AR: ملخص الاستماع الأسبوعي ({from} إلى {to}). عدد الإشارات العامة لعلامتكم
  ولمنافسيكم المذكورين في طلبكم: {counted} ({mix}). {share}{move}{feeling} هذه
  إشارات عامة استطعنا إيجادها، وليست كل ما قيل.

### ads-order (9 lines, gated)

- `ads-order.held`
  EN: We could not finish a step of your ads set-up and are fixing it. Nothing
  is spent beyond what you approved.
  AR: لم نتمكن من إتمام خطوة في إعداد إعلاناتكم ونعمل على إصلاحها. لن يُصرف
  شيء يتجاوز ما وافقتم عليه.
- `ads-order.launched`
  EN: Your campaigns have started within the AED {total} you approved. They
  pause by themselves at that amount.
  AR: بدأت حملاتكم ضمن المبلغ الذي وافقتم عليه، وقدره {total} درهم. تتوقف
  تلقائيًا عند هذا المبلغ.
- `ads-order.linkAccounts`
  EN: To start, link your own ad accounts with one tap each: {links}. We never
  ask for a password.
  AR: للبدء، اربطوا حساباتكم الإعلانية الخاصة بنقرة واحدة لكل حساب: {links}.
  لا نطلب كلمة مرور أبدًا.
- `ads-order.moneyAsk`
  EN: Your campaigns are built and paused. To start them, sign in and approve
  AED {total} in all, up to AED {daily} a day at most per platform. It is your
  own budget, paid to the platforms. Nothing is spent until you approve.
  AR: حملاتكم جاهزة ومتوقفة. لبدئها سجّلوا الدخول ووافقوا على {total} درهم
  إجمالًا، وبحد أقصى {daily} درهم يوميًا لكل منصة. هذه ميزانيتكم الخاصة وتُدفع
  للمنصات. لن يُصرف شيء قبل موافقتكم.
- `ads-order.needForm`
  EN: Your payment is received, but your ads form is not filled in yet. Please
  fill it in, so we can start your ads service.
  AR: استلمنا دفعتكم، لكن نموذج إعلاناتكم لم يُملأ بعد. يرجى ملؤه حتى نتمكن من
  بدء خدمة إعلاناتكم.
- `ads-order.notYours`
  EN: The {platform} ad account you linked is not one of your own, so we have
  not used it and nothing is started or spent. Please link an ad account that
  belongs to you.
  AR: حساب إعلانات {platform} الذي ربطتموه ليس حسابًا خاصًا بكم، لذلك لم
  نستخدمه ولم يبدأ أو يُصرف شيء. يرجى ربط حساب إعلانات يخصكم.
- `ads-order.paidAndStarting`
  EN: Your payment is received. We are setting up your ads service now and
  will ask you to link your own ad accounts.
  AR: استلمنا دفعتكم. نجهّز الآن خدمة إعلاناتكم وسنطلب منكم ربط حساباتكم
  الإعلانية الخاصة.
- `ads-order.payFirst`
  EN: Your ads service starts once the payment is made. Nothing is started or
  spent before then.
  AR: تبدأ خدمة الإعلانات بعد إتمام الدفع. لن يبدأ شيء ولن يُصرف شيء قبل ذلك.
- `ads-order.silenceReminder`
  EN: Your ads wait for you. If we hear nothing by {by} the wording goes ahead
  as shown. The money is never approved this way: you approve it yourself.
  AR: إعلاناتكم بانتظاركم. إن لم نسمع منكم قبل {by} نعتمد الصياغة كما عُرضت.
  أما المبلغ فلا يُعتمد بهذه الطريقة أبدًا: أنتم من توافقون عليه.

### ads-preflight (4 lines, gated)

- `ads-preflight.intro`
  EN: Before any money is spent, automated readers looked at your ads.
  AR: قبل صرف أي مبلغ، قرأت إعلاناتكم قارئات آلية.
- `ads-preflight.ranked`
  EN: Within each platform the ads are shown best first.
  AR: تُعرض الإعلانات في كل منصة من الأفضل إلى الأضعف.
- `ads-preflight.held`
  EN: An ad that makes a claim we would not run, such as a promise of results,
  is shown last; we suggest asking us to change it.
  AR: الإعلان الذي يتضمن ادعاءً لا نقبل نشره، مثل وعد بنتائج، يُعرض أخيرًا،
  ونقترح أن تطلبوا منا تغييره.
- `ads-preflight.outro`
  EN: This is advice, not a promise of results: the readers are automated, and
  only your own figures will show what works. You decide which ads to approve.
  AR: هذه نصيحة وليست وعدًا بنتائج: القارئات آليات، وأرقامكم أنتم وحدها تبيّن
  ما ينفع. القرار لكم في أي الإعلانات توافقون عليه.

### ads-preview (5 lines, gated)

- `ads-preview.standIn`
  EN: Fresh and made for you. Order today.
  AR: طازج ومصنوع لكم. قدّموا طلبكم اليوم.
- `ads-preview.platformLine`
  EN: {name} up to AED {daily} a day for {days} days (AED {total})
  AR: ‏{name}: بحد أقصى {daily} درهم في اليوم، وعدد الأيام: {days} (الإجمالي
  {total} درهم)
- `ads-preview.plan`
  EN: Your ads plan is ready to see. Budget: AED {total} in all, from {start}:
  {platforms}. Your ads: {ads}. Sign in and open the link to approve an ad or
  tell us what to change. It is your own budget, paid to the platforms;
  nothing is spent until you approve it.
  AR: خِطَّة إعلاناتكم جاهزة للمعاينة. الميزانية {total} درهم إجمالًا ابتداءً
  من {start}: {platforms}. إعلاناتكم: {ads}. سجّلوا الدخول وافتحوا الوصلة
  للموافقة على إعلان أو إخبارنا بما نغيّره. الميزانية ميزانيتكم الخاصة وتُدفع
  للمنصات، ولن يُصرف شيء قبل موافقتكم.
- `ads-preview.roundOk`
  EN: We are changing this ad as you asked (change {n} of 2).
  AR: نعدّل هذا الإعلان كما طلبتم (التعديل {n} من 2).
- `ads-preview.roundOut`
  EN: This ad has had its two changes. We would be glad to make you a new ad
  instead.
  AR: استُخدم تعديلا هذا الإعلان. يسعدنا أن نصنع لكم إعلانًا جديدًا بدلًا منه.

### ads-replies-door (4 lines, gated)

- `ads-replies-door.heldOne`
  EN: A message on your ads needs your own answer. We did not reply to it.
  Please read it and answer in your own words.
  AR: هناك رسالة على إعلاناتكم تحتاج إلى ردكم الشخصي. لم نرد عليها. يرجى
  قراءتها والرد بكلماتكم.
- `ads-replies-door.heldMany`
  EN: {n} messages on your ads need your own answer. We did not reply to them.
  Please read them and answer in your own words.
  AR: هناك رسائل على إعلاناتكم تحتاج إلى ردكم الشخصي، وعددها {n}. لم نرد
  عليها. يرجى قراءتها والرد بكلماتكم.
- `ads-replies-door.address`
  EN: Our address: {address}
  AR: عنواننا: {address}
- `ads-replies-door.hours`
  EN: Our hours: {hours}
  AR: ساعات عملنا: {hours}

### ads-replies (1 line, gated)

- `ads-replies.thanks`
  EN: Thank you, we are glad you wrote.
  AR: شكرا لك، يسعدنا تواصلك.

### ads-report (9 lines, gated)

- `ads-report.reach`
  EN: people reached
  AR: أشخاص وصلنا إليهم
- `ads-report.clicks`
  EN: clicks
  AR: نقرات
- `ads-report.results`
  EN: results
  AR: نتائج
- `ads-report.fresh`
  EN: new
  AR: جديد
- `ads-report.up`
  EN: up {c}%
  AR: ارتفاع {c}%
- `ads-report.down`
  EN: down {c}%
  AR: انخفاض {c}%
- `ads-report.bit`
  EN: {now} {label} (before {was}; {delta})
  AR: {now} {label} (قبل {was}؛ {delta})
- `ads-report.gap`
  EN: Where earlier figures are missing, we show none.
  AR: حيث تغيب أرقام سابقة، لا نعرض شيئًا.
- `ads-report.report`
  EN: Your first month of ads is complete ({from} to {to}). Spent AED {spent}
  of the AED {approved} you approved. This month beside the 30 days before we
  started: {lines}{gap} These are the figures each platform reports.{roi}
  AR: اكتمل شهركم الأول من الإعلانات ({from} إلى {to}). صُرف مبلغ {spent} درهم
  من مبلغ {approved} درهم الذي وافقتم عليه. هذا الشهر مقابل 30 يومًا قبل أن
  نبدأ: {lines}{gap} هذه هي الأرقام كما تعلنها كل منصة.{roi}

### ads-roi-return (11 lines, waiting)

- `ads-roi-return.costHead`
  EN: What was spent for each result, from what each platform showed for this
  month: {list}.
  AR: المصروف لكل نتيجة، مما أظهرته كل منصة لهذا الشهر: {list}.
- `ads-roi-return.costMore`
  EN: {place}: AED {cost} for each result (AED {spent} spent, {results}
  results);
  AR: {place}: {cost} درهم لكل نتيجة ({spent} درهم مصروفة و{results} نتيجة)؛
- `ads-roi-return.costLast`
  EN: {place}: AED {cost} for each result (AED {spent} spent, {results}
  results)
  AR: {place}: {cost} درهم لكل نتيجة ({spent} درهم مصروفة و{results} نتيجة)
- `ads-roi-return.costNone`
  EN: {place}: AED {spent} spent and no result shown, so there is nothing to
  divide by;
  AR: {place}: صُرف {spent} درهم ولم تظهر نتيجة، فلا يوجد ما نقسم عليه؛
- `ads-roi-return.costNoneLast`
  EN: {place}: AED {spent} spent and no result shown, so there is nothing to
  divide by
  AR: {place}: صُرف {spent} درهم ولم تظهر نتيجة، فلا يوجد ما نقسم عليه
- `ads-roi-return.creditHead`
  EN: Credit along your customers' recorded paths, by two methods (Markov: how
  many paths would be lost without the place; Shapley: an even split among the
  places each path met): {list}. This shows the places along the way, not what
  caused the sale or enquiry.
  AR: الفضل على مسارات عملائكم المسجلة، بطريقتين (طريقة الإزالة: كم مسارًا
  يضيع بدون المكان؛ شابلي: توزيع متساوٍ بين الأماكن التي مرّ بها كل مسار):
  {list}. وهو يبيّن الأماكن في الطريق، لا ما تسبب في الشراء أو الاستفسار.
- `ads-roi-return.creditMore`
  EN: {place}: about {markov}% by Markov and {shapley}% by Shapley{value};
  AR: {place}: نحو {markov}% بطريقة الإزالة و{shapley}% بطريقة شابلي{value}؛
- `ads-roi-return.creditLast`
  EN: {place}: about {markov}% by Markov and {shapley}% by Shapley{value}
  AR: {place}: نحو {markov}% بطريقة الإزالة و{shapley}% بطريقة شابلي{value}
- `ads-roi-return.creditValue`
  EN: , which credits it with about AED {low} to {high} of your recorded value
  for each dirham spent (our estimate)
  AR: ، أي ما يعادل نحو {low} إلى {high} درهم من القيمة المسجلة لديكم عن كل
  درهم مصروف (تقدير منا)
- `ads-roi-return.creditNoValue`
  EN: ; the value of your sales is not recorded, so credit for each dirham
  spent is not recorded
  AR: ؛ قيمة مبيعاتكم غير مسجلة، فالفضل عن كل درهم مصروف غير مسجل
- `ads-roi-return.creditNoShare`
  EN: Credit for each platform is not recorded: there are too few recorded
  customer paths.
  AR: الفضل لكل منصة غير مسجل: عدد مسارات العملاء المسجلة قليل جدًّا.

### ads-roi (21 lines, gated)

- `ads-roi.placeOther`
  EN: other places
  AR: أماكن أخرى
- `ads-roi.purchaseOne`
  EN: {n} purchase
  AR: عملية شراء ({n})
- `ads-roi.purchaseMany`
  EN: {n} purchases
  AR: عمليات شراء عددها {n}
- `ads-roi.enquiryOne`
  EN: {n} enquiry
  AR: استفسار ({n})
- `ads-roi.enquiryMany`
  EN: {n} enquiries
  AR: استفسارات عددها {n}
- `ads-roi.datesBetween`
  EN: between {from} and {to}
  AR: بين {from} و{to}
- `ads-roi.recordedOne`
  EN: Your records show {a} {dates}.
  AR: تُظهر سجلاتكم {a} {dates}.
- `ads-roi.recordedTwo`
  EN: Your records show {a} and {b} {dates}.
  AR: تُظهر سجلاتكم {a} و{b} {dates}.
- `ads-roi.valueLine`
  EN: The purchases are recorded at AED {value} in all.
  AR: القيمة الإجمالية للمشتريات المسجلة بالدرهم الإماراتي: {value}.
- `ads-roi.otherCurrency`
  EN: {count} in another currency are left out of that.
  AR: لا تدخل في هذا المبلغ عمليات الشراء بعملة أخرى، وعددها {count}.
- `ads-roi.sourcesOne`
  EN: The platforms showed {shown} result; your records show {counted}. They
  count differently, so we do not add them.
  AR: عدد النتائج التي أظهرتها المنصات {shown}، وعدد ما تُظهره سجلاتكم
  {counted}. تحتسب كل جهة بطريقتها، لذلك لا نجمع بينهما.
- `ads-roi.sourcesMany`
  EN: The platforms showed {shown} results; your records show {counted}. They
  count differently, so we do not add them.
  AR: عدد النتائج التي أظهرتها المنصات {shown}، وعدد ما تُظهره سجلاتكم
  {counted}. تحتسب كل جهة بطريقتها، لذلك لا نجمع بينهما.
- `ads-roi.shareFew`
  EN: There are too few recorded customer paths to share the credit between
  places.
  AR: عدد مسارات العملاء المسجلة قليل جدًّا لتوزيع الفضل بين الأماكن.
- `ads-roi.shareMore`
  EN: {place}: about {low}% to {high}%;
  AR: {place}: نحو {low}% إلى {high}%؛
- `ads-roi.shareLast`
  EN: {place}: about {low}% to {high}%
  AR: {place}: نحو {low}% إلى {high}%
- `ads-roi.shareList`
  EN: Our estimate of where your customers met you on the way to a sale or
  enquiry, shared by six common methods and shown as a range: {list}. This
  shows the places along the way, not what caused the sale or enquiry.
  AR: هذا تقديرنا لأماكن لقاء عملائكم بكم في الطريق إلى الشراء أو الاستفسار.
  حُسب وفق 6 طرق شائعة وعُرض في صورة نطاق: {list}. وهو يبيّن الأماكن في
  الطريق، لا ما تسبب في الشراء أو الاستفسار.
- `ads-roi.fewResults`
  EN: There are too few results to tell from chance. We will look again after
  next month's figures.
  AR: النتائج قليلة جدًّا فلا نستطيع تمييزها عن المصادفة. سننظر فيها مرة أخرى
  بعد أرقام الشهر القادم.
- `ads-roi.cannotSay`
  EN: We cannot say how much of this came from the ads.
  AR: لا نستطيع القول كم جاء من هذا من الإعلانات.
- `ads-roi.leftOne`
  EN: {n} record was left out: not valid, outside this month or repeated.
  AR: تُرك سجل ({n}): غير صالح أو خارج هذا الشهر أو مكرر.
- `ads-roi.leftMany`
  EN: {n} records were left out: not valid, outside this month or repeated.
  AR: تُركت سجلات عددها {n}: غير صالحة أو خارج هذا الشهر أو مكررة.
- `ads-roi.none`
  EN: Sales and enquiries are not measurable yet: no valid record of them was
  found for this month. To make it measurable, you will record each sale and
  enquiry, and how each customer heard of you, from {from}; we will read it
  after four weeks.
  AR: المبيعات والاستفسارات غير قابلة للقياس بعد: لم نجد سجلًّا صالحًا لها
  لهذا الشهر. لجعلها قابلة للقياس، ستسجلون كل عملية بيع واستفسار وكيف عرفكم كل
  عميل، ابتداءً من {from}؛ وسنقرأ ذلك بعد أربعة أسابيع.

### ads-run (5 lines, gated)

- `ads-run.warning`
  EN: Your ads have spent AED {spent} of the AED {cap} you approved. They
  pause by themselves at that amount; nothing goes beyond it.
  AR: صُرف مبلغ {spent} درهم من مبلغ {cap} درهم وافقتم عليه. تتوقف الحملات
  تلقائيًا عند هذا المبلغ ولا يُصرف شيء فوقه.
- `ads-run.days`
  EN: Your {name} ads have finished their {days} days and are paused. They
  spent AED {spent} of the AED {total} set.
  AR: انتهت أيام إعلانات {name} وعددها {days} وتوقفت. صُرف مبلغ {spent} درهم
  من مبلغ {total} درهم محدد.
- `ads-run.unreadable`
  EN: We could not read what your {name} ads spent, so we paused them to keep
  your budget safe. We are fixing it and will tell you before they start
  again.
  AR: لم نتمكن من قراءة ما صرفته إعلانات {name}، فأوقفناها لحماية ميزانيتكم.
  نعمل على إصلاح ذلك وسنخبركم قبل أن تعود.
- `ads-run.early`
  EN: This platform cannot hold a total by itself, so we stop it when one more
  day could pass the amount.
  AR: هذه المنصة لا تستطيع الالتزام بمبلغ إجمالي بنفسها، فنوقفها حين قد يتجاوز
  يوم آخر المبلغ.
- `ads-run.paused`
  EN: Your {name} ads have paused: they spent AED {spent} of the AED {total}
  you approved. Nothing more is spent.{early}
  AR: توقفت إعلانات {name}: صُرف مبلغ {spent} درهم من مبلغ {total} درهم وافقتم
  عليه. لن يُصرف شيء آخر.{early}

### app-finish (4 lines, gated)

- `app-finish.title`
  EN: Finish your pictures
  AR: لمسات أخيرة على صورك
- `app-finish.auto`
  EN: Auto level
  AR: ضبط المستويات تلقائيًا
- `app-finish.show`
  EN: Show
  AR: عرض
- `app-finish.export`
  EN: Export at two sizes
  AR: تصدير بحجمين

### app-orders (1 line, gated)

- `app-orders.study`
  EN: Your page study
  AR: دراسة صفحتك

### app-setup (4 lines, gated)

- `app-setup.choices`
  EN: Your choices
  AR: اختياراتك
- `app-setup.save`
  EN: Save your choices
  AR: حفظ الاختيارات
- `app-setup.connect`
  EN: What we ask you to connect
  AR: ما نطلب منك ربطه
- `app-setup.expect`
  EN: What to expect
  AR: ما يمكن توقعه

### app-start-ads (41 lines, gated)

- `app-start-ads.title`
  EN: Manage my paid ads
  AR: إدارة إعلاناتي المدفوعة
- `app-start-ads.lead`
  EN: Tell us where to advertise and what you want. You pay the ad platforms
  yourself; our fee is a separate amount.
  AR: أخبرنا أين تريد الإعلان وماذا تريد. أنت تدفع لمنصات الإعلان بنفسك،
  وأتعابنا مبلغ منفصل.
- `app-start-ads.saved`
  EN: Saved. We have your ads form.
  AR: تم الحفظ. وصلنا نموذج إعلاناتك.
- `app-start-ads.error`
  EN: The form could not be saved.
  AR: تعذر حفظ النموذج.
- `app-start-ads.platforms`
  EN: Where should we advertise?
  AR: أين نعلن لك؟
- `app-start-ads.account`
  EN: Your ad account (leave empty if you have none)
  AR: حسابك الإعلاني (اتركه فارغًا إن لم يكن لديك)
- `app-start-ads.goal`
  EN: What do you want most?
  AR: ما الذي تريده أكثر؟
- `app-start-ads.emirates`
  EN: Which emirates should the ads reach?
  AR: أي الإمارات يجب أن تصلها الإعلانات؟
- `app-start-ads.language`
  EN: Ad language
  AR: لغة الإعلان
- `app-start-ads.budget`
  EN: Monthly ad budget in AED (paid by you to the platforms)
  AR: ميزانية الإعلان الشهرية بالدرهم (تدفعها أنت للمنصات)
- `app-start-ads.budgetNote`
  EN: This is your own money, spent on the ad platforms. We never take it.
  AR: هذا مالك الخاص ينفق على منصات الإعلان. لا نأخذه أبدًا.
- `app-start-ads.leadPage`
  EN: Enquiries and bookings: your Facebook Page number
  AR: استفسارات وحجوزات: رقم صفحتك على Facebook
- `app-start-ads.leadForm`
  EN: Enquiries and bookings: your instant form number
  AR: استفسارات وحجوزات: رقم نموذجك الفوري
- `app-start-ads.leadLink`
  EN: Enquiries and bookings: the page people go to (https://)
  AR: استفسارات وحجوزات: الصفحة التي يذهب إليها الناس (https://)
- `app-start-ads.tier`
  EN: Package
  AR: الباقة
- `app-start-ads.tierOpen`
  EN: Decide later
  AR: أقرر لاحقًا
- `app-start-ads.save`
  EN: Save my ads form
  AR: حفظ نموذج إعلاناتي
- `app-start-ads.platform.meta`
  EN: Facebook and Instagram
  AR: Facebook و Instagram
- `app-start-ads.platform.tiktok`
  EN: TikTok
  AR: TikTok
- `app-start-ads.platform.snapchat`
  EN: Snapchat
  AR: Snapchat
- `app-start-ads.platform.linkedin`
  EN: LinkedIn
  AR: LinkedIn
- `app-start-ads.platform.x`
  EN: X
  AR: X
- `app-start-ads.goals.enquiries`
  EN: Enquiries
  AR: استفسارات
- `app-start-ads.goals.sales`
  EN: Sales
  AR: مبيعات
- `app-start-ads.goals.visits`
  EN: Visits
  AR: زيارات
- `app-start-ads.goals.followers`
  EN: Followers
  AR: متابعون
- `app-start-ads.goals.bookings`
  EN: Bookings
  AR: حجوزات
- `app-start-ads.goals.awareness`
  EN: Awareness
  AR: الوعي بالعلامة
- `app-start-ads.emirate.abu-dhabi`
  EN: Abu Dhabi
  AR: أبوظبي
- `app-start-ads.emirate.dubai`
  EN: Dubai
  AR: دبي
- `app-start-ads.emirate.sharjah`
  EN: Sharjah
  AR: الشارقة
- `app-start-ads.emirate.ajman`
  EN: Ajman
  AR: عجمان
- `app-start-ads.emirate.umm-al-quwain`
  EN: Umm Al Quwain
  AR: أم القيوين
- `app-start-ads.emirate.ras-al-khaimah`
  EN: Ras Al Khaimah
  AR: رأس الخيمة
- `app-start-ads.emirate.fujairah`
  EN: Fujairah
  AR: الفجيرة
- `app-start-ads.languages.english`
  EN: English
  AR: الإنجليزية
- `app-start-ads.languages.modern-standard-arabic`
  EN: Modern Standard Arabic
  AR: العربية الفصحى
- `app-start-ads.languages.emirati-arabic`
  EN: Emirati Arabic
  AR: العربية الإماراتية
- `app-start-ads.tiers.start`
  EN: Start
  AR: البداية
- `app-start-ads.tiers.grow`
  EN: Grow
  AR: النمو
- `app-start-ads.tiers.everywhere`
  EN: Everywhere
  AR: في كل مكان

### app-start-social (38 lines, gated)

- `app-start-social.instagram`
  EN: Instagram
  AR: Instagram
- `app-start-social.facebook`
  EN: Facebook
  AR: Facebook
- `app-start-social.tiktok`
  EN: TikTok
  AR: TikTok
- `app-start-social.youtube`
  EN: YouTube
  AR: YouTube
- `app-start-social.x`
  EN: X
  AR: X
- `app-start-social.linkedin`
  EN: LinkedIn
  AR: LinkedIn
- `app-start-social.snapchat`
  EN: Snapchat
  AR: Snapchat
- `app-start-social.google-business-profile`
  EN: Google Business Profile
  AR: Google Business Profile
- `app-start-social.be-known-by-more-people`
  EN: Be known by more people
  AR: التعريف بنشاطي لجمهور أوسع
- `app-start-social.grow-my-followers`
  EN: Grow my followers
  AR: زيادة المتابعين
- `app-start-social.get-more-enquiries`
  EN: Get more enquiries
  AR: الحصول على استفسارات أكثر
- `app-start-social.get-more-orders`
  EN: Get more orders
  AR: الحصول على طلبات أكثر
- `app-start-social.bring-people-to-my-shop`
  EN: Bring people to my shop
  AR: جذب الزوار إلى متجري
- `app-start-social.launch-something-new`
  EN: Launch something new
  AR: إطلاق منتج أو خدمة جديدة
- `app-start-social.package-1`
  EN: Package 1
  AR: الباقة 1
- `app-start-social.package-2`
  EN: Package 2
  AR: الباقة 2
- `app-start-social.set-up-your-content`
  EN: Set up your content
  AR: إعداد المحتوى الخاص بك
- `app-start-social.platforms`
  EN: Platforms
  AR: المنصات
- `app-start-social.handle`
  EN: Handle
  AR: اسم الحساب
- `app-start-social.your-goal`
  EN: Your goal
  AR: هدفك
- `app-start-social.how-many-posts`
  EN: How many posts
  AR: عدد المنشورات
- `app-start-social.save`
  EN: Save
  AR: حفظ
- `app-start-social.your-price`
  EN: Your price
  AR: السعر
- `app-start-social.a-month-paid-in-advance`
  EN: a month, paid in advance
  AR: شهريًا، يُدفع مقدّمًا
- `app-start-social.pay-now`
  EN: Pay now
  AR: ادفع الآن
- `app-start-social.you-can-pay-once-your-brief`
  EN: You can pay once your brief is confirmed.
  AR: يمكنك الدفع بعد تأكيد الملخص.
- `app-start-social.saved`
  EN: Saved
  AR: تم الحفظ
- `app-start-social.we-have-your-choices-the-next`
  EN: We have your choices. The next step is a short chat about your photos,
  music and voice.
  AR: وصلتنا اختياراتك. الخطوة التالية محادثة قصيرة عن صورك وموسيقاك وصوتك.
- `app-start-social.your-page-study-starts-once-payment`
  EN: Your page study starts once payment is received.
  AR: تبدأ دراسة صفحتك فور استلام الدفعة.
- `app-start-social.there-is-no-order-to-set`
  EN: There is no order to set up yet.
  AR: لا يوجد طلب لإعداده بعد.
- `app-start-social.give-the-handle-for`
  EN: Give the handle for
  AR: أدخل اسم الحساب لمنصة
- `app-start-social.give-the-handle-not-a-link`
  EN: Give the handle, not a link, for
  AR: أدخل اسم الحساب، لا الرابط، لمنصة
- `app-start-social.tick-at-least-one-platform`
  EN: Tick at least one platform.
  AR: حدّد منصة واحدة على الأقل.
- `app-start-social.choose-a-goal`
  EN: Choose a goal.
  AR: اختر هدفًا.
- `app-start-social.choose-a-package`
  EN: Choose a package.
  AR: اختر باقة.
- `app-start-social.this-order-is-already-set-up`
  EN: This order is already set up.
  AR: تم إعداد هذا الطلب من قبل.
- `app-start-social.too-many-tries-please-wait-a`
  EN: Too many tries. Please wait a little.
  AR: محاولات كثيرة. يرجى الانتظار قليلًا.
- `app-start-social.this-could-not-be-saved-please`
  EN: This could not be saved. Please try again.
  AR: تعذّر الحفظ. يرجى المحاولة مرة أخرى.

### app-study (25 lines, gated)

- `app-study.studying-your-page`
  EN: Studying your page
  AR: ندرس صفحتك
- `app-study.your-page-study`
  EN: Your page study
  AR: دراسة صفحتك
- `app-study.what-you-made`
  EN: What you made
  AR: ما نشرتَه
- `app-study.the-bar-to-beat`
  EN: The bar to beat
  AR: المستوى الذي نتفوق عليه
- `app-study.pages-read`
  EN: Pages read
  AR: الصفحات التي قرأناها
- `app-study.we-could-not-read-your-page`
  EN: We could not read your page
  AR: تعذّرت قراءة صفحتك
- `app-study.not-read`
  EN: not read
  AR: لم تُقرأ
- `app-study.pieces-read`
  EN: pieces read
  AR: منشورات تمت قراءتها
- `app-study.posts-a-week`
  EN: posts a week
  AR: منشورات في الأسبوع
- `app-study.could-not-be-read`
  EN: Could not be read
  AR: تعذّرت قراءتها
- `app-study.words-0`
  EN: Opening your page
  AR: نفتح صفحتك
- `app-study.words-1`
  EN: Reading your latest posts and reels
  AR: نقرأ آخر منشوراتك ومقاطعك
- `app-study.words-2`
  EN: Looking at what your neighbours post
  AR: ننظر فيما ينشره منافسوك
- `app-study.words-3`
  EN: Finding the bar to beat
  AR: نحدد المستوى الذي نتفوق عليه
- `app-study.words-4`
  EN: Writing your report
  AR: نكتب تقريرك
- `app-study.why-no-form`
  EN: Your order form has not been saved yet.
  AR: لم يُحفظ نموذج طلبك بعد.
- `app-study.why-no-handle`
  EN: We did not find a valid Instagram page name in your form.
  AR: لم نجد في نموذجك اسم صفحة Instagram صالحًا.
- `app-study.metric-perWeek`
  EN: Posts a week
  AR: منشورات في الأسبوع
- `app-study.metric-reelShare`
  EN: Share of reels
  AR: نسبة المقاطع
- `app-study.metric-medianLikes`
  EN: Median likes
  AR: وسيط الإعجابات
- `app-study.metric-hookShare`
  EN: Reels that change in the first two seconds
  AR: مقاطع تتغير في أول ثانيتين
- `app-study.metric-medianShots`
  EN: Median shots per reel
  AR: وسيط اللقطات في المقطع
- `app-study.limit-0`
  EN: Only the newest posts of a page are read.
  AR: نقرأ أحدث منشورات الصفحة فقط.
- `app-study.limit-1`
  EN: No reach and no comment text are read.
  AR: لا نقرأ الوصول ولا نصوص التعليقات.
- `app-study.limit-2`
  EN: Sound is as heard by the reading model and is unverified.
  AR: الصوت كما سمعه النموذج القارئ ولم يُتحقق منه.

### brand-guide (110 lines, gated)

- `brand-guide.t001`
  EN: Brand guidelines
  AR: دليل الهوية البصرية
- `brand-guide.t002`
  EN: Mark on its grid
  AR: الشعار على شبكته
- `brand-guide.t003`
  EN: Clear space
  AR: المساحة الآمنة
- `brand-guide.t004`
  EN: Edition 1
  AR: الإصدار 1
- `brand-guide.t005`
  EN: The mark, the colour, the type and the rules for using them.
  AR: الشعار والألوان والخطوط وقواعد استخدامها.
- `brand-guide.t006`
  EN: Cover
  AR: الغلاف
- `brand-guide.t007`
  EN: The idea
  AR: الفكرة
- `brand-guide.t008`
  EN: The logo
  AR: الشعار
- `brand-guide.t009`
  EN: Clear space and size
  AR: المساحة الآمنة والحجم
- `brand-guide.t010`
  EN: Logo family
  AR: عائلة الشعار
- `brand-guide.t011`
  EN: Colour
  AR: الألوان
- `brand-guide.t012`
  EN: Colour pairs
  AR: أزواج الألوان
- `brand-guide.t013`
  EN: Type
  AR: الخطوط
- `brand-guide.t014`
  EN: Imagery
  AR: الصور
- `brand-guide.t015`
  EN: Brand device
  AR: العنصر المميز
- `brand-guide.t016`
  EN: In use
  AR: في الاستخدام
- `brand-guide.t017`
  EN: Misuse
  AR: الاستخدام الخاطئ
- `brand-guide.t018`
  EN: Checklist
  AR: قائمة التحقق
- `brand-guide.t019`
  EN: 01 The idea
  AR: 01 الفكرة
- `brand-guide.t020`
  EN: 02 The logo
  AR: 02 الشعار
- `brand-guide.t021`
  EN: 03 Space and size
  AR: 03 المساحة والحجم
- `brand-guide.t022`
  EN: 04 The family
  AR: 04 العائلة
- `brand-guide.t023`
  EN: 05 Colour
  AR: 05 الألوان
- `brand-guide.t024`
  EN: 06 Colour in use
  AR: 06 الألوان في الاستخدام
- `brand-guide.t025`
  EN: 07 Type
  AR: 07 الخطوط
- `brand-guide.t026`
  EN: 08 Imagery
  AR: 08 الصور
- `brand-guide.t027`
  EN: 09 The device
  AR: 09 العنصر المميز
- `brand-guide.t028`
  EN: 10 In use
  AR: 10 في الاستخدام
- `brand-guide.t029`
  EN: 11 Misuse
  AR: 11 الاستخدام الخاطئ
- `brand-guide.t030`
  EN: Our signature
  AR: توقيعنا البصري
- `brand-guide.t031`
  EN: Reversed on ink
  AR: معكوس على الخلفية الداكنة
- `brand-guide.t032`
  EN: Reversed on the main colour
  AR: معكوس على اللون الرئيسي
- `brand-guide.t033`
  EN: One colour
  AR: لون واحد
- `brand-guide.t034`
  EN: Room to breathe
  AR: مساحة للتنفس
- `brand-guide.t035`
  EN: One mark, five ways
  AR: شعار واحد بخمس صيغ
- `brand-guide.t036`
  EN: The palette
  AR: لوحة الألوان
- `brand-guide.t037`
  EN: Pairs that read
  AR: أزواج مقروءة
- `brand-guide.t038`
  EN: AA pass
  AR: يجتاز AA
- `brand-guide.t039`
  EN: below AA
  AR: دون AA
- `brand-guide.t040`
  EN: How pictures look
  AR: شكل الصور
- `brand-guide.t041`
  EN: The mark as a pattern
  AR: الشعار نمطًا
- `brand-guide.t042`
  EN: Repeat
  AR: تكرار
- `brand-guide.t043`
  EN: Crop
  AR: اقتطاع
- `brand-guide.t044`
  EN: Orbit
  AR: مدار
- `brand-guide.t048`
  EN: The system at work
  AR: النظام في العمل
- `brand-guide.t049`
  EN: Business card, front and back
  AR: بطاقة العمل، وجه وظهر
- `brand-guide.t050`
  EN: Avatar and app icon
  AR: الصورة الشخصية وأيقونة التطبيق
- `brand-guide.t052`
  EN: Letterhead
  AR: الورق الرسمي
- `brand-guide.t053`
  EN: What not to do
  AR: ما لا يجوز فعله
- `brand-guide.t054`
  EN: Before it goes out
  AR: قبل النشر
- `brand-guide.t055`
  EN: Five checks
  AR: خمس نقاط للتحقق
- `brand-guide.t056`
  EN: The right lockup for the space
  AR: الصيغة المناسبة للمساحة
- `brand-guide.t057`
  EN: Clear space kept on every side
  AR: المساحة الآمنة محفوظة من كل جانب
- `brand-guide.t058`
  EN: Colours from the palette only
  AR: ألوان اللوحة فقط
- `brand-guide.t059`
  EN: Text passes the contrast pairs
  AR: النص يجتاز أزواج التباين
- `brand-guide.t060`
  EN: Nothing stretched, rotated or shadowed
  AR: لا شيء ممدود أو مائل أو مظلل
- `brand-guide.t061`
  EN: Trade mark registrability is for the client to check with a
  professional.
  AR: قابلية تسجيل العلامة التجارية يتحقق منها العميل مع مختص.
- `brand-guide.t062`
  EN: Hierarchy
  AR: التدرج
- `brand-guide.t063`
  EN: Heading one
  AR: عنوان رئيسي
- `brand-guide.t064`
  EN: Heading two, a line to lead in
  AR: عنوان فرعي يمهّد للنص
- `brand-guide.t065`
  EN: Body text sets at a comfortable measure and leaves room around it.
  Contrast stays above the AA line.
  AR: يُضبط النص الأساسي بعرض سطر مريح ويترك حوله مساحة، ويبقى التباين فوق حدّ
  AA.
- `brand-guide.t066`
  EN: Caption and label
  AR: التعليق والوسم
- `brand-guide.t067`
  EN: Name Surname
  AR: الاسم الكامل
- `brand-guide.t068`
  EN: Title
  AR: المسمى الوظيفي
- `brand-guide.t069`
  EN: Keep the subject sharp and the ground simple
  AR: اجعل الموضوع واضحًا والخلفية بسيطة
- `brand-guide.t070`
  EN: Leave room for the lockup inside its clear space
  AR: اترك مكانًا للشعار ضمن مساحته الآمنة
- `brand-guide.t071`
  EN: Let the palette show up as accents, never as a filter
  AR: دع الألوان تظهر لمسات، لا فلترًا
- `brand-guide.t072`
  EN: The mark on its 100-unit grid. The dashed frame is its clear space.
  AR: الشعار على شبكته المؤلفة من 100 وحدة. الإطار المتقطع هو مساحته الآمنة.
- `brand-guide.t073`
  EN: The bar shows the proportion each colour carries on a page. CMYK values
  are a starting point for a printer's proof, not exact.
  AR: يبيّن الشريط نسبة كل لون في الصفحة. قيم CMYK نقطة انطلاق لبروفة المطبعة
  وليست دقيقة.
- `brand-guide.t074`
  EN: Full lockup, in print
  AR: الشعار الكامل في الطباعة
- `brand-guide.t075`
  EN: Full lockup on screen, true size at 1280 px
  AR: الشعار الكامل على الشاشة، بحجمه الحقيقي عند 1280 بكسل
- `brand-guide.t076`
  EN: The mark alone, true size at 1280 px
  AR: الرمز وحده، بحجمه الحقيقي عند 1280 بكسل
- `brand-guide.t077`
  EN: Use the horizontal lockup unless the space is square, or the line must
  read right to left.
  AR: استخدم الصيغة الأفقية ما لم تكن المساحة مربعة أو كان السطر يُقرأ من
  اليمين إلى اليسار.
- `brand-guide.t078`
  EN: AA needs 4.5:1 for text and 3:1 for large text and graphics.
  AR: يتطلب AA نسبة 4.5:1 للنص و3:1 للنص الكبير والرسوم.
- `brand-guide.t079`
  EN: mark: Avatars, app icons, favicons
  AR: الرمز: الصور الشخصية وأيقونات التطبيقات وأيقونات تبويب المتصفح
- `brand-guide.t082`
  EN: arabic: Arabic documents, set right to left
  AR: عربي: المستندات العربية من اليمين إلى اليسار
- `brand-guide.m-stretch-it`
  EN: Do not stretch it
  AR: لا تمدّده
- `brand-guide.m-squash-it`
  EN: Do not squash it
  AR: لا تضغطه
- `brand-guide.m-rotate-it`
  EN: Do not rotate it
  AR: لا تُدِرْه
- `brand-guide.m-add-a-shadow`
  EN: Do not add a shadow
  AR: لا تضف ظلًا
- `brand-guide.m-recolour-it-outside-the-palett`
  EN: Do not recolour it outside the palette
  AR: لا تغيّر ألوانه خارج اللوحة
- `brand-guide.m-set-it-on-a-busy-ground`
  EN: Do not set it on a busy ground
  AR: لا تضعه على خلفية مزدحمة
- `brand-guide.m-set-it-in-a-colour-that-fades`
  EN: Do not set it in a colour that fades into the ground
  AR: لا تضعه بلون يذوب في الخلفية
- `brand-guide.m-crowd-it-keep-the-clear-space`
  EN: Do not crowd it: keep the clear space
  AR: لا تزاحمه: حافظ على المساحة الآمنة
- `brand-guide.k-mark`
  EN: mark
  AR: الرمز
- `brand-guide.k-horizontal`
  EN: horizontal
  AR: أفقي
- `brand-guide.k-stacked`
  EN: stacked
  AR: عمودي
- `brand-guide.k-arabic`
  EN: arabic
  AR: عربي
- `brand-guide.k-bilingual`
  EN: bilingual
  AR: ثنائي اللغة
- `brand-guide.v-colour`
  EN: colour
  AR: ملوّن
- `brand-guide.v-reversed`
  EN: reversed
  AR: معكوس
- `brand-guide.v-one-colour`
  EN: one-colour
  AR: لون واحد
- `brand-guide.v-black`
  EN: black
  AR: أسود
- `brand-guide.r-one-mark`
  EN: {a}: one mark, one palette, one voice
  AR: ‏{a}: شعار واحد ولوحة ألوان واحدة وصوت واحد
- `brand-guide.r-grid`
  EN: The mark is built on a {a}-unit grid, so it can be redrawn at any size
  without losing its proportions. Everything in these pages follows from it.
  AR: بُني الشعار على شبكة من {a} وحدة، فيمكن إعادة رسمه بأي حجم دون أن تختل
  نسبه. وكل ما في هذه الصفحات يستمد منه.
- `brand-guide.r-keep`
  EN: Keep {a}x clear on every side. x is {b}% of the mark's height ({c} units
  on this artboard).
  AR: اترك مساحة {a}x خالية من كل جانب. x يساوي {b}% من ارتفاع الشعار ({c}
  وحدة على هذه اللوحة).
- `brand-guide.r-mm`
  EN: {a} mm wide
  AR: عرض {a} مم
- `brand-guide.r-px-wide`
  EN: {a} px wide
  AR: عرض {a} بكسل
- `brand-guide.r-px`
  EN: {a} px
  AR: ‏{a} بكسل
- `brand-guide.r-contrast-text`
  EN: text; needs {a}:1
  AR: نص؛ يتطلب {a}:1
- `brand-guide.r-contrast-large-text`
  EN: large-text; needs {a}:1
  AR: نص كبير؛ يتطلب {a}:1
- `brand-guide.r-contrast-graphic`
  EN: graphic; needs {a}:1
  AR: عنصر رسومي؛ يتطلب {a}:1
- `brand-guide.r-lockup`
  EN: {a} {k} ({v})
  AR: {a}، {k} ({v})
- `brand-guide.r-device`
  EN: {a} brand device, {k}
  AR: ‏{a}، العنصر المميز، {k}
- `brand-guide.r-guide`
  EN: {a}: brand guide
  AR: ‏{a}: دليل الهوية البصرية
- `brand-guide.r-on`
  EN: {a} on {b}
  AR: ‏{a} على {b}
- `brand-guide.r-headings`
  EN: Headings and body. {a}
  AR: للعناوين والنص. {a}
- `brand-guide.d-tile`
  EN: tile
  AR: تكرار
- `brand-guide.d-crop`
  EN: crop
  AR: اقتطاع
- `brand-guide.d-orbit`
  EN: orbit
  AR: مدار

### cities (8 lines, gated)

- `cities.abu-dhabi`
  EN: Abu Dhabi
  AR: أبوظبي
- `cities.al-ain`
  EN: Al Ain
  AR: العين
- `cities.dubai`
  EN: Dubai
  AR: دبي
- `cities.sharjah`
  EN: Sharjah
  AR: الشارقة
- `cities.ajman`
  EN: Ajman
  AR: عجمان
- `cities.ras-al-khaimah`
  EN: Ras Al Khaimah
  AR: رأس الخيمة
- `cities.fujairah`
  EN: Fujairah
  AR: الفجيرة
- `cities.umm-al-quwain`
  EN: Umm Al Quwain
  AR: أم القيوين

### client-questions (6 lines, gated)

- `client-questions.ask`
  EN: Question about your order: {q}
  AR: لدينا سؤال عن طلبكم: {q}
- `client-questions.why`
  EN: Why we ask: {q}
  AR: سبب السؤال: {q}
- `client-questions.blocking`
  EN: Some of our work waits for your answer.
  AR: يتوقف جزء من عملنا على إجابتكم.
- `client-questions.reminder`
  EN: Gentle reminder, still waiting for you. 
  AR: تذكير لطيف: لا يزال هذا السؤال بانتظار ردكم. 
- `client-questions.tapChoice`
  EN: Tap one answer, or reply in your own words.
  AR: اختاروا إجابة بنقرة واحدة، أو اكتبوا ردكم بكلماتكم.
- `client-questions.tapFree`
  EN: Reply in your own words.
  AR: اكتبوا ردكم بكلماتكم.

### email-footer (1 line, gated)

- `email-footer.unsubscribe`
  EN: Unsubscribe
  AR: إلغاء الاشتراك

### expectation (1 line, gated)

- `expectation.text`
  EN: Tick the kinds of content and enter the content budget to see what your
  period is expected to hold: how many pieces of each kind and, for video and
  voice, how long each is. This is an estimate. The plan you approve states
  the final numbers.
  AR: اختر أنواع المحتوى وأدخل ميزانية إنتاج المحتوى لترى ما يُتوقع أن تشمله
  الفترة التي اخترتها: عدد القطع من كل نوع، ومدة كل قطعة في الفيديو والصوت.
  هذا تقدير فقط، والخطة التي توافق عليها تذكر الأرقام النهائية.

### guide-ae (10 lines, gated)

- `guide-ae.title`
  EN: .ae domain names: point your domain name to your website
  AR: أسماء النطاقات `.ae`: توجيه اسم النطاق إلى موقعك
- `guide-ae.intro`
  EN: Names ending in `.ae` are bought through registrars that the UAE
  registry accredits. The steps are the same whichever accredited registrar
  you use.
  AR: تُشترى الأسماء المنتهية باللاحقة `.ae` عبر شركات تسجيل معتمدة لدى سجل
  النطاقات في دولة الإمارات. والخطوات واحدة أيًّا كانت شركة التسجيل المعتمدة
  التي تستخدمها.
- `guide-ae.s1`
  EN: Find your registrar. If you have none yet, the TDRA publishes a list of
  accredited registrars on its `aeDA` pages. The UAE list we read (last
  updated 20/08/2025) shows du, Etisalat, BUZINESSWARE, Gate Hills, Host
  Arabia and AEserver, and it has further tabs for brand protectors and
  international registrars. The list is not a recommendation.
  AR: حدّد شركة التسجيل لديك. وإن لم تكن لديك شركة بعد، فتنشر الهيئة العامة
  لتنظيم قطاع الاتصالات والحكومة الرقمية (TDRA) قائمة بالشركات المعتمدة في
  صفحات `aeDA`. وتُظهر القائمة الإماراتية التي قرأناها (آخر تحديث 20/08/2025)
  du، وEtisalat، وBUZINESSWARE، وGate Hills، وHost Arabia، وAEserver، وفيها
  تبويبات أخرى لحماة العلامات التجارية والشركات الدولية. والقائمة ليست توصية.
- `guide-ae.s2`
  EN: Sign in to your registrar's client area and open the list of your domain
  names.
  AR: سجّل الدخول إلى منطقة العملاء لدى شركة التسجيل وافتح قائمة أسماء
  نطاقاتك.
- `guide-ae.s3`
  EN: Open your `.ae` domain name and find where its DNS records are edited.
  It depends on where your name servers point: the registrar's `DNS
  Management`, your host's `Zone Editor` in cPanel, or another provider such
  as Cloudflare.
  AR: افتح اسم نطاقك `.ae` وابحث عن موضع تعديل سجلات DNS الخاصة به. ويتوقف ذلك
  على الجهة التي تشير إليها خوادم الأسماء: أداة «DNS Management» لدى شركة
  التسجيل، أو «Zone Editor» في cPanel لدى جهة الاستضافة، أو مزوّد آخر مثل
  Cloudflare.
- `guide-ae.s4`
  EN: If the registrar asks whether to create DNS for the domain name,
  confirm. No record works until that is done.
  AR: إذا سألتك شركة التسجيل عن إنشاء DNS لاسم النطاق فأكّد ذلك؛ إذ لا يعمل أي
  سجل قبل ذلك.
- `guide-ae.s5`
  EN: Add the `A` record for the main name and the `CNAME` record for `www`
  with the values from your host, then save.
  AR: أضف سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www` بالقيم التي زوّدتك
  بها جهة الاستضافة، ثم احفظ.
- `guide-ae.s6`
  EN: Wait. At one registrar whose help page we read, changes usually work
  within a couple of hours.
  AR: انتظر قليلًا؛ فقد ذكرت صفحة المساعدة لدى إحدى شركات التسجيل التي اطلعنا
  عليها أن التغييرات تسري عادةً خلال ساعتين تقريبًا.
- `guide-ae.n1`
  EN: Editing or deleting the wrong `A` or `MX` record can take your website
  or email offline. If you are not sure, ask your registrar's support to add
  the records for you.
  AR: قد يؤدي تعديل سجل `A` أو `MX` الخاطئ أو حذفه إلى توقف موقعك أو بريدك
  الإلكتروني. وإن لم تكن متأكدًا فاطلب من دعم شركة التسجيل أن يضيف السجلات
  نيابةً عنك.
- `guide-ae.n2`
  EN: Each registrar has its own screens. If yours is not shown here, look for
  `DNS`, `DNS Management` or `Zone Editor` in the settings of the domain name.
  AR: لكل شركة تسجيل شاشاتها الخاصة. فإن لم تكن شركتك مذكورة هنا فابحث عن
  «DNS» أو «DNS Management» أو «Zone Editor» في إعدادات اسم النطاق.

### guide-check (11 lines, gated)

- `guide-check.title`
  EN: Check that your website is live
  AR: تحقّق من أن موقعك يعمل
- `guide-check.intro`
  EN: When the DNS records have had time to spread, check that your domain
  name opens your website, that it is secure, and that every page works.
  AR: بعد أن تأخذ سجلات DNS وقتها في الانتشار، تحقّق من أن اسم نطاقك يفتح
  موقعك، وأنه آمن، وأن كل صفحة تعمل.
- `guide-check.s1`
  EN: Wait for the time your registrar gave. It is often under an hour and can
  be up to 48 hours.
  AR: انتظر المدة التي ذكرتها شركة التسجيل؛ فهي غالبًا أقل من ساعة وقد تصل إلى
  48 ساعة.
- `guide-check.s2`
  EN: Open `https://yourdomain.ae` and `https://www.yourdomain.ae` in a
  private browser window. Both should open your website.
  AR: افتح `https://yourdomain.ae` و`https://www.yourdomain.ae` في نافذة متصفح
  خاصة. ينبغي أن يفتح كلاهما موقعك.
- `guide-check.s3`
  EN: Look for the padlock beside the address. If the browser warns about the
  connection, read the HTTPS page.
  AR: ابحث عن القفل بجانب العنوان. وإذا حذّر المتصفح من الاتصال فاقرأ صفحة
  HTTPS.
- `guide-check.s4`
  EN: Test on your phone using mobile data instead of your Wi-Fi. Your own
  network may still remember the old address.
  AR: جرّب على هاتفك باستخدام بيانات الجوال بدلًا من شبكة الواي فاي؛ فقد تتذكر
  شبكتك الخاصة العنوان القديم.
- `guide-check.s5`
  EN: Optional: in a command window run `nslookup yourdomain.ae`. The answer
  should show the address from your host.
  AR: اختياري: في نافذة أوامر شغّل `nslookup yourdomain.ae`. ينبغي أن تُظهر
  الإجابة العنوان الذي زوّدتك به جهة الاستضافة.
- `guide-check.s6`
  EN: Open every page. Check the pictures, the menu links, any forms and both
  the English and Arabic versions.
  AR: افتح كل صفحة. وتحقق من الصور وروابط القائمة وأي نماذج، ومن النسختين
  الإنجليزية والعربية.
- `guide-check.s7`
  EN: If something is wrong, note the page and what you see, and tell us.
  AR: إذا وجدت خللًا فدوّن الصفحة وما تراه، وأخبرنا به.
- `guide-check.n1`
  EN: Your browser may keep an old copy. Press `Ctrl+F5` on Windows or
  `Cmd+Shift+R` on a Mac to load the page again.
  AR: قد يحتفظ متصفحك بنسخة قديمة. اضغط `Ctrl+F5` في Windows أو `Cmd+Shift+R`
  في Mac لتحميل الصفحة من جديد.
- `guide-check.n2`
  EN: Do not worry if it does not work at once. Waiting is normal after a DNS
  change.
  AR: لا تقلق إن لم يعمل الموقع فورًا؛ فالانتظار أمر طبيعي بعد تغيير DNS.

### guide-cloudflare-pages (12 lines, gated)

- `guide-cloudflare-pages.title`
  EN: Cloudflare Pages: publish your website and add your domain
  AR: ‏Cloudflare Pages: نشر موقعك وإضافة اسم نطاقك
- `guide-cloudflare-pages.intro`
  EN: Cloudflare Pages publishes a prebuilt website folder by drag and drop.
  The site is served at an address ending in `pages.dev`. You can then add
  your own domain name.
  AR: تنشر Cloudflare Pages مجلد موقع جاهزًا بالسحب والإفلات. ويُقدَّم الموقع
  على عنوان ينتهي باللاحقة `pages.dev`، ثم يمكنك إضافة اسم نطاقك الخاص.
- `guide-cloudflare-pages.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلدًا جديدًا وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-cloudflare-pages.s2`
  EN: In the Cloudflare dashboard go to `Workers & Pages`.
  AR: في لوحة تحكم Cloudflare انتقل إلى «Workers & Pages».
- `guide-cloudflare-pages.s3`
  EN: Select `Create application`, then `Get started`, then `Drag and drop
  your files`.
  AR: اختر «Create application»، ثم «Get started»، ثم «Drag and drop your
  files».
- `guide-cloudflare-pages.s4`
  EN: Type a project name, drag in your folder and select `Deploy site`.
  AR: اكتب اسم المشروع، واسحب مجلدك وأفلته، ثم اختر «Deploy site».
- `guide-cloudflare-pages.s5`
  EN: Your website is served at `<project name>.pages.dev`. Open it and check
  the pages.
  AR: يُقدَّم موقعك على العنوان `<project name>.pages.dev`. افتحه وتحقق من
  الصفحات.
- `guide-cloudflare-pages.s6`
  EN: To use your own domain name, open your project, then `Custom domains`.
  Select `Set up a custom domain`, type the domain name and select `Continue`.
  AR: لاستخدام اسم نطاقك افتح مشروعك ثم «Custom domains». اختر «Set up a
  custom domain»، واكتب اسم النطاق، ثم اختر «Continue».
- `guide-cloudflare-pages.s7`
  EN: For a main name, the domain must be a zone on your Cloudflare account,
  with its name servers pointed to Cloudflare. Cloudflare then creates the
  `CNAME` record for you.
  AR: للاسم الرئيس يجب أن يكون النطاق منطقة (zone) في حسابك لدى Cloudflare،
  وأن تشير خوادم أسمائه إلى Cloudflare. وعندها تنشئ Cloudflare سجل `CNAME`
  نيابةً عنك.
- `guide-cloudflare-pages.s8`
  EN: For a subdomain such as `www`, you can keep your current DNS: add a
  `CNAME` record that points to `<project name>.pages.dev`.
  AR: أما النطاق الفرعي مثل `www` فيمكنك إبقاء DNS الحالي لديك: أضف سجل
  `CNAME` يشير إلى `<project name>.pages.dev`.
- `guide-cloudflare-pages.n1`
  EN: Drag and drop accepts up to 1,000 files, each up to 25 MiB.
  AR: يقبل السحب والإفلات ما يصل إلى 1,000 ملف، لا يتجاوز كل ملف 25 ميغابايت.
- `guide-cloudflare-pages.n2`
  EN: To publish an update, select `Create a new deployment` and drag in the
  new folder.
  AR: لنشر تحديث اختر «Create a new deployment» ثم اسحب المجلد الجديد وأفلته.

### guide-cloudflare (9 lines, gated)

- `guide-cloudflare.title`
  EN: Cloudflare Registrar: point your domain name to your website
  AR: ‏Cloudflare Registrar: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-cloudflare.intro`
  EN: Use this page when your domain name is registered with Cloudflare
  Registrar. Its DNS records are edited in your Cloudflare dashboard.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلًا لدى Cloudflare Registrar.
  وتُعدَّل سجلات DNS الخاصة به في لوحة تحكم Cloudflare.
- `guide-cloudflare.s1`
  EN: Sign in to the Cloudflare dashboard and choose your domain name.
  AR: سجّل الدخول إلى لوحة تحكم Cloudflare واختر اسم نطاقك.
- `guide-cloudflare.s2`
  EN: Open the `DNS Records` page and select `Add record`.
  AR: افتح الصفحة «DNS Records» ثم اختر «Add record».
- `guide-cloudflare.s3`
  EN: Choose `A` as the `Type`, enter `@` as the name (your main name) and the
  address from your host as the content.
  AR: في خانة «Type» اختر `A`، وفي خانة «Name» أدخل `@` (وهو الاسم الرئيس)،
  وأدخل العنوان الذي زوّدتك به جهة الاستضافة في خانة «Content».
- `guide-cloudflare.s4`
  EN: Select `Save`. Add a second record: type `CNAME`, name `www`, target the
  name your host gave you.
  AR: اختر «Save». ثم أضف سجلًا ثانيًا: في خانة «Type» اختر `CNAME`، وفي خانة
  «Name» أدخل `www`، وفي خانة «Target» أدخل الاسم الذي زوّدتك به جهة
  الاستضافة.
- `guide-cloudflare.s5`
  EN: Look at `Proxy status`. It decides whether visitors' traffic goes
  through Cloudflare. If your host's instructions ask for the record to point
  straight to it, choose `DNS only`. Then select `Save`.
  AR: انظر إلى «Proxy status»؛ فهو يحدد ما إذا كانت حركة الزوّار تمر عبر
  Cloudflare. وإذا طلبت تعليمات جهة الاستضافة أن يشير السجل إليها مباشرة فاختر
  «DNS only». ثم اختر «Save».
- `guide-cloudflare.n1`
  EN: To change a record later, select `Edit` on it, make the change and
  select `Save`.
  AR: لتعديل سجل لاحقًا اختر «Edit» عليه، وأجرِ التغيير، ثم اختر «Save».
- `guide-cloudflare.n2`
  EN: Cloudflare Registrar renews your domain name automatically by default.
  Keep the payment details in your account up to date.
  AR: تجدّد Cloudflare Registrar اسم نطاقك تلقائيًا بشكل افتراضي. أبقِ بيانات
  الدفع في حسابك محدّثة.

### guide-cpanel (13 lines, waiting)

- `guide-cpanel.title`
  EN: cPanel shared hosting: upload your website
  AR: استضافة cPanel المشتركة: رفع موقعك
- `guide-cpanel.intro`
  EN: Many shared hosting plans use cPanel. Your host gives you the address of
  cPanel and your user name and password. You can upload with File Manager or
  with FTP.
  AR: تستخدم كثير من خطط الاستضافة المشتركة لوحة cPanel. وتزوّدك جهة الاستضافة
  بعنوان cPanel واسم المستخدم وكلمة المرور. ويمكنك الرفع بأداة «File Manager»
  أو ببروتوكول FTP.
- `guide-cpanel.s1`
  EN: Make a zip file of your website files and folders only. Leave out the
  `guide` folder and `README.txt`.
  AR: أنشئ ملف ضغط (zip) يضم ملفات موقعك ومجلداته فقط، واستثنِ المجلد `guide`
  والملف `README.txt`.
- `guide-cpanel.s2`
  EN: Sign in to cPanel and open `File Manager` under `Files`.
  AR: سجّل الدخول إلى cPanel وافتح «File Manager» ضمن «Files».
- `guide-cpanel.s3`
  EN: Open the document root of your domain name, normally `public_html`.
  AR: افتح المجلد الجذري لاسم نطاقك (document root)، وهو عادةً `public_html`.
- `guide-cpanel.s4`
  EN: Select `Upload` in the toolbar and upload your zip file by dragging it
  in or with `Select File`.
  AR: اختر «Upload» من شريط الأدوات وارفع ملف الضغط بسحبه وإفلاته أو باستخدام
  «Select File».
- `guide-cpanel.s5`
  EN: Select the uploaded zip file and click `Extract` in the toolbar. The
  files must sit directly in the document root.
  AR: اختر ملف الضغط المرفوع وانقر «Extract» في شريط الأدوات. ويجب أن تستقر
  الملفات مباشرة داخل المجلد الجذري.
- `guide-cpanel.s6`
  EN: To use FTP instead, open `FTP Accounts` in cPanel, type a user name,
  choose the domain name, set a password and select `Create FTP Account`.
  AR: للرفع عبر FTP بدلًا من ذلك افتح «FTP Accounts» في cPanel، واكتب اسم
  مستخدم، واختر اسم النطاق، وعيّن كلمة مرور، ثم اختر «Create FTP Account».
- `guide-cpanel.s7`
  EN: In an FTP program such as FileZilla, connect with that user name and
  password and the host name your host gives you, and upload your files into
  the document root.
  AR: في برنامج FTP مثل FileZilla اتصل باسم المستخدم وكلمة المرور اللذين
  أنشأتهما، واسم المضيف الذي تزوّدك به جهة الاستضافة، وارفع ملفاتك إلى المجلد
  الجذري.
- `guide-cpanel.s8`
  EN: Open your domain name in a browser and check the pages.
  AR: افتح اسم نطاقك في المتصفح وتحقق من الصفحات.
- `guide-cpanel.n1`
  EN: File Manager cannot upload a folder, only files, so upload the zip file
  and extract it.
  AR: لا تستطيع أداة «File Manager» رفع مجلد، بل ملفات فقط؛ لذلك ارفع ملف
  الضغط ثم استخرجه.
- `guide-cpanel.n2`
  EN: If your host has not turned FTP on for your account, use File Manager.
  AR: إذا لم تفعّل جهة الاستضافة FTP لحسابك فاستخدم «File Manager».
- `guide-cpanel.n3`
  EN: If your name servers point to your host, DNS records are edited in `Zone
  Editor` in cPanel. Otherwise edit them at your registrar.
  AR: إذا كانت خوادم أسماء نطاقك تشير إلى جهة الاستضافة فتُعدَّل سجلات DNS في
  «Zone Editor» داخل cPanel، وإلا فعدّلها لدى شركة التسجيل.

### guide-dns (12 lines, gated)

- `guide-dns.title`
  EN: DNS records: how your domain name finds your website
  AR: سجلات DNS: كيف يجد اسم نطاقك موقعك الإلكتروني
- `guide-dns.intro`
  EN: DNS records are the entries that tell the internet where your website
  lives. Your host gives you the values. You enter them where your domain
  name's DNS records are kept.
  AR: سجلات DNS هي المدخلات التي تخبر الإنترنت بمكان موقعك. وتزوّدك جهة
  الاستضافة بالقيم، وتُدخلها في الموضع الذي تُحفظ فيه سجلات DNS لاسم نطاقك.
- `guide-dns.s1`
  EN: Get the values from your host. Each host page says where to find them.
  You need an address (an `A` record) for the main name and a name (a `CNAME`
  record) for `www`.
  AR: احصل على القيم من جهة الاستضافة. وتبيّن صفحة كل جهة أين تجدها. تحتاج إلى
  عنوان (سجل `A`) للاسم الرئيس واسم (سجل `CNAME`) للعنوان `www`.
- `guide-dns.s2`
  EN: Find where your DNS records are kept. It is the company that your name
  servers point to. That may be your registrar, your host or a service such as
  Cloudflare. If you are unsure, ask your registrar.
  AR: حدّد الموضع الذي تُحفظ فيه سجلات DNS لديك. إنه الجهة التي تشير إليها
  خوادم الأسماء، وقد تكون شركة التسجيل أو جهة الاستضافة أو خدمة مثل
  Cloudflare. وإن لم تكن متأكدًا فاسأل شركة التسجيل.
- `guide-dns.s3`
  EN: Open the DNS settings there. Your registrar's page in this guide shows
  the buttons to use.
  AR: افتح إعدادات DNS هناك. وتبيّن لك صفحة شركة التسجيل في هذا الدليل الأزرار
  المطلوبة.
- `guide-dns.s4`
  EN: Remove old records for the same names that point somewhere else, such as
  a temporary page. Two records for one name conflict.
  AR: احذف السجلات القديمة للأسماء نفسها إن كانت تشير إلى جهة أخرى، مثل صفحة
  مؤقتة؛ فوجود سجلين للاسم الواحد يسبب تعارضًا.
- `guide-dns.s5`
  EN: Add the `A` record: the name is `@` (or blank, as your provider shows)
  and the value is the address from your host.
  AR: أضف سجل `A`: الاسم هو `@` (أو فارغ بحسب ما يعرضه مزوّدك) والقيمة هي
  العنوان الذي زوّدتك به جهة الاستضافة.
- `guide-dns.s6`
  EN: Add the `CNAME` record: the name is `www` and the value is the name your
  host gave you.
  AR: أضف سجل `CNAME`: الاسم هو `www` والقيمة هي الاسم الذي زوّدتك به جهة
  الاستضافة.
- `guide-dns.s7`
  EN: Save. Then wait: a change can take from a few minutes to 24 hours, and
  sometimes up to 48 hours, to reach everyone.
  AR: احفظ. ثم انتظر؛ فقد يستغرق وصول التغيير إلى الجميع من بضع دقائق إلى 24
  ساعة، وأحيانًا حتى 48 ساعة.
- `guide-dns.n1`
  EN: Leave email records (`MX` and `TXT`) alone unless your email provider
  asks you to change them. Changing them can stop your email.
  AR: لا تغيّر سجلات البريد الإلكتروني (`MX` و`TXT`) ما لم يطلب منك مزوّد
  بريدك ذلك؛ فتغييرها قد يوقف بريدك.
- `guide-dns.n2`
  EN: A `CNAME` record cannot sit on the bare name at most providers. Hosts
  that support the bare name give an `A` record, or an `ALIAS` or `ANAME`
  record, for it instead.
  AR: لا يقبل معظم المزوّدين سجل `CNAME` على الاسم الرئيس المجرد. والجهات التي
  تدعم الاسم المجرد تعطيك بدلًا من ذلك سجل `A` أو سجل `ALIAS` أو `ANAME`.
- `guide-dns.n3`
  EN: Leave the lifetime (`TTL`) at its default unless your host says
  otherwise.
  AR: أبقِ مدة الصلاحية (`TTL`) على قيمتها الافتراضية ما لم تطلب جهة الاستضافة
  غير ذلك.

### guide-github-pages (11 lines, gated)

- `guide-github-pages.title`
  EN: GitHub Pages: publish your website and add your domain
  AR: ‏GitHub Pages: نشر موقعك وإضافة اسم نطاقك
- `guide-github-pages.intro`
  EN: GitHub Pages publishes the website files stored in a GitHub repository.
  Anyone can read a Pages site, so use it only for a website meant to be
  public. On a free account the repository must be public.
  AR: تنشر GitHub Pages ملفات الموقع المحفوظة في مستودع على GitHub. ويستطيع أي
  شخص قراءة موقع Pages، فلا تستخدمها إلا لموقع مخصص للعموم. وفي الحساب المجاني
  يجب أن يكون المستودع عامًا.
- `guide-github-pages.s1`
  EN: Create a GitHub account, select the plus icon, choose `New repository`,
  type a name, choose public and select `Create repository`.
  AR: أنشئ حسابًا على GitHub، واختر أيقونة الزائد، ثم «New repository»، واكتب
  اسمًا، واختر مستودعًا عامًا، ثم اختر «Create repository».
- `guide-github-pages.s2`
  EN: In the repository select `Add file`, then `Upload files`, and drag in
  your website files and folders, without `guide` and `README.txt`. Select
  `Commit changes`.
  AR: في المستودع اختر «Add file» ثم «Upload files»، واسحب ملفات موقعك
  ومجلداته دون `guide` و`README.txt`. ثم اختر «Commit changes».
- `guide-github-pages.s3`
  EN: Open the repository `Settings`, then `Pages`, and choose the publishing
  source: the branch that holds your files.
  AR: افتح «Settings» للمستودع ثم «Pages»، واختر مصدر النشر: الفرع الذي يضم
  ملفاتك.
- `guide-github-pages.s4`
  EN: Under `Custom domain` type your domain name and select `Save`. Do this
  before you change anything at your DNS provider.
  AR: ضمن «Custom domain» اكتب اسم نطاقك واختر «Save». افعل ذلك قبل تغيير أي
  شيء لدى مزوّد DNS.
- `guide-github-pages.s5`
  EN: At your DNS provider add four `A` records for the main name:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and
  `185.199.111.153`.
  AR: لدى مزوّد DNS أضف أربعة سجلات `A` للاسم الرئيس: `185.199.108.153`
  و`185.199.109.153` و`185.199.110.153` و`185.199.111.153`.
- `guide-github-pages.s6`
  EN: Add a `CNAME` record for `www` that points to `<user>.github.io`,
  without the repository name.
  AR: أضف سجل `CNAME` للعنوان `www` يشير إلى `<user>.github.io` دون اسم
  المستودع.
- `guide-github-pages.s7`
  EN: Wait up to 24 hours. Then, under `Pages`, select `Enforce HTTPS`.
  AR: انتظر حتى 24 ساعة. ثم اختر «Enforce HTTPS» ضمن «Pages».
- `guide-github-pages.n1`
  EN: A browser upload takes up to 100 files at a time and each file up to 25
  MiB.
  AR: يقبل الرفع من المتصفح حتى 100 ملف في المرة الواحدة، ولا يتجاوز حجم كل
  ملف 25 ميغابايت.
- `guide-github-pages.n2`
  EN: Adding the domain name to GitHub before the DNS records stops someone
  else publishing a site under your name.
  AR: إضافة اسم النطاق إلى GitHub قبل سجلات DNS تمنع غيرك من نشر موقع باسمك.

### guide-godaddy (11 lines, gated)

- `guide-godaddy.title`
  EN: GoDaddy: point your domain name to your website
  AR: ‏GoDaddy: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-godaddy.intro`
  EN: Use this page when your domain name is registered with GoDaddy and uses
  GoDaddy name servers. Your host gives you the values to enter: an address
  for the main name and a name for `www`.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلًا لدى GoDaddy ويستخدم خوادم
  الأسماء الخاصة بها. تزوّدك جهة الاستضافة بالقيم المطلوبة: عنوان للاسم الرئيس
  واسم للعنوان `www`.
- `guide-godaddy.s1`
  EN: Sign in to your GoDaddy `Domain Portfolio`.
  AR: سجّل الدخول إلى «Domain Portfolio» في حسابك لدى GoDaddy.
- `guide-godaddy.s2`
  EN: Select your domain name to open `Domain Settings`, then select `DNS`.
  AR: اختر اسم النطاق لفتح «Domain Settings»، ثم اختر «DNS».
- `guide-godaddy.s3`
  EN: Delete any old `A` or `CNAME` record for the same name, such as a
  temporary page. Two records for one name conflict.
  AR: احذف أي سجل `A` أو `CNAME` قديم للاسم نفسه، مثل صفحة مؤقتة؛ فوجود سجلين
  للاسم الواحد يسبب تعارضًا.
- `guide-godaddy.s4`
  EN: Select `Add New Record` and choose `A` as the `Type`. Enter `@` as the
  `Name` and the address from your host as the `Value`.
  AR: اختر «Add New Record» ثم اختر `A` في خانة «Type». أدخل `@` في خانة
  «Name» والعنوان الذي زوّدتك به جهة الاستضافة في خانة «Value».
- `guide-godaddy.s5`
  EN: Select `Add New Record` again and choose `CNAME`. Enter `www` as the
  `Name` and the name your host gave you as the `Value`.
  AR: اختر «Add New Record» مرة أخرى ثم اختر `CNAME`. أدخل `www` في خانة
  «Name» والاسم الذي زوّدتك به جهة الاستضافة في خانة «Value».
- `guide-godaddy.s6`
  EN: Select `Save`. If GoDaddy asks for a verification code, enter the code
  it sends you.
  AR: اختر «Save». وإذا طلبت GoDaddy رمز تحقق فأدخل الرمز الذي ترسله إليك.
- `guide-godaddy.s7`
  EN: Wait. Most changes work within an hour and can take up to 48 hours.
  AR: انتظر؛ تسري معظم التغييرات خلال ساعة، وقد تستغرق حتى 48 ساعة.
- `guide-godaddy.n1`
  EN: To make `www` open the same page as your main name, use `@` as the
  `Value` of the `www` record.
  AR: لكي يفتح `www` الصفحة نفسها التي يفتحها الاسم الرئيس، أدخل `@` في خانة
  «Value» لسجل `www`.
- `guide-godaddy.n2`
  EN: These steps apply when your domain name uses GoDaddy name servers. If it
  does not, edit the records where the name servers point, as the DNS records
  page explains.
  AR: تنطبق هذه الخطوات متى كان اسم النطاق يستخدم خوادم أسماء GoDaddy. وإن لم
  يكن كذلك فعدّل السجلات في الجهة التي تشير إليها خوادم الأسماء، كما تبيّن
  صفحة سجلات DNS.

### guide-hostinger (13 lines, gated)

- `guide-hostinger.title`
  EN: Hostinger: upload your website and point your domain name
  AR: ‏Hostinger: رفع موقعك وتوجيه اسم نطاقك
- `guide-hostinger.intro`
  EN: Hostinger is both a registrar and a host. This page covers uploading the
  website to a Hostinger hosting plan and pointing a domain name that is
  registered with Hostinger.
  AR: ‏Hostinger شركة تسجيل نطاقات وجهة استضافة في آن واحد. تغطي هذه الصفحة
  رفع الموقع إلى خطة استضافة لدى Hostinger وتوجيه اسم نطاق مسجَّل لديها.
- `guide-hostinger.s1`
  EN: Make a zip file of your website files and folders only. Leave out the
  `guide` folder and `README.txt`.
  AR: أنشئ ملف ضغط (zip) يضم ملفات موقعك ومجلداته فقط، واستثنِ المجلد `guide`
  والملف `README.txt`.
- `guide-hostinger.s2`
  EN: Sign in to the Hostinger dashboard and open `File Manager` under
  `Files`.
  AR: سجّل الدخول إلى لوحة تحكم Hostinger وافتح «File Manager» ضمن القسم
  «Files».
- `guide-hostinger.s3`
  EN: Open the `public_html` folder.
  AR: افتح المجلد `public_html`.
- `guide-hostinger.s4`
  EN: Select the `Upload Files` icon in the upper-right menu and upload your
  zip file.
  AR: اختر أيقونة «Upload Files» في القائمة العلوية اليمنى وارفع ملف الضغط.
- `guide-hostinger.s5`
  EN: Right-click the uploaded file and choose `Extract`, so that the files
  sit directly in `public_html`.
  AR: انقر الملف المرفوع بزر الفأرة الأيمن واختر «Extract» لتستقر الملفات
  مباشرة داخل `public_html`.
- `guide-hostinger.s6`
  EN: To point a domain name registered with Hostinger, open the `Domain
  portfolio` page, select `Manage` next to it and choose `DNS / Nameservers`.
  AR: لتوجيه اسم نطاق مسجَّل لدى Hostinger افتح الصفحة «Domain portfolio»،
  واختر «Manage» بجانبه، ثم اختر «DNS / Nameservers».
- `guide-hostinger.s7`
  EN: Delete old `A`, `AAAA` or `CNAME` records for `@` and `www`, then add
  the `A` records with the server address Hostinger shows for your plan.
  AR: احذف سجلات `A` أو `AAAA` أو `CNAME` القديمة للاسمين `@` و`www`، ثم أضف
  سجلات `A` بعنوان الخادم الذي تعرضه Hostinger لخطتك.
- `guide-hostinger.s8`
  EN: Wait. The change can take up to 24 hours to reach everyone.
  AR: انتظر؛ فقد يستغرق وصول التغيير إلى الجميع حتى 24 ساعة.
- `guide-hostinger.n1`
  EN: To upload with an FTP program such as FileZilla instead, find the FTP
  host name, user name and password under `FTP Accounts` in the `Files`
  section, and upload into `public_html`.
  AR: وللرفع ببرنامج FTP مثل FileZilla بدلًا من ذلك، ستجد اسم مضيف FTP واسم
  المستخدم وكلمة المرور ضمن «FTP Accounts» في القسم «Files»، ثم ارفع الملفات
  إلى `public_html`.
- `guide-hostinger.n2`
  EN: The `Import Website` tool in the dashboard accepts `.zip`, `.tar` and
  `.tar.gz` files up to 256 MB and extracts them into `public_html`.
  AR: تقبل أداة «Import Website» في لوحة التحكم ملفات `.zip` و`.tar`
  و`.tar.gz` حتى 256 MB، وتستخرجها داخل `public_html`.
- `guide-hostinger.n3`
  EN: The Hostinger page we read describes the `A` records for a VPS plan. For
  another plan, use the address shown in your plan's page.
  AR: تصف صفحة Hostinger التي قرأناها سجلات `A` لخطة الخادم الافتراضي (VPS).
  أما في خطة أخرى فاستخدم العنوان المعروض في صفحة خطتك.

### guide-https (11 lines, gated)

- `guide-https.title`
  EN: HTTPS: the padlock that keeps visitors safe
  AR: ‏HTTPS: القفل الذي يحمي زوّارك
- `guide-https.intro`
  EN: HTTPS encrypts what visitors send to your website, and the browser shows
  a padlock beside the address. Most hosts give you a free certificate by
  themselves once your DNS records are working.
  AR: يشفّر HTTPS ما يرسله الزوّار إلى موقعك، ويعرض المتصفح قفلًا بجانب
  العنوان. وتمنحك معظم جهات الاستضافة شهادة مجانية من تلقاء نفسها متى عملت
  سجلات DNS.
- `guide-https.s1`
  EN: Finish the DNS records first. A certificate can only be issued once your
  domain name points to your host.
  AR: أنهِ سجلات DNS أولًا؛ فلا تُصدَر الشهادة إلا بعد أن يشير اسم نطاقك إلى
  جهة الاستضافة.
- `guide-https.s2`
  EN: Netlify: it creates and renews a free certificate for your domain name
  automatically. Check `Domain management` for the certificate status.
  AR: ‏Netlify: تنشئ شهادة مجانية لاسم نطاقك وتجدّدها تلقائيًا. راجع «Domain
  management» لمعرفة حالة الشهادة.
- `guide-https.s3`
  EN: Vercel: it tries to create a certificate for every domain name added to
  a project. It works once the DNS records are added and have spread.
  AR: ‏Vercel: تحاول إنشاء شهادة لكل اسم نطاق يُضاف إلى مشروع، وتنجح متى
  أُضيفت سجلات DNS وانتشرت.
- `guide-https.s4`
  EN: Cloudflare: free certificates are issued automatically for domain names
  added to and active on Cloudflare.
  AR: ‏Cloudflare: تُصدَر الشهادات المجانية تلقائيًا لأسماء النطاقات المضافة
  إلى Cloudflare والمفعّلة فيها.
- `guide-https.s5`
  EN: GitHub Pages: after the DNS records work, open the repository
  `Settings`, then `Pages`, and select `Enforce HTTPS`.
  AR: ‏GitHub Pages: بعد أن تعمل سجلات DNS افتح «Settings» للمستودع ثم
  «Pages»، واختر «Enforce HTTPS».
- `guide-https.s6`
  EN: cPanel hosting: open `SSL/TLS Status` to see which domain names are
  secured, and run `AutoSSL` if your host offers it. If a domain name shows
  `Unsecured`, ask your host to help.
  AR: استضافة cPanel: افتح «SSL/TLS Status» لترى أسماء النطاقات المؤمَّنة،
  وشغّل «AutoSSL» إذا وفّرته جهة الاستضافة. وإذا ظهر اسم نطاق بحالة
  «Unsecured» فاطلب المساعدة من جهة الاستضافة.
- `guide-https.s7`
  EN: Open your website with `https://` and look for the padlock.
  AR: افتح موقعك بالبادئة `https://` وابحث عن القفل.
- `guide-https.n1`
  EN: If the browser warns about the connection, wait a little and try again.
  A certificate can take a while after the DNS records start to work.
  AR: إذا حذّر المتصفح من الاتصال فانتظر قليلًا ثم أعد المحاولة؛ فقد تستغرق
  الشهادة وقتًا بعد بدء عمل سجلات DNS.
- `guide-https.n2`
  EN: Do not buy a certificate unless your host asks you to. The hosts above
  issue free ones.
  AR: لا تشترِ شهادة ما لم تطلب منك جهة الاستضافة ذلك؛ فالجهات المذكورة أعلاه
  تصدر شهادات مجانية.

### guide-namecheap (12 lines, gated)

- `guide-namecheap.title`
  EN: Namecheap: point your domain name to your website
  AR: ‏Namecheap: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-namecheap.intro`
  EN: Use this page when your domain name is registered with Namecheap and
  uses its own name servers (`BasicDNS`, `PremiumDNS` or `FreeDNS`).
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلًا لدى Namecheap ويستخدم خوادم
  الأسماء الخاصة بها («BasicDNS» أو «PremiumDNS» أو «FreeDNS»).
- `guide-namecheap.s1`
  EN: Sign in to your Namecheap account.
  AR: سجّل الدخول إلى حسابك لدى Namecheap.
- `guide-namecheap.s2`
  EN: Choose `Domain List` in the left menu, then select `Manage` next to your
  domain name.
  AR: اختر «Domain List» من القائمة اليسرى، ثم اختر «Manage» بجانب اسم النطاق.
- `guide-namecheap.s3`
  EN: Open the `Advanced DNS` tab and find the `Host records` section.
  AR: افتح التبويب «Advanced DNS» وابحث عن القسم «Host records».
- `guide-namecheap.s4`
  EN: Remove any record for the same host that conflicts with the new one.
  AR: احذف أي سجل للمضيف نفسه يتعارض مع السجل الجديد.
- `guide-namecheap.s5`
  EN: Select `Add New Record`. Choose `A Record`, enter `@` as the `Host` and
  the address from your host as the value.
  AR: اختر «Add New Record». اختر «A Record» وأدخل `@` في خانة «Host» والعنوان
  الذي زوّدتك به جهة الاستضافة في خانة «Value».
- `guide-namecheap.s6`
  EN: Select `Add New Record` again. Choose `CNAME Record`, enter `www` as the
  `Host` and the name your host gave you as the value.
  AR: اختر «Add New Record» مرة أخرى. اختر «CNAME Record» وأدخل `www` في خانة
  «Host» والاسم الذي زوّدتك به جهة الاستضافة في خانة «Value».
- `guide-namecheap.s7`
  EN: Select the green `Save changes` icon.
  AR: اختر أيقونة «Save changes» الخضراء.
- `guide-namecheap.s8`
  EN: Wait. New records normally take about 30 minutes.
  AR: انتظر؛ تستغرق السجلات الجديدة عادةً نحو 30 دقيقة.
- `guide-namecheap.n1`
  EN: Namecheap advises against a `CNAME` record on the bare domain name,
  because it can disturb email. Use the `A` record for the bare name and the
  `CNAME` record for `www`.
  AR: تنصح Namecheap بعدم إنشاء سجل `CNAME` للاسم الرئيس المجرد لأنه قد يعطّل
  البريد الإلكتروني. استخدم سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www`.
- `guide-namecheap.n2`
  EN: If your domain name uses other name servers, edit the records at the
  company those name servers belong to.
  AR: إذا كان اسم نطاقك يستخدم خوادم أسماء أخرى فعدّل السجلات لدى الشركة التي
  تعود إليها خوادم الأسماء تلك.

### guide-netlify (11 lines, gated)

- `guide-netlify.title`
  EN: Netlify: publish your website and add your domain name
  AR: ‏Netlify: نشر موقعك وإضافة اسم نطاقك
- `guide-netlify.intro`
  EN: Netlify can publish your website folder by drag and drop. It gives the
  site a free address ending in `netlify.app` at once. You can then add your
  own domain name.
  AR: تستطيع Netlify نشر مجلد موقعك بالسحب والإفلات. وتمنح الموقع فورًا
  عنوانًا مجانيًا ينتهي باللاحقة `netlify.app`، ثم يمكنك إضافة اسم نطاقك
  الخاص.
- `guide-netlify.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلدًا جديدًا وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-netlify.s2`
  EN: Sign in to Netlify and open its `Drag and Drop` publisher page. Drag
  your new folder into the `Deploy` zone.
  AR: سجّل الدخول إلى Netlify وافتح صفحة النشر «Drag and Drop». اسحب مجلدك
  الجديد وأفلته في منطقة «Deploy».
- `guide-netlify.s3`
  EN: Your website goes live on a Netlify address. Open it and check the
  pages.
  AR: يصبح موقعك متاحًا على عنوان من Netlify. افتحه وتحقق من الصفحات.
- `guide-netlify.s4`
  EN: Open `Domain management` and add your domain name to the site.
  AR: افتح «Domain management» وأضف اسم نطاقك إلى الموقع.
- `guide-netlify.s5`
  EN: For `www`, add a `CNAME` record at your DNS provider with `www` as the
  host, pointing to your Netlify address, for example
  `brave-curie-12345.netlify.app`.
  AR: للعنوان `www` أضف سجل `CNAME` لدى مزوّد DNS الخاص بك، بحيث يكون المضيف
  `www` ويشير إلى عنوانك على Netlify، مثل `brave-curie-12345.netlify.app`.
- `guide-netlify.s6`
  EN: For the main name, add an `ALIAS`, `ANAME` or flattened `CNAME` record
  pointing to `apex-loadbalancer.netlify.com`. If your DNS provider offers
  none of these, use the `A` record details that Netlify shows under `Pending
  DNS verification`.
  AR: للاسم الرئيس أضف سجل `ALIAS` أو `ANAME` أو `CNAME` المسطّح يشير إلى
  `apex-loadbalancer.netlify.com`. وإن لم يوفّر مزوّد DNS لديك أيًّا منها
  فاستخدم تفاصيل سجل `A` التي تعرضها Netlify ضمن «Pending DNS verification».
- `guide-netlify.s7`
  EN: Save. It may take a full day for the settings to spread.
  AR: احفظ. وقد يستغرق انتشار الإعدادات يومًا كاملًا.
- `guide-netlify.n1`
  EN: To publish an update later, drag the new folder into the `Deploy` zone
  again.
  AR: لنشر تحديث لاحقًا اسحب المجلد الجديد وأفلته في منطقة «Deploy» مرة أخرى.
- `guide-netlify.n2`
  EN: Netlify issues a free certificate for your domain name by itself. The
  HTTPS page has the details.
  AR: تصدر Netlify شهادة مجانية لاسم نطاقك من تلقاء نفسها. وتجد التفاصيل في
  صفحة HTTPS.

### guide-porkbun (10 lines, gated)

- `guide-porkbun.title`
  EN: Porkbun: point your domain name to your website
  AR: ‏Porkbun: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-porkbun.intro`
  EN: Use this page when your domain name is registered with Porkbun and you
  keep its DNS records at Porkbun.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلًا لدى Porkbun وتحتفظ بسجلات
  DNS الخاصة به لديها.
- `guide-porkbun.s1`
  EN: Log in to Porkbun, choose `ACCOUNT` in the top-right corner and select
  `Domain Management`.
  AR: سجّل الدخول إلى Porkbun، واختر «ACCOUNT» في الزاوية العلوية اليمنى ثم
  اختر «Domain Management».
- `guide-porkbun.s2`
  EN: Find your domain name, open its `Details` drop-down list and click the
  edit icon next to `DNS Records`.
  AR: ابحث عن اسم نطاقك وافتح القائمة المنسدلة «Details» الخاصة به ثم انقر
  أيقونة التعديل بجانب «DNS Records».
- `guide-porkbun.s3`
  EN: In the `Current Records` section, delete any `ALIAS`, `CNAME` or `A`
  record that points somewhere else, using the trash can icon.
  AR: في القسم «Current Records» احذف أي سجل `ALIAS` أو `CNAME` أو `A` يشير
  إلى جهة أخرى، بالنقر على أيقونة سلة المهملات.
- `guide-porkbun.s4`
  EN: At the top, add a record: `Type` is `A - Address record`, leave `Host`
  blank and enter the address from your host as the `Answer`. Click `Add`.
  AR: في الأعلى أضف سجلًا: اختر في «Type» القيمة «A - Address record»، واترك
  خانة «Host» فارغة، وأدخل العنوان الذي زوّدتك به جهة الاستضافة في خانة
  «Answer». ثم انقر «Add».
- `guide-porkbun.s5`
  EN: Add a second record: the same type, `www` as the `Host` and the same
  address as the `Answer`. Click `Add`.
  AR: أضف سجلًا ثانيًا: النوع نفسه، و`www` في خانة «Host»، والعنوان نفسه في
  خانة «Answer». ثم انقر «Add».
- `guide-porkbun.s6`
  EN: Close the `Manage DNS Records` window with the `X` icon.
  AR: أغلق نافذة «Manage DNS Records» بالنقر على أيقونة `X`.
- `guide-porkbun.n1`
  EN: If your host gives you a `CNAME` record instead of an address, enter
  exactly what your host gave you.
  AR: إذا زوّدتك جهة الاستضافة بسجل `CNAME` بدلًا من عنوان، فأدخل ما زوّدتك به
  كما هو تمامًا.
- `guide-porkbun.n2`
  EN: Changes usually start to work after about five minutes.
  AR: تبدأ التغييرات عادةً بالعمل بعد نحو خمس دقائق.

### guide-squarespace (11 lines, gated)

- `guide-squarespace.title`
  EN: Squarespace Domains: point your domain name to your website
  AR: ‏Squarespace Domains: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-squarespace.intro`
  EN: Use this page when your domain name is registered with Squarespace
  Domains, including names that used to be registered with Google Domains.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلًا لدى Squarespace Domains،
  بما في ذلك الأسماء التي كانت مسجّلة سابقًا لدى Google Domains.
- `guide-squarespace.s1`
  EN: Open your domains dashboard at Squarespace and click your domain name.
  Each domain name has its own DNS records.
  AR: افتح لوحة النطاقات في Squarespace وانقر اسم نطاقك. لكل اسم نطاق سجلات
  DNS خاصة به.
- `guide-squarespace.s2`
  EN: Click `DNS` in the side panel.
  AR: انقر «DNS» في اللوحة الجانبية.
- `guide-squarespace.s3`
  EN: Look at the records already there before you change anything. Deleting
  or editing a record changes how your domain name connects, so change only
  what your host's instructions ask for.
  AR: اطّلع على السجلات الموجودة قبل أن تغيّر أي شيء. فحذف سجل أو تعديله يغيّر
  طريقة اتصال اسم نطاقك، لذلك لا تغيّر إلا ما تطلبه تعليمات جهة الاستضافة.
- `guide-squarespace.s4`
  EN: To edit a record, hover over it and click the pencil. To delete one,
  click the red trash can and confirm.
  AR: لتعديل سجل مرّر المؤشر فوقه وانقر القلم. ولحذف سجل انقر سلة المهملات
  الحمراء ثم أكّد.
- `guide-squarespace.s5`
  EN: Squarespace asks for your password, or for your two-factor
  authentication method, before it saves a change. Enter it and click
  `Continue`.
  AR: تطلب Squarespace كلمة المرور، أو طريقة المصادقة الثنائية، قبل حفظ أي
  تغيير. أدخلها وانقر «Continue».
- `guide-squarespace.s6`
  EN: Add the `A` record for the main name and the `CNAME` record for `www`
  with the values from your host.
  AR: أضف سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www` بالقيم التي زوّدتك
  بها جهة الاستضافة.
- `guide-squarespace.s7`
  EN: Wait. A change can take 24 to 48 hours to show everywhere.
  AR: انتظر؛ فقد يستغرق ظهور التغيير في كل مكان من 24 إلى 48 ساعة.
- `guide-squarespace.n1`
  EN: Records with the same name share one lifetime (`TTL`). Changing it on
  one changes it on all of them.
  AR: تشترك السجلات التي لها الاسم نفسه في مدة صلاحية واحدة (`TTL`)، وتغييرها
  لسجل واحد يغيّرها للبقية.
- `guide-squarespace.n2`
  EN: Squarespace support can show you where to add records, but it cannot
  give technical advice about them. Your host can tell you which values to
  use.
  AR: يستطيع دعم Squarespace أن يريك أين تضيف السجلات، لكنه لا يقدّم نصائح
  تقنية بشأنها. وتستطيع جهة الاستضافة أن تخبرك بالقيم المناسبة.

### guide-start (31 lines, gated)

- `guide-start.title`
  EN: Put your website online: start here
  AR: انشر موقعك الإلكتروني: ابدأ من هنا
- `guide-start.intro`
  EN: Your website is finished and sits in this folder. These pages show, step
  by step, how to put it on the internet under your own domain name. Pick the
  path that matches where you are.
  AR: موقعك الإلكتروني جاهز وهو في هذا المجلد. تبيّن لك هذه الصفحات، خطوة بعد
  خطوة، كيف تنشره على الإنترنت باسم نطاقك الخاص. اختر المسار الذي يناسب وضعك
  الحالي.
- `guide-start.before_h`
  EN: Before you start
  AR: قبل أن تبدأ
- `guide-start.before1`
  EN: Unzip this file on your computer.
  AR: فُكَّ ضغط هذا الملف على حاسوبك.
- `guide-start.before2`
  EN: Your website is every file and folder except `guide` and `README.txt`.
  Upload those only.
  AR: موقعك هو كل ملف ومجلد باستثناء المجلد `guide` والملف `README.txt`. ارفع
  هذه الملفات وحدها.
- `guide-start.before3`
  EN: Keep the `guide` folder for yourself: it is not part of the website and
  visitors should not see it.
  AR: احتفظ بالمجلد `guide` لنفسك؛ فهو ليس جزءًا من الموقع، ولا ينبغي أن يراه
  الزوّار.
- `guide-start.d_h`
  EN: 1. I do not have a domain name yet
  AR: 1. ليس لدي اسم نطاق بعد
- `guide-start.d_t`
  EN: A domain name is your address on the internet, such as
  `yourbusiness.ae`. You buy it from a registrar. Choose one below, or read
  the page on `.ae` names.
  AR: اسم النطاق هو عنوانك على الإنترنت، مثل `yourbusiness.ae`. تشتريه من شركة
  تسجيل نطاقات. اختر إحدى الشركات أدناه، أو اقرأ صفحة أسماء النطاقات `.ae`.
- `guide-start.h_h`
  EN: 2. I have a domain name but no host yet
  AR: 2. لدي اسم نطاق ولكن ليس لدي استضافة بعد
- `guide-start.h_t`
  EN: A host is the company that keeps your website files and shows them to
  visitors. Choose one below. Each page also says what to change at your
  domain name.
  AR: جهة الاستضافة هي الشركة التي تحفظ ملفات موقعك وتعرضها للزوّار. اختر إحدى
  الجهات أدناه. وتبيّن كل صفحة أيضًا ما يلزم تغييره في اسم نطاقك.
- `guide-start.c_h`
  EN: 3. I have both and need to connect them
  AR: 3. لدي الاثنان وأحتاج إلى ربطهما
- `guide-start.c_t`
  EN: Open the page of your registrar to find where the DNS records are
  edited, then follow the DNS records page, the HTTPS page and the check page.
  AR: افتح صفحة شركة تسجيل النطاقات لديك لتعرف أين تُعدَّل سجلات DNS، ثم اتبع
  صفحة سجلات DNS وصفحة HTTPS وصفحة التحقق.
- `guide-start.reg_h`
  EN: Registrars: where the domain name is bought and managed
  AR: شركات تسجيل النطاقات: حيث يُشترى اسم النطاق ويُدار
- `guide-start.host_h`
  EN: Hosts: where the website files live
  AR: جهات الاستضافة: حيث تُحفظ ملفات الموقع
- `guide-start.point_h`
  EN: Connecting and checking
  AR: الربط والتحقق
- `guide-start.disclaimer`
  EN: These guides are written from each provider's own help pages. We do not
  endorse any provider named here: they are listed only so you can find your
  way. Names belong to their owners. Screens change: if a step looks
  different, follow the provider's own page listed under Sources.
  AR: كُتبت هذه الأدلة اعتمادًا على صفحات المساعدة الخاصة بكل جهة. ولا نزكّي
  أي جهة مذكورة هنا؛ إذ وردت أسماؤها لتسهيل الطريق عليك فقط. والأسماء ملك
  لأصحابها. وتتغير الشاشات؛ فإن بدت خطوة مختلفة فاتبع صفحة الجهة نفسها
  المذكورة ضمن المصادر.
- `guide-start.own`
  EN: We do not sell, register or resell domain names, and we do not host
  websites. You buy your own domain name and your own hosting from the
  provider you choose, and these pages guide you step by step.
  AR: نحن لا نبيع أسماء النطاقات ولا نسجّلها ولا نعيد بيعها، ولا نستضيف
  المواقع. تشتري أنت اسم نطاقك واستضافتك من الجهة التي تختارها، وترشدك هذه
  الصفحات خطوة بعد خطوة.
- `guide-start.help`
  EN: Stuck? Tell us which step you reached and we will help you connect it.
  AR: هل تعثرت؟ أخبرنا بالخطوة التي وصلت إليها وسنساعدك على إتمام الربط.
- `guide-start.back`
  EN: Back to start
  AR: العودة إلى البداية
- `guide-start.next`
  EN: Next:
  AR: التالي:
- `guide-start.steps_h`
  EN: Steps
  AR: الخطوات
- `guide-start.notes_h`
  EN: Good to know
  AR: معلومات مفيدة
- `guide-start.sources_h`
  EN: Sources: the provider's own help pages, read on {date}
  AR: المصادر: صفحات المساعدة الخاصة بالجهة، قُرئت بتاريخ {date}
- `guide-start.other`
  EN: Arabic version
  AR: النسخة الإنجليزية
- `guide-start.lang`
  EN: English
  AR: العربية
- `guide-start.pending`
  EN: The Arabic text of this page is still being checked, so the English is
  shown here.
  AR: لا يزال النص العربي لهذه الصفحة قيد المراجعة، لذلك يظهر هنا النص
  الإنجليزي.
- `guide-start.n_ae`
  EN: .ae domain names
  AR: أسماء النطاقات `.ae`
- `guide-start.n_cpanel`
  EN: cPanel shared hosting
  AR: استضافة cPanel المشتركة
- `guide-start.n_dns`
  EN: DNS records
  AR: سجلات DNS
- `guide-start.n_https`
  EN: HTTPS
  AR: بروتوكول HTTPS
- `guide-start.n_check`
  EN: Check your website
  AR: تحقق من موقعك

### guide-vercel (11 lines, gated)

- `guide-vercel.title`
  EN: Vercel: publish your website and add your domain name
  AR: ‏Vercel: نشر موقعك وإضافة اسم نطاقك
- `guide-vercel.intro`
  EN: The Vercel pages we read publish a folder from your computer with its
  command line tool. Vercel gives the site a free address ending in
  `vercel.app`. If typing commands is not comfortable, Netlify or Cloudflare
  Pages offer drag and drop.
  AR: تنشر صفحات Vercel التي قرأناها مجلدًا من حاسوبك بأداة سطر الأوامر الخاصة
  بها، وتمنح الموقع عنوانًا مجانيًا ينتهي باللاحقة `vercel.app`. وإن لم تكن
  مرتاحًا لكتابة الأوامر فتتيح Netlify أو Cloudflare Pages السحب والإفلات.
- `guide-vercel.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلدًا جديدًا وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-vercel.s2`
  EN: Install the Vercel command line tool, open a command window in that
  folder and run `vercel`. Sign in when asked.
  AR: ثبّت أداة سطر أوامر Vercel، وافتح نافذة أوامر في ذلك المجلد ثم شغّل
  `vercel`. وسجّل الدخول عند الطلب.
- `guide-vercel.s3`
  EN: Vercel publishes the files without a build step and prints a live
  address. Open it and check the pages.
  AR: تنشر Vercel الملفات دون خطوة بناء وتعرض عنوانًا مباشرًا. افتحه وتحقق من
  الصفحات.
- `guide-vercel.s4`
  EN: In the Vercel dashboard open your project, then `Settings`, then
  `Domains`. Select `Add Existing` and type your domain name.
  AR: في لوحة تحكم Vercel افتح مشروعك، ثم «Settings»، ثم «Domains». اختر «Add
  Existing» واكتب اسم نطاقك.
- `guide-vercel.s5`
  EN: If you add the bare domain name, Vercel suggests adding the `www` name
  as well. Accept it.
  AR: إذا أضفت اسم النطاق المجرد فتقترح Vercel إضافة الاسم `www` أيضًا. اقبل
  الاقتراح.
- `guide-vercel.s6`
  EN: Vercel shows the DNS records it recommends for the main name and for
  `www`. Add exactly those at the company that holds your DNS records.
  AR: تعرض Vercel سجلات DNS التي توصي بها للاسم الرئيس وللعنوان `www`. أضف هذه
  السجلات كما هي لدى الجهة التي تحتفظ بسجلات DNS الخاصة بك.
- `guide-vercel.s7`
  EN: Wait until the domain shows as valid. Vercel then issues the certificate
  by itself.
  AR: انتظر حتى يظهر النطاق صالحًا. وبعدها تصدر Vercel الشهادة من تلقاء نفسها.
- `guide-vercel.n1`
  EN: On a Hobby team a project can hold up to 50 custom domains.
  AR: في فريق Hobby يمكن أن يضم المشروع حتى 50 نطاقًا مخصصًا.
- `guide-vercel.n2`
  EN: Vercel can only issue the certificate once the DNS records have been
  added and have spread.
  AR: لا تستطيع Vercel إصدار الشهادة إلا بعد إضافة سجلات DNS وانتشارها.

### intake-logo-identity (23 lines, gated)

- `intake-logo-identity.name`
  EN: Logo and identity
  AR: الشعار والهوية
- `intake-logo-identity.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-logo-identity.q.contact`
  EN: Who is the one person who approves the logo, and what is their name and
  best contact?
  AR: من الشخص الوحيد الذي يعتمد الشعار، وما اسمه وأفضل وسيلة للتواصل معه؟
- `intake-logo-identity.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-logo-identity.q.goal`
  EN: What must the mark do for the business: win trust, look premium, stand
  out on a sign or work small on a phone?
  AR: ما الذي يجب أن يحققه الشعار للنشاط: كسب الثقة، إظهار الرقي، التميّز على
  اللافتة أم الوضوح على شاشة الهاتف؟
- `intake-logo-identity.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-logo-identity.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-logo-identity.q.references`
  EN: Share two or three logos or brands you love, even outside your industry,
  and tell me in a few words what you like about each. No sites in mind? Say:
  show me three directions.
  AR: شاركنا شعارين أو ثلاثة أو علامات تجارية تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `intake-logo-identity.q.feel`
  EN: If your brand walked into a room, how would it feel?
  AR: لو دخلت علامتك التجارية إلى غرفة، فما الانطباع الذي ستتركه؟
- `intake-logo-identity.q.feel.c0`
  EN: ultra-luxury and minimal
  AR: فخامة فائقة وبساطة
- `intake-logo-identity.q.feel.c1`
  EN: bold, high-energy and modern
  AR: جريئة ونشيطة وعصرية
- `intake-logo-identity.q.feel.c2`
  EN: warm, trustworthy and approachable
  AR: دافئة وموثوقة وقريبة من الناس
- `intake-logo-identity.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-logo-identity.q.avoid`
  EN: Is there anything we must avoid: colours, symbols or styles you dislike?
  AR: هل هناك ما يجب أن نتجنبه: ألوان أو رموز أو أساليب لا تحبها؟
- `intake-logo-identity.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-logo-identity.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-logo-identity.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-logo-identity.q.approver`
  EN: Does anyone besides the approver need to see the routes, and how fast do
  you answer?
  AR: هل يحتاج أحد غير المعتمِد إلى الاطلاع على المقترحات، وما سرعة ردّك؟
- `intake-logo-identity.q.launch`
  EN: By what date do you need the final logo?
  AR: في أي تاريخ تحتاج إلى الشعار النهائي؟
- `intake-logo-identity.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-logo-identity.dir.refined-wordmark`
  EN: Refined wordmark: the name drawn with care, English and Arabic.
  AR: علامة نصية راقية: الاسم مرسوم بعناية بالإنجليزية والعربية.
- `intake-logo-identity.dir.symbol-led-mark`
  EN: Symbol-led mark: a simple shape that works very small.
  AR: علامة يقودها الرمز: شكل بسيط يعمل بوضوح حتى بحجم صغير.
- `intake-logo-identity.dir.arabic-calligraphic`
  EN: Arabic calligraphic: a hand-drawn Arabic letter style, paired with
  Latin.
  AR: خط عربي فني: أسلوب حروف عربية مرسومة يُقرن بالحروف اللاتينية.

### intake-organic-social (22 lines, waiting)

- `intake-organic-social.name`
  EN: Organic social
  AR: التواصل الاجتماعي العضوي
- `intake-organic-social.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-organic-social.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-organic-social.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-organic-social.q.goal`
  EN: What should your social media do for the business first: enquiries,
  bookings, sales, awareness or trust?
  AR: ما الذي تريد من حساباتك على التواصل الاجتماعي أن تحققه أولًا للنشاط:
  استفسارات، حجوزات، مبيعات، وعيًا بالعلامة أم ثقة؟
- `intake-organic-social.q.audience`
  EN: Who do you want to reach, in which emirates, and on which platforms do
  they spend time?
  AR: من الذي تريد الوصول إليه، وفي أي إمارات، وعلى أي منصات يقضي وقته؟
- `intake-organic-social.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-organic-social.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-organic-social.q.references`
  EN: Share two or three social accounts you love, even outside your industry,
  and tell me in a few words what you like about each. No sites in mind? Say:
  show me three directions.
  AR: شاركنا حسابين أو ثلاثة على التواصل الاجتماعي تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `intake-organic-social.q.feel`
  EN: If your feed were a person, how would it come across?
  AR: لو كان حسابك شخصًا، فكيف سيبدو للناس؟
- `intake-organic-social.q.feel.c0`
  EN: polished and premium
  AR: أنيق وراقٍ
- `intake-organic-social.q.feel.c1`
  EN: playful, fast and trend-aware
  AR: مرح وسريع ويواكب الاتجاهات
- `intake-organic-social.q.feel.c2`
  EN: warm, helpful and community-minded
  AR: دافئ ومفيد ومهتم بمجتمعه
- `intake-organic-social.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-organic-social.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-organic-social.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-organic-social.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-organic-social.q.launch`
  EN: By what date should the first posts go live?
  AR: في أي تاريخ يجب أن تُنشر أولى المنشورات؟
- `intake-organic-social.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-organic-social.dir.polished-premium-feed`
  EN: Polished premium feed: a calm grid, strong photography, few words.
  AR: حساب أنيق وراقٍ: شبكة هادئة وتصوير قوي وكلمات قليلة.
- `intake-organic-social.dir.playful-short-video`
  EN: Playful short-video first: reels, trends and fast cuts.
  AR: فيديو قصير مرح أولًا: Reels واتجاهات ومقاطع سريعة.
- `intake-organic-social.dir.warm-community`
  EN: Warm community: people, behind the scenes and replies.
  AR: مجتمع دافئ: وجوه الناس وكواليس العمل والردود.

### intake-paid-search (25 lines, waiting)

- `intake-paid-search.name`
  EN: Paid search
  AR: الإعلانات على محركات البحث
- `intake-paid-search.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-paid-search.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-paid-search.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-paid-search.q.goal`
  EN: What should a click on your ad become: a call, a form, a WhatsApp
  message or a sale, and what is one worth in AED?
  AR: ماذا يجب أن تصبح النقرة على إعلانك: مكالمة، نموذجًا، رسالة WhatsApp أم
  عملية بيع، وكم تساوي بالدرهم؟
- `intake-paid-search.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-paid-search.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-paid-search.q.references`
  EN: Name two or three ads or sites in search results you admire, even
  outside your industry, and tell me in a few words what you like about each.
  No sites in mind? Say: show me three directions.
  AR: اذكر إعلانين أو ثلاثة أو مواقع في نتائج البحث تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `intake-paid-search.q.feel`
  EN: How should your ad copy sound?
  AR: كيف تريد أن يبدو نص إعلانك؟
- `intake-paid-search.q.feel.c0`
  EN: formal and premium
  AR: رسمي وراقٍ
- `intake-paid-search.q.feel.c1`
  EN: direct, offer-first and urgent
  AR: مباشر يبدأ بالعرض ويحمل إلحاحًا
- `intake-paid-search.q.feel.c2`
  EN: friendly, local and reassuring
  AR: ودود ومحلي يبعث الطمأنينة
- `intake-paid-search.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-paid-search.q.services`
  EN: Which products or services should we advertise first, and which should
  we never advertise?
  AR: ما المنتجات أو الخدمات التي نعلن عنها أولًا، وما التي لن نعلن عنها
  أبدًا؟
- `intake-paid-search.q.campaigns`
  EN: Which campaign types do you want: search, shopping, performance max,
  video? Say I don't know to let us advise.
  AR: ما أنواع الحملات التي تريدها: بحث، تسوّق، أقصى أداء، فيديو؟ اكتب لا أعرف
  لنقترح عليك.
- `intake-paid-search.q.budget`
  EN: What is your monthly ad budget in AED?
  AR: كم ميزانيتك الإعلانية الشهرية بالدرهم؟
- `intake-paid-search.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-paid-search.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-paid-search.q.landing`
  EN: Which page should the ads send people to, and who can edit it?
  AR: إلى أي صفحة يجب أن تقود الإعلانات الناس، ومن يستطيع تعديلها؟
- `intake-paid-search.q.tracking`
  EN: Do you have a Google Ads account, analytics and call or form tracking,
  and who owns them?
  AR: هل لديك حساب إعلانات Google وتحليلات وتتبع للمكالمات أو النماذج، ومن
  يملكها؟
- `intake-paid-search.q.launch`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `intake-paid-search.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-paid-search.dir.offer-first-copy`
  EN: Offer-first copy: the deal and the action in the first line.
  AR: نص يبدأ بالعرض: الصفقة والإجراء في السطر الأول.
- `intake-paid-search.dir.trust-and-proof-copy`
  EN: Trust and proof copy: years, reviews and clear guarantees.
  AR: نص الثقة والإثبات: سنوات الخبرة والتقييمات وضمانات واضحة.
- `intake-paid-search.dir.local-convenience-copy`
  EN: Local convenience copy: near you, open now, quick to book.
  AR: نص الراحة المحلية: قريب منك ومفتوح الآن وحجز سريع.

### intake-paid-social (25 lines, waiting)

- `intake-paid-social.name`
  EN: Paid social
  AR: الإعلانات على المنصات الاجتماعية
- `intake-paid-social.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-paid-social.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-paid-social.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-paid-social.q.goal`
  EN: What should a social ad make people do: message you, fill a form, buy or
  visit, and what is one result worth in AED?
  AR: ما الذي يجب أن يدفع الإعلان الاجتماعي الناس إلى فعله: مراسلتك، تعبئة
  نموذج، الشراء أم الزيارة، وكم تساوي كل نتيجة بالدرهم؟
- `intake-paid-social.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-paid-social.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-paid-social.q.references`
  EN: Share two or three social ads you love, even outside your industry, and
  tell me in a few words what you like about each. No sites in mind? Say: show
  me three directions.
  AR: شاركنا إعلانين أو ثلاثة على المنصات الاجتماعية تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `intake-paid-social.q.feel`
  EN: How should your ads feel in the feed?
  AR: كيف تريد أن تبدو إعلاناتك في الخلاصة؟
- `intake-paid-social.q.feel.c0`
  EN: premium and restrained
  AR: راقية ومتحفظة
- `intake-paid-social.q.feel.c1`
  EN: bold, high-energy and offer-led
  AR: جريئة ونشيطة تركز على العرض
- `intake-paid-social.q.feel.c2`
  EN: warm, human and proof-led
  AR: دافئة وإنسانية تعتمد على الإثباتات
- `intake-paid-social.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-paid-social.q.channels`
  EN: Which platforms should run ads: Instagram, Facebook, TikTok, Snapchat,
  LinkedIn?
  AR: على أي المنصات تريد الإعلانات: Instagram، Facebook، TikTok، Snapchat،
  LinkedIn؟
- `intake-paid-social.q.budget`
  EN: What is your monthly ad budget in AED?
  AR: كم ميزانيتك الإعلانية الشهرية بالدرهم؟
- `intake-paid-social.q.audience`
  EN: Where are your buyers (which emirates), what languages do they use, and
  who should we leave out?
  AR: أين يوجد مشتروك (في أي إمارات)، وما اللغات التي يستخدمونها، ومن الذين
  ينبغي استبعادهم؟
- `intake-paid-social.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-paid-social.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-paid-social.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-paid-social.q.destination`
  EN: Where do the ads send people: a page, a form, WhatsApp or a shop, and is
  tracking installed there?
  AR: إلى أين تقود الإعلانات الناس: صفحة، نموذج، WhatsApp أم متجر، وهل التتبع
  مثبّت هناك؟
- `intake-paid-social.q.launch`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `intake-paid-social.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-paid-social.dir.offer-led-creative`
  EN: Offer-led creative: the price or deal first, a clear button.
  AR: إعلانات تقودها العروض: السعر أو الصفقة أولًا وزر واضح.
- `intake-paid-social.dir.story-led-video`
  EN: Story-led video: short, human stories before the offer.
  AR: فيديو تقوده القصة: حكايات قصيرة إنسانية قبل العرض.
- `intake-paid-social.dir.clean-product-first`
  EN: Clean product first: the product, plain background, few words.
  AR: المنتج أولًا بنظافة: المنتج وخلفية بسيطة وكلمات قليلة.

### intake-paid (23 lines, gated)

- `intake-paid.name`
  EN: Paid media
  AR: الإعلانات المدفوعة
- `intake-paid.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-paid.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-paid.q.goal`
  EN: What result must paid media deliver: leads, sales, bookings or
  awareness, and what is one worth to you in AED?
  AR: ما النتيجة التي يجب أن يحققها الإعلان المدفوع: عملاء محتملون، مبيعات،
  حجوزات أم وعي بالعلامة، وكم تساوي كل نتيجة بالدرهم؟
- `intake-paid.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-paid.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-paid.q.references`
  EN: Share two or three ads or campaigns you love, even outside your
  industry, and tell me in a few words what you like about each. No sites in
  mind? Say: show me three directions.
  AR: شاركنا إعلانين أو ثلاثة تعجبك، حتى من خارج مجالك، وأخبرنا بكلمات قليلة
  ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة اتجاهات.
- `intake-paid.q.feel`
  EN: How should your ads feel to the people who see them?
  AR: كيف تريد أن تبدو إعلاناتك لمن يشاهدها؟
- `intake-paid.q.feel.c0`
  EN: premium and restrained
  AR: راقية ومتحفظة
- `intake-paid.q.feel.c1`
  EN: bold, direct and offer-led
  AR: جريئة ومباشرة تركز على العرض
- `intake-paid.q.feel.c2`
  EN: friendly, proof-led and reassuring
  AR: ودودة تعتمد على الإثباتات وتبعث الطمأنينة
- `intake-paid.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-paid.q.channels`
  EN: Which channels do you want considered: search, social, video, display,
  outdoor?
  AR: ما القنوات التي تريد دراستها: البحث، التواصل الاجتماعي، الفيديو،
  الإعلانات المصوّرة، الإعلانات الخارجية؟
- `intake-paid.q.audience`
  EN: Where are your buyers (which emirates), what languages do they use, and
  who should we leave out?
  AR: أين يوجد مشتروك (في أي إمارات)، وما اللغات التي يستخدمونها، ومن الذين
  ينبغي استبعادهم؟
- `intake-paid.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-paid.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-paid.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-paid.q.tracking`
  EN: Where should a result be counted: a form, calls, WhatsApp or a checkout,
  and is tracking already installed?
  AR: أين يُحتسب النجاح: نموذج، مكالمات، WhatsApp أم صفحة دفع، وهل التتبع
  مثبّت بالفعل؟
- `intake-paid.q.launch`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `intake-paid.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-paid.dir.search-led`
  EN: Search-led: catch people already looking, then widen.
  AR: يقوده البحث: نصل إلى من يبحث بالفعل ثم نوسّع.
- `intake-paid.dir.social-led`
  EN: Social-led: create demand with strong visuals and video.
  AR: تقوده المنصات الاجتماعية: نصنع الطلب بصور وفيديو قويين.
- `intake-paid.dir.balanced-mix`
  EN: Balanced mix: search and social share the budget.
  AR: مزيج متوازن: يتقاسم البحث والتواصل الاجتماعي الميزانية.

### intake-search-keywords (24 lines, waiting)

- `intake-search-keywords.name`
  EN: Search keywords
  AR: الكلمات المفتاحية للبحث
- `intake-search-keywords.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-search-keywords.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-search-keywords.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-search-keywords.q.goal`
  EN: What should people searching for you do next: call, book, buy or read,
  and which searches matter most?
  AR: ماذا يجب أن يفعل من يبحث عنك بعد ذلك: الاتصال، الحجز، الشراء أم القراءة،
  وما أهم عمليات البحث لديك؟
- `intake-search-keywords.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-search-keywords.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-search-keywords.q.references`
  EN: Name two or three sites that show up well in search for your field, or
  that you admire, and tell me what you like about each. No sites in mind?
  Say: show me three directions.
  AR: اذكر موقعين أو ثلاثة تظهر جيدًا في البحث في مجالك أو تعجبك، وأخبرنا
  بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة
  اتجاهات.
- `intake-search-keywords.q.feel`
  EN: Which kind of search should we go after first?
  AR: أي نوع من عمليات البحث نبدأ به أولًا؟
- `intake-search-keywords.q.feel.c0`
  EN: buyers ready to act
  AR: مشترون مستعدون للشراء
- `intake-search-keywords.q.feel.c1`
  EN: questions people ask while they compare
  AR: أسئلة يطرحها الناس أثناء المقارنة
- `intake-search-keywords.q.feel.c2`
  EN: near-me and local searches
  AR: عمليات البحث القريبة والمحلية
- `intake-search-keywords.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-search-keywords.q.services`
  EN: List your main products or services, and any terms or brands we must
  never target.
  AR: اذكر منتجاتك أو خدماتك الرئيسية، وأي مصطلحات أو علامات تجارية يجب ألا
  نستهدفها أبدًا.
- `intake-search-keywords.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-search-keywords.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-search-keywords.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-search-keywords.q.tools`
  EN: Which tools or reports do you already use for keywords?
  AR: ما الأدوات أو التقارير التي تستخدمها حاليًا للكلمات المفتاحية؟
- `intake-search-keywords.q.launch`
  EN: By what date do you need the keyword map?
  AR: في أي تاريخ تحتاج إلى خريطة الكلمات المفتاحية؟
- `intake-search-keywords.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-search-keywords.q.spellings`
  EN: Do your buyers spell your name or services in several ways in Arabic or
  English? List the ones you know.
  AR: هل يكتب مشتروك اسمك أو خدماتك بأكثر من صيغة بالعربية أو الإنجليزية؟ اذكر
  ما تعرفه منها.
- `intake-search-keywords.dir.buyer-intent-first`
  EN: Buyer-intent first: searches that end in a call or a sale.
  AR: نية الشراء أولًا: عمليات بحث تنتهي بمكالمة أو بيع.
- `intake-search-keywords.dir.questions-and-topics`
  EN: Questions and topics: what people ask before they choose.
  AR: الأسئلة والموضوعات: ما يسأل عنه الناس قبل أن يختاروا.
- `intake-search-keywords.dir.near-me-local`
  EN: Near-me and local: area names, opening hours, maps.
  AR: القريب والمحلي: أسماء المناطق وساعات العمل والخرائط.

### intake-search-optimisation (22 lines, waiting)

- `intake-search-optimisation.name`
  EN: SEO, GEO, AEO, AIO and SXO
  AR: SEO وGEO وAEO وAIO وSXO
- `intake-search-optimisation.stage.business-goal`
  EN: Business and goal
  AR: النشاط والهدف
- `intake-search-optimisation.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-search-optimisation.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-search-optimisation.q.goal`
  EN: What should better search and smart-answer visibility bring you: calls,
  bookings, sales or trust, and how many per month today?
  AR: ما الذي تريد أن يحققه تحسين الظهور في البحث وفي الإجابات الذكية:
  مكالمات، حجوزات، مبيعات أم ثقة، وما عددها شهريًا اليوم؟
- `intake-search-optimisation.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `intake-search-optimisation.stage.taste-references`
  EN: Taste and references
  AR: الذوق والمراجع
- `intake-search-optimisation.q.references`
  EN: Name two or three sites that rank or get cited well in your field, or
  that you admire, and tell me what you like about each. No sites in mind?
  Say: show me three directions.
  AR: اذكر موقعين أو ثلاثة تحتل مراتب جيدة أو يُستشهد بها في مجالك أو تعجبك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `intake-search-optimisation.q.feel`
  EN: Which route should we lean on first?
  AR: أي مسار نعتمد عليه أولًا؟
- `intake-search-optimisation.q.feel.c0`
  EN: local visibility: maps, reviews and area pages
  AR: الظهور المحلي: الخرائط والتقييمات وصفحات المناطق
- `intake-search-optimisation.q.feel.c1`
  EN: authority guides and direct answers
  AR: أدلة موثوقة وإجابات مباشرة
- `intake-search-optimisation.q.feel.c2`
  EN: service and product pages that convert
  AR: صفحات خدمات ومنتجات تحقق التحويل
- `intake-search-optimisation.stage.scope`
  EN: Scope
  AR: النطاق
- `intake-search-optimisation.q.priorities`
  EN: Which services, products or pages matter most to rank, and which can
  wait?
  AR: ما الخدمات أو المنتجات أو الصفحات الأهم للظهور، وما التي يمكن تأجيلها؟
- `intake-search-optimisation.q.language`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `intake-search-optimisation.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-search-optimisation.stage.technical-launch`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `intake-search-optimisation.q.launch`
  EN: By what date should the work begin?
  AR: في أي تاريخ يجب أن يبدأ العمل؟
- `intake-search-optimisation.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-search-optimisation.dir.local-visibility-first`
  EN: Local visibility first: maps, reviews and area pages.
  AR: الظهور المحلي أولًا: الخرائط والتقييمات وصفحات المناطق.
- `intake-search-optimisation.dir.authority-and-answers`
  EN: Authority and answers: guides that search and smart assistants cite.
  AR: الموثوقية والإجابات: أدلة تستشهد بها محركات البحث والمساعدات الذكية.
- `intake-search-optimisation.dir.service-pages-first`
  EN: Service pages first: fix the pages that earn the enquiry.
  AR: صفحات الخدمات أولًا: نحسّن الصفحات التي تجلب الاستفسارات.

### intake-website (27 lines, waiting)

- `intake-website.name`
  EN: Website
  AR: موقع إلكتروني
- `intake-website.stage.business-goal`
  EN: Business and conversion goal
  AR: النشاط وهدف التحويل
- `intake-website.q.contact`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `intake-website.q.offer`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `intake-website.q.action`
  EN: When someone lands on your site, what is the single most important
  action you want them to take (book a call, buy, request a quote, WhatsApp
  you)?
  AR: عندما يصل أحدهم إلى موقعك، ما الإجراء الأهم الذي تريده أن يتخذه (حجز
  مكالمة، الشراء، طلب عرض سعر، مراسلتك على WhatsApp)؟
- `intake-website.q.whyUs`
  EN: Why do your best customers choose you over your top two competitors?
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟
- `intake-website.stage.taste-references`
  EN: Brand vibe and visual taste
  AR: هوية العلامة والذوق البصري
- `intake-website.q.references`
  EN: Share two or three websites you love, even outside your industry, and
  tell me in a few words what you like about each. No sites in mind? Say: show
  me three directions.
  AR: شاركنا موقعين أو ثلاثة تعجبك، حتى من خارج مجالك، وأخبرنا بكلمات قليلة ما
  يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة اتجاهات.
- `intake-website.q.feel`
  EN: If your brand walked into a room, how would it feel?
  AR: لو دخلت علامتك التجارية إلى غرفة، فما الانطباع الذي ستتركه؟
- `intake-website.q.feel.c0`
  EN: ultra-luxury and minimal
  AR: فخامة فائقة وبساطة
- `intake-website.q.feel.c1`
  EN: bold, high-energy and modern
  AR: جريئة ونشيطة وعصرية
- `intake-website.q.feel.c2`
  EN: warm, trustworthy and approachable
  AR: دافئة وموثوقة وقريبة من الناس
- `intake-website.stage.scope`
  EN: Scope and practical logistics
  AR: النطاق والجوانب العملية
- `intake-website.q.tools`
  EN: Which tools must the site connect to: WhatsApp, booking, CRM, payment,
  email? Say none if none.
  AR: بأي أدوات يجب أن يرتبط الموقع: WhatsApp، الحجز، إدارة العملاء، الدفع،
  البريد؟ اكتب لا شيء إن لم يكن هناك.
- `intake-website.q.language`
  EN: Should the site be in English, Arabic or both? The Arabic will be Modern
  Standard Arabic.
  AR: هل يكون الموقع بالإنجليزية أم بالعربية أم بهما؟ سيُكتب المحتوى العربي
  بالفصحى المعاصرة.
- `intake-website.q.deliverables`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `intake-website.stage.technical-launch`
  EN: Technical and launch logistics
  AR: الجوانب التقنية والإطلاق
- `intake-website.q.traffic`
  EN: Where is your traffic coming from (ads, search, social, word of mouth)?
  AR: من أين يأتي زوّارك (إعلانات، محركات البحث، التواصل الاجتماعي، التوصية
  الشفهية)؟
- `intake-website.q.maintainer`
  EN: Who will update text, prices or blog posts after launch?
  AR: من سيحدّث النصوص أو الأسعار أو المقالات بعد الإطلاق؟
- `intake-website.q.launch`
  EN: By what date do you need the site live?
  AR: في أي تاريخ تحتاج إلى أن يكون الموقع جاهزًا ومنشورًا؟
- `intake-website.q.enquiries`
  EN: Where must form enquiries arrive (which email, WhatsApp number or
  system), and who answers them?
  AR: إلى أين يجب أن تصل استفسارات النماذج (أي بريد أو رقم WhatsApp أو نظام)،
  ومن يردّ عليها؟
- `intake-website.stage.local-details`
  EN: Local details
  AR: التفاصيل المحلية
- `intake-website.dir.dark-editorial-luxury`
  EN: Dark editorial luxury: deep tones, large type, slow reveals.
  AR: فخامة تحريرية داكنة: ألوان عميقة وخطوط كبيرة وانتقالات هادئة.
- `intake-website.dir.clean-swiss-tech`
  EN: Clean Swiss tech: crisp grid, plain type, one sharp accent.
  AR: تقنية سويسرية نظيفة: شبكة دقيقة وخطوط بسيطة ولون مميز واحد.
- `intake-website.dir.warm-minimalist`
  EN: Warm minimalist: soft light tones, space and real photography.
  AR: بساطة دافئة: ألوان فاتحة ناعمة ومساحات واسعة وصور حقيقية.
- `intake-website.q.testimonials`
  EN: Has a customer said something we may show? Send their exact words in
  quotation marks, then their name, then (agreed) if they agreed to it being
  shown, like this: "words" - Name (agreed). Separate several with a
  semicolon. Say none if none.
  AR: هل قال أحد العملاء كلامًا يمكننا عرضه؟ أرسل كلماته كما قالها بين علامتي
  تنصيص، ثم اسمه، ثم (وافق) إذا وافق على نشرها، هكذا: «الكلام» - الاسم (وافق).
  افصل بين أكثر من رأي بفاصلة منقوطة. إذا لم يوجد فقل: لا يوجد.
- `intake-website.q.prices`
  EN: Should the site show any prices? Write each as the item, a colon, then
  the price in AED, like this: Item: AED 100. Separate several with a
  semicolon. Say none if you want none.
  AR: هل تريد أن يعرض الموقع أسعارًا؟ اكتب كل سعر هكذا: اسم الخدمة ثم نقطتان
  ثم السعر بالدرهم، مثل: الخدمة: 100 درهم. افصل بين الأسعار بفاصلة منقوطة. إذا
  لم ترد عرضها فقل: لا يوجد.

### invoice (16 lines, gated)

- `invoice.invoice`
  EN: Invoice
  AR: فاتورة
- `invoice.number`
  EN: Number
  AR: الرقم
- `invoice.date`
  EN: Date
  AR: التاريخ
- `invoice.from`
  EN: From
  AR: من
- `invoice.trade-name-arabic`
  EN: Trade name (Arabic)
  AR: الاسم التجاري (بالعربية)
- `invoice.address`
  EN: Address
  AR: العنوان
- `invoice.contact`
  EN: Contact
  AR: التواصل
- `invoice.licence-number`
  EN: Licence number
  AR: رقم الرخصة
- `invoice.registration-number`
  EN: Registration number
  AR: رقم السجل
- `invoice.to`
  EN: To
  AR: إلى
- `invoice.total-aed`
  EN: Total (AED)
  AR: الإجمالي بالدرهم
- `invoice.credit-for-the-study-fee-paid`
  EN: Credit for the study fee paid (AED)
  AR: رصيد رسوم الدراسة المدفوعة بالدرهم
- `invoice.amount-due-aed`
  EN: Amount due (AED)
  AR: المبلغ المستحق بالدرهم
- `invoice.line-content`
  EN: Content
  AR: محتوى
- `invoice.line-boosting`
  EN: Boosting
  AR: ترويج
- `invoice.line-service`
  EN: Service
  AR: خدمة

### logo-guide (40 lines, gated)

- `logo-guide.title`
  EN: Your {name} logo and business kit: how to use it
  AR: شعار {name} وحقيبة الأعمال: كيف تستخدمها
- `logo-guide.intro`
  EN: Everything in this zip is yours to use. Here is how to print the cards,
  set up your e-mail signature and order your stamp.
  AR: كل ما في هذا الملف المضغوط لك. إليك طريقة طباعة البطاقات وإعداد توقيع
  البريد الإلكتروني وطلب الختم.
- `logo-guide.made`
  EN: Made for you by MubinFlow - Marketing.
  AR: أُعدّ لك عبر MubinFlow - Marketing.
- `logo-guide.inside_1`
  EN: logo/: your logo as svg, pdf and png, in English, Arabic, bilingual and
  stacked versions, in colour, one colour, reversed and black
  AR: ‏logo/: شعارك بصيغ svg و pdf و png بنسخ إنجليزية وعربية وثنائية اللغة
  ومكدّسة، بالألوان وبلون واحد ومعكوسًا وبالأسود
- `logo-guide.inside_2`
  EN: print/: business cards and letterheads as print-ready PDF files, with
  bleed and crop marks
  AR: ‏print/: بطاقات العمل والأوراق الرسمية بملفات PDF جاهزة للطباعة، مع هامش
  القص وعلامات القص
- `logo-guide.inside_3`
  EN: signature/: your e-mail signature
  AR: ‏signature/: توقيع بريدك الإلكتروني
- `logo-guide.inside_4`
  EN: stamp/: your company stamp as vector files, round and rectangular, in
  blue and in black
  AR: ‏stamp/: ختم الشركة بملفات متجهة، دائري ومستطيل، بالأزرق وبالأسود
- `logo-guide.inside_6`
  EN: data-sheet.json: the details we used, as you confirmed them
  AR: ‏data-sheet.json: البيانات التي استخدمناها كما أكدتها
- `logo-guide.print_1`
  EN: Business card size: 85 x 55 mm, with 3 mm bleed on every side (the PDF
  files carry crop marks).
  AR: مقاس بطاقة العمل: 85 × 55 مم، مع هامش قص 3 مم من كل جانب (ملفات PDF تحمل
  علامات القص).
- `logo-guide.print_2`
  EN: Send the print/ PDF files to your printer as they are. Ask for 350 gsm
  uncoated or silk board for cards unless you prefer another stock.
  AR: أرسل ملفات PDF الموجودة في print/ إلى المطبعة كما هي. اطلب ورقًا بوزن
  350 غرامًا للمتر المربع (gsm) غير مصقول أو نصف لامع ما لم تفضّل غيره.
- `logo-guide.print_3`
  EN: Colours are set for screen (RGB). Ask your printer to proof the brand
  colours on the stock you choose before the full run.
  AR: الألوان مضبوطة للشاشة (RGB). اطلب من المطبعة تجربة طباعة لألوان علامتك
  على الورق الذي تختاره قبل الطباعة الكاملة.
- `logo-guide.print_4`
  EN: Keep the logo clear of the trim edge and do not stretch it. The smallest
  size it reads at is stated in the kit.
  AR: أبقِ الشعار بعيدًا عن حافة القص ولا تمدّده. أصغر حجم يظهر به مذكور في
  الحقيبة.
- `logo-guide.sig_1`
  EN: Open signature/email-signature-1.html in a browser, select all and copy.
  AR: افتح signature/email-signature-1.html في المتصفح، حدّد الكل ثم انسخ.
- `logo-guide.sig_2`
  EN: Gmail: Settings, See all settings, General, Signature. Create a new
  signature and paste.
  AR: ‏Gmail: «Settings»، «See all settings»، «General»، «Signature». أنشئ
  توقيعًا جديدًا والصق.
- `logo-guide.sig_3`
  EN: Outlook: Settings, Mail, Compose and reply, Email signature. Paste, then
  save.
  AR: ‏Outlook: «Settings»، «Mail»، «Compose and reply»، «Email signature».
  الصق ثم احفظ.
- `logo-guide.sig_4`
  EN: Apple Mail: Settings, Signatures. Add a signature, paste it into the
  right-hand box and untick "Always match my default message font".
  AR: ‏Apple Mail: «Settings»، «Signatures». أضف توقيعًا والصقه في المربع
  الأيمن وألغِ تحديد «Always match my default message font».
- `logo-guide.sig_5`
  EN: Send yourself a test and open it on a phone, in light and dark mode.
  AR: أرسل لنفسك رسالة تجريبية وافتحها على الهاتف في الوضعين الفاتح والداكن.
- `logo-guide.stamp_1`
  EN: Give your stamp maker the SVG files in stamp/. They are outlined
  vectors: no font is needed.
  AR: سلّم صانع الأختام ملفات SVG في stamp/. هي رسوم متجهة حُوّلت نصوصها إلى
  مسارات، فلا حاجة إلى أي خط.
- `logo-guide.stamp_2`
  EN: Choose round or rectangular, and blue or black ink. Rubber and
  self-inking stamps both work from the same file.
  AR: اختر دائريًا أو مستطيلًا، وحبرًا أزرق أو أسود. يصلح الملف نفسه لختم
  مطاطي ولختم ذاتي الحبر.
- `logo-guide.stamp_3`
  EN: Ask the stamp maker for the impression size they advise; the artwork
  scales without loss.
  AR: اسأل صانع الأختام عن المقاس الذي ينصح به؛ يتغير حجم الرسم دون فقدان
  الجودة.
- `logo-guide.stamp_4`
  EN: Some makers ask to see your trade licence. Check wording and any rules
  about stamps with the stamp maker and with the authority that issued your
  licence: we lay out what you gave us and do not confirm what a stamp may
  say.
  AR: قد يطلب بعض الصانعين الاطلاع على رخصتك التجارية. راجع صياغة الختم وأي
  قواعد تخصه مع صانع الأختام ومع الجهة التي أصدرت رخصتك: نحن نرتّب ما قدّمته
  لنا ولا نؤكد ما يجوز أن يحمله الختم.
- `logo-guide.dos_1`
  EN: Use the logo files exactly as supplied.
  AR: استخدم ملفات الشعار كما سُلّمت دون تعديل.
- `logo-guide.dos_2`
  EN: Keep clear space around the logo of at least a quarter of the mark's
  width.
  AR: اترك حول الشعار مساحة فارغة لا تقل عن ربع عرض العلامة.
- `logo-guide.dos_3`
  EN: Use the reversed version on dark grounds.
  AR: استخدم النسخة المعكوسة على الخلفيات الداكنة.
- `logo-guide.dos_4`
  EN: Use the one-colour or black version when only one ink is available.
  AR: استخدم نسخة اللون الواحد أو الأسود حين يتوفر حبر واحد فقط.
- `logo-guide.dos_5`
  EN: Keep the Arabic and English lockups at equal visual weight.
  AR: أبقِ النسخة العربية والنسخة الإنجليزية متكافئتين في الحضور البصري.
- `logo-guide.donts_1`
  EN: Do not stretch, squeeze, rotate or recolour the logo.
  AR: لا تمدّد الشعار ولا تضغطه ولا تُدِره ولا تغيّر ألوانه.
- `logo-guide.donts_2`
  EN: Do not add shadows, glows, outlines or other effects.
  AR: لا تضف إليه ظلالًا أو توهجًا أو حدودًا أو أي مؤثرات.
- `logo-guide.donts_3`
  EN: Do not place it over a busy photograph without the white version.
  AR: لا تضعه فوق صورة مزدحمة دون النسخة البيضاء.
- `logo-guide.donts_4`
  EN: Do not rebuild the logo or the name in another typeface.
  AR: لا تُعد رسم الشعار أو الاسم بخط آخر.
- `logo-guide.donts_5`
  EN: Do not use it smaller than the minimum size stated in the kit.
  AR: لا تستخدمه بحجم أصغر من الحد الأدنى المذكور في الحقيبة.
- `logo-guide.h_1`
  EN: What is inside
  AR: ما في الملف
- `logo-guide.h_2`
  EN: Printing your cards
  AR: طباعة البطاقات
- `logo-guide.h_3`
  EN: Your e-mail signature
  AR: توقيع بريدك الإلكتروني
- `logo-guide.h_4`
  EN: Ordering your stamp
  AR: طلب الختم
- `logo-guide.h_5`
  EN: Do
  AR: افعل
- `logo-guide.h_6`
  EN: Don't
  AR: لا تفعل
- `logo-guide.readme_pointer`
  EN: Open guide/index.html first: it explains printing, your e-mail signature
  and your stamp. The Arabic guide is guide/ar/index.html.
  AR: افتح guide/index.html أولًا: يشرح الطباعة وتوقيع البريد والختم. الدليل
  العربي في guide/ar/index.html.
- `logo-guide.readme_title`
  EN: {name}: your logo and business kit
  AR: ‏{name}: شعارك وحقيبة أعمالك
- `logo-guide.readme_made`
  EN: Made for you by MubinFlow - Marketing.
  AR: أُعدّ لك عبر MubinFlow - Marketing.

### logo-readme (6 lines, gated)

- `logo-readme.title`
  EN: Your logo kit
  AR: حقيبة شعارك
- `logo-readme.logo`
  EN: your logo. Use it on your sign, packaging, website and social pages.
  AR: شعارك. استخدمه على لافتتك وعبواتك وموقعك وصفحاتك على مواقع التواصل
  الاجتماعي.
- `logo-readme.cards`
  EN: your business card drafts. Give them to a printer.
  AR: هذه مسودات بطاقات العمل. سلّمها إلى المطبعة.
- `logo-readme.signature`
  EN: your email signature. Paste it into your email settings.
  AR: توقيع بريدك الإلكتروني. أضفه إلى إعدادات بريدك.
- `logo-readme.stamp`
  EN: artwork for your company stamp, round and rectangular, in blue and in
  black. Give it to your own stamp maker; it is not an official stamp.
  AR: تصميم ختم شركتك، دائري ومستطيل، بالأزرق وبالأسود. سلّمه إلى صانع الأختام
  الذي تختاره؛ وهو ليس ختمًا رسميًا.
- `logo-readme.guide`
  EN: how to point your domain and set up hosting.
  AR: كيفية ربط نطاقك وإعداد الاستضافة.

### logo-watch (5 lines, gated)

- `logo-watch.brief-confirm`
  EN: confirm your brief
  AR: تأكيد ملخص طلبك
- `logo-watch.intake`
  EN: answer our questions about your business
  AR: الإجابة عن أسئلتنا حول نشاطك
- `logo-watch.payment`
  EN: complete your payment
  AR: إتمام الدفع
- `logo-watch.pick`
  EN: pick your logo
  AR: اختيار شعارك
- `logo-watch.review`
  EN: approve your logo kit or tell us what to change
  AR: اعتماد حقيبة شعارك أو إخبارنا بما نغيّره

### occasions (12 lines, gated)

- `occasions.new-year`
  EN: New Year
  AR: رأس السنة الميلادية
- `occasions.national-day`
  EN: National Day (Eid Al Etihad)
  AR: اليوم الوطني (عيد الاتحاد)
- `occasions.flag-day`
  EN: Flag Day
  AR: يوم العلم
- `occasions.commemoration-day`
  EN: Commemoration Day
  AR: يوم الشهيد
- `occasions.ramadan-start`
  EN: Ramadan begins
  AR: بداية شهر رمضان
- `occasions.ramadan-end`
  EN: Last day of Ramadan
  AR: آخر يوم من رمضان
- `occasions.eid-al-fitr`
  EN: Eid al-Fitr
  AR: عيد الفطر
- `occasions.arafat-day`
  EN: Arafat Day
  AR: يوم عرفة
- `occasions.eid-al-adha`
  EN: Eid al-Adha
  AR: عيد الأضحى
- `occasions.hijri-new-year`
  EN: Hijri New Year
  AR: رأس السنة الهجرية
- `occasions.prophets-birthday`
  EN: Prophet's birthday
  AR: المولد النبوي الشريف
- `occasions.ae-week`
  EN: United Arab Emirates
  AR: الإمارات العربية المتحدة

### order-notes (5 lines, gated)

- `order-notes.closed`
  EN: Your order is now closed: we have not heard from you for 30 days since
  you paid. As the terms say, there is no refund. To go ahead, please place a
  new order.
  AR: تم إغلاق طلبك: لم نتلقَّ ردًّا منك منذ 30 يومًا من تاريخ الدفع. وكما تنص
  الشروط، لا يوجد استرداد للمبلغ. للمتابعة، يرجى تقديم طلب جديد.
- `order-notes.issue`
  EN: You have used both rounds of changes and we have not received your
  approval. What exactly is the issue? Please reply and tell us. A senior
  member of our team will read your answer.
  AR: لقد استخدمتَ جولتَي التعديل ولم يصلنا اعتمادك. ما المشكلة بالتحديد؟ نرجو
  أن تردّ علينا وتخبرنا بها. وسيقرأ ردَّك مسؤول كبير في فريقنا.
- `order-notes.issueLink`
  EN: You can also write to us here: {link}
  AR: ويمكنك أيضًا مراسلتنا من هنا: {link}
- `order-notes.nudge`
  EN: A reminder from us: to carry on with your order we need you to {owes}.
  We will remind you once a day until you do.
  AR: تذكير منا: لنواصل العمل على طلبك نحتاج منك {owes}. سنذكّرك مرة كل يوم
  إلى أن يتم ذلك.
- `order-notes.owes`
  EN: reply to our last question
  AR: الرد على سؤالنا الأخير

### print-labels (33 lines, gated)

- `print-labels.about`
  EN: About us
  AR: من نحن
- `print-labels.services`
  EN: Our services
  AR: خدماتنا
- `print-labels.team`
  EN: Our team
  AR: فريقنا
- `print-labels.contact`
  EN: Contact
  AR: تواصل معنا
- `print-labels.credentials`
  EN: Certificates and memberships
  AR: الشهادات والعضويات
- `print-labels.licence`
  EN: Licence
  AR: الرخصة
- `print-labels.trn`
  EN: Tax registration number
  AR: رقم التسجيل الضريبي
- `print-labels.phone`
  EN: Phone
  AR: الهاتف
- `print-labels.whatsapp`
  EN: WhatsApp
  AR: WhatsApp
- `print-labels.email`
  EN: Email
  AR: البريد الإلكتروني
- `print-labels.web`
  EN: Website
  AR: الموقع الإلكتروني
- `print-labels.address`
  EN: Address
  AR: العنوان
- `print-labels.hours`
  EN: Opening hours
  AR: ساعات العمل
- `print-labels.quotation`
  EN: Quotation
  AR: عرض سعر
- `print-labels.invoice`
  EN: Invoice
  AR: فاتورة
- `print-labels.certificate`
  EN: Certificate
  AR: شهادة
- `print-labels.number`
  EN: Number
  AR: الرقم
- `print-labels.date`
  EN: Date
  AR: التاريخ
- `print-labels.validUntil`
  EN: Valid until
  AR: صالح حتى
- `print-labels.dueDate`
  EN: Due date
  AR: تاريخ الاستحقاق
- `print-labels.billTo`
  EN: To
  AR: إلى
- `print-labels.description`
  EN: Description
  AR: الوصف
- `print-labels.qty`
  EN: Qty
  AR: الكمية
- `print-labels.unitPrice`
  EN: Unit price
  AR: سعر الوحدة
- `print-labels.amount`
  EN: Amount
  AR: المبلغ
- `print-labels.subtotal`
  EN: Subtotal
  AR: المجموع الفرعي
- `print-labels.tax`
  EN: Tax
  AR: الضريبة
- `print-labels.total`
  EN: Total
  AR: الإجمالي
- `print-labels.notes`
  EN: Notes
  AR: ملاحظات
- `print-labels.subject`
  EN: Subject
  AR: الموضوع
- `print-labels.presentedTo`
  EN: Presented to
  AR: مقدَّم إلى
- `print-labels.reason`
  EN: For
  AR: عن
- `print-labels.signed`
  EN: Signature
  AR: التوقيع

### scene-chat-ui (9 lines, waiting)

- `scene-chat-ui.title`
  EN: Move the scene
  AR: حرّك المشهد
- `scene-chat-ui.hint`
  EN: Say what you would like changed in the moving scene: its colour, speed
  or density. We say it back and change nothing until you agree.
  AR: اكتب ما تريد تغييره في المشهد المتحرك: لونه أو سرعته أو كثافته. سنعيد
  صياغته لك، ولن نغيّر شيئاً حتى توافق.
- `scene-chat-ui.label`
  EN: What would you like to change?
  AR: ما الذي تريد تغييره؟
- `scene-chat-ui.send`
  EN: Send
  AR: إرسال
- `scene-chat-ui.you`
  EN: You
  AR: أنت
- `scene-chat-ui.us`
  EN: Us
  AR: نحن
- `scene-chat-ui.none`
  EN: Nothing said yet.
  AR: لا رسائل بعد.
- `scene-chat-ui.waiting`
  EN: Waiting for your answer. Reply yes to go ahead, or say what to change.
  AR: بانتظار ردّك. اكتب نعم للمتابعة، أو قل ما تريد تغييره.
- `scene-chat-ui.round`
  EN: Each request you confirm uses one of your included rounds.
  AR: كل طلب تؤكده يستهلك واحدة من الجولات المشمولة في طلبك.

### scene-chat (5 lines, gated)

- `scene-chat.colour`
  EN: colour
  AR: اللون
- `scene-chat.speed`
  EN: speed
  AR: السرعة
- `scene-chat.density`
  EN: density
  AR: الكثافة
- `scene-chat.outside`
  EN: This chat moves only the colour, speed and density of the scene. I
  cannot change that here.
  AR: هذه المحادثة تغيّر لون المشهد وسرعته وكثافته فقط، ولا يمكنني تغيير ذلك
  هنا.
- `scene-chat.missing`
  EN: This scene has no {word} setting I can move.
  AR: ليس في هذا المشهد إعداد {word} يمكنني تغييره.

### schedule-order (14 lines, gated)

- `schedule-order.calendarReady`
  EN: Your posting calendar is ready: {n} posts, the first on {first}. Each
  one goes out only after you approve it.
  AR: جدول النشر جاهز: {n} منشورات، أولها بتاريخ {first}. لا يُنشر أي منها إلا
  بعد موافقتكم.
- `schedule-order.campaignAsk`
  EN: We suggest boosting one post for {days} days at AED {aed} a day, from
  your own ad account. Nothing is spent until you approve it.
  AR: نقترح الترويج لمنشور واحد لمدة {days} أيام بمبلغ {aed} درهمًا يوميًا من
  حسابكم الإعلاني. لن يُصرف شيء قبل موافقتكم.
- `schedule-order.campaignNear`
  EN: Your campaign has used AED {spent} of the AED {total} you approved. It
  stops at the full amount.
  AR: استهلكت حملتكم {spent} درهمًا من أصل {total} درهمًا وافقتم عليها. ستتوقف
  عند المبلغ كاملًا.
- `schedule-order.campaignStopped`
  EN: Your campaign reached the AED {total} you approved and was paused.
  AR: بلغت حملتكم المبلغ الذي وافقتم عليه، وهو {total} درهمًا، وأُوقفت.
- `schedule-order.held`
  EN: The post "{id}" was not sent: {why}. We are fixing it.
  AR: لم يُرسل المنشور «{id}»: {why}. نعمل على إصلاحه.
- `schedule-order.linkAccounts`
  EN: To start, link your own accounts with one tap each: {links}. We only ask
  for the right to post.
  AR: للبدء، اربطوا حساباتكم الخاصة بنقرة واحدة لكل حساب: {links}. نطلب فقط
  صلاحية النشر.
- `schedule-order.listJoin`
  EN: {a}, {b}
  AR: {a}، {b}
- `schedule-order.paidAndStarting`
  EN: Your payment is received. We are setting up your posting calendar now
  and will ask you to link your accounts.
  AR: وصلنا دفعكم. نجهّز الآن جدول النشر وسنطلب منكم ربط حساباتكم.
- `schedule-order.paidAndWaiting`
  EN: Your payment is received. Your scheduling service starts as soon as the
  connection to your accounts is ready; we will tell you.
  AR: وصلنا دفعكم. تبدأ خدمة الجدولة فور جاهزية الاتصال بحساباتكم، وسنخبركم.
- `schedule-order.payFirst`
  EN: Your scheduling service starts once the payment is made. Nothing is
  posted before then.
  AR: تبدأ خدمة الجدولة بعد إتمام الدفع. لن يُنشر شيء قبل ذلك.
- `schedule-order.posted`
  EN: The post "{id}" is scheduled for {when} (Gulf time) on your own account.
  AR: المنشور «{id}» مجدول في {when} (بتوقيت الخليج) على حسابكم.
- `schedule-order.report`
  EN: Your report for {from} to {to}: {posts} posts, reach {reach},
  {engagements} engagements; reach changed by {reachChange} per cent against
  the period before we started.
  AR: تقريركم عن الفترة من {from} إلى {to}: {posts} منشورات، الوصول {reach}،
  {engagements} تفاعلًا؛ تغيّر الوصول بنسبة {reachChange} بالمئة مقارنة
  بالفترة التي سبقت بدايتنا.
- `schedule-order.reportNoBase`
  EN: Your report for {from} to {to}: {posts} posts, reach {reach},
  {engagements} engagements; there is no earlier period to compare with.
  AR: تقريركم عن الفترة من {from} إلى {to}: {posts} منشورات، الوصول {reach}،
  {engagements} تفاعلًا؛ لا توجد مدة سابقة للمقارنة.
- `schedule-order.silenceReminder`
  EN: The post "{id}" waits for you. If we hear nothing by {by} it goes out as
  approved. Sign in to approve it or ask for a change.
  AR: المنشور «{id}» بانتظاركم. إن لم نسمع منكم قبل {by} فسيُنشر كما هو.
  ادخلوا للموافقة أو لطلب تعديل.

### search-placements (36 lines, waiting)

- `search-placements.match.food`
  EN: food, restaurant, bakery, cafe, coffee, dining, catering
  AR: طعام، مطعم، مخبز، مقهى، قهوة، تقديم الطعام
- `search-placements.match.retail`
  EN: shop, shops, retail, boutique, store, gifts
  AR: متجر، متاجر، تجزئة، بوتيك، هدايا
- `search-placements.match.health`
  EN: health, clinic, dental, medical, wellbeing, pharmacy
  AR: صحة، عيادة، أسنان، طبي، صيدلية
- `search-placements.match.beauty`
  EN: beauty, salon, spa, wellness, skincare, barber
  AR: تجميل، صالون، سبا، عناية بالبشرة، حلاقة
- `search-placements.match.property`
  EN: property, real estate, rental, apartments, villas
  AR: عقارات، عقار، إيجار، شقق، فلل
- `search-placements.match.education`
  EN: school, nursery, tutoring, education, training
  AR: مدرسة، حضانة، دروس، تعليم، تدريب
- `search-placements.match.hospitality`
  EN: hotel, hotels, tourism, resort, stay, tours
  AR: فندق، فنادق، سياحة، منتجع، جولات
- `search-placements.match.automotive`
  EN: car, cars, garage, workshop, tyres, automotive
  AR: سيارات، سيارة، ورشة، إطارات
- `search-placements.match.professional`
  EN: consultancy, accounting, legal, advisory, agency
  AR: استشارات، محاسبة، قانوني، وكالة
- `search-placements.match.trades`
  EN: cleaning, plumbing, maintenance, repairs, home services
  AR: تنظيف، سباكة، صيانة، إصلاح، خدمات منزلية
- `search-placements.match.technology`
  EN: software, technology, it support, digital, apps
  AR: برمجيات، تقنية، دعم تقني، تطبيقات
- `search-placements.match.other`
  EN: business, businesses, local, services
  AR: أعمال، محلي، خدمات
- `search-placements.match.uae`
  EN: uae, emirates, united arab emirates
  AR: الإمارات، دولة الإمارات
- `search-placements.match.roundup`
  EN: best, top, favourite, round-up, roundup, where to, guide
  AR: أفضل، أبرز، قائمة، دليل
- `search-placements.match.directory`
  EN: directory, listings, listing, add your business
  AR: دليل، قوائم، أضف نشاطك
- `search-placements.match.association`
  EN: association, chamber, council, federation, society
  AR: جمعية، غرفة، مجلس، اتحاد
- `search-placements.match.spam`
  EN: buy links, paid links, link exchange, guest post
  AR: شراء روابط، روابط مدفوعة، تبادل روابط
- `search-placements.subject.roundup`
  EN: A suggestion for "{title}": {client}
  AR: اقتراح لصفحة "{title}": {client}
- `search-placements.subject.directory`
  EN: A listing request for {target}: {client}
  AR: طلب إدراج لدى {target}: {client}
- `search-placements.subject.association`
  EN: A member's note for {target}: {client}
  AR: رسالة من عضو محتمل إلى {target}: {client}
- `search-placements.hello`
  EN: Hello {target} team,
  AR: السادة فريق {target}، تحية طيبة،
- `search-placements.body.roundup`
  EN: I read "{title}" and think your readers looking for {sector} in {area}
  may find {full} useful. If it suits the page, we can send a short
  description, photographs and a named contact.
  AR: قرأتُ صفحة "{title}" وأرى أن قراءكم الباحثين عن {sector} في {area} قد
  يجدون {full} مفيدًا. إن ناسب ذلك الصفحة فيسعدنا إرسال وصف قصير وصور وجهة
  اتصال باسم شخص محدد.
- `search-placements.body.directory`
  EN: I would like to ask how {full} can be listed with {target} under
  {sector} in {area}. Please tell us what you need from us: a description,
  photographs, opening hours or a licence number that you check yourselves.
  AR: أودّ أن أسأل كيف يمكن إدراج {full} لدى {target} ضمن {sector} في {area}.
  نرجو إخبارنا بما تحتاجونه منا: وصف أو صور أو ساعات العمل أو رقم رخصة تتحققون
  منه بأنفسكم.
- `search-placements.body.association`
  EN: I read "{title}" and would like to ask how {full}, a business in
  {sector} in {area}, can take part in the work of {target}. We can send a
  short description and a named contact.
  AR: قرأتُ صفحة "{title}" وأودّ أن أسأل كيف يمكن لـ{full}، وهو نشاط في
  {sector} في {area}، أن يشارك في عمل {target}. يمكننا إرسال وصف قصير وجهة
  اتصال باسم شخص محدد.
- `search-placements.close`
  EN: Thank you for your time. If you would rather not hear from us, tell us
  and we will not write again.
  AR: شكرًا لوقتكم. وإن فضّلتم ألا تصلكم رسائل منا فأخبرونا ولن نكتب إليكم مرة
  أخرى.
- `search-placements.sign`
  EN: Kind regards, {client}
  AR: مع الشكر، {client}
- `search-placements.note.unsent`
  EN: Draft only. Nothing is sent until the client says yes to this one
  target.
  AR: مسودة فقط. لا يُرسل شيء قبل أن توافق على هذه الجهة بعينها.
- `search-placements.note.links`
  EN: We never ask for a link in return for a payment or a gift. Any paid or
  sponsored link must say so in the page's own markup.
  AR: لا نطلب رابطًا مقابل مال أو هدية. وأي رابط مدفوع أو برعاية يجب أن يُذكر
  ذلك في وسم الصفحة نفسها.
- `search-placements.file.title`
  EN: Placements: places that may write about {client}
  AR: الجهات التي قد تكتب عن {client}
- `search-placements.file.lead`
  EN: Each place below was read on the date shown. The pitch for it is a
  draft. Nothing is sent to anyone without your yes for that place.
  AR: قُرئت كل جهة أدناه في التاريخ المذكور. والرسالة الخاصة بها مسودة. لا
  يُرسل شيء إلى أحد قبل موافقتك على تلك الجهة.
- `search-placements.file.read`
  EN: Read on {day}
  AR: قُرئت بتاريخ {day}
- `search-placements.file.state`
  EN: Status: not sent
  AR: الحالة: لم تُرسل
- `search-placements.file.none`
  EN: No public page was read for this order, so there is no place to pitch
  yet. Nothing was made up in its place.
  AR: لم تُقرأ أي صفحة عامة لهذا الطلب، فلا توجد جهة بعد لنراسلها. ولم نختلق
  شيئًا مكانها.
- `search-placements.file.kind.roundup`
  EN: A round-up or list
  AR: قائمة أو مقال ترشيحات
- `search-placements.file.kind.directory`
  EN: A directory
  AR: دليل
- `search-placements.file.kind.association`
  EN: An association or chamber
  AR: جمعية أو غرفة

### sectors (151 lines, gated)

- `sectors.cafe`
  EN: Café
  AR: مقهى
- `sectors.roastery`
  EN: Coffee roastery
  AR: محمصة بن
- `sectors.restaurant-arabic`
  EN: Restaurant: Arabic and Levantine
  AR: مطعم عربي وشامي
- `sectors.restaurant-indian`
  EN: Restaurant: Indian and Pakistani
  AR: مطعم هندي وباكستاني
- `sectors.restaurant-asian`
  EN: Restaurant: East Asian
  AR: مطعم آسيوي
- `sectors.restaurant-italian`
  EN: Restaurant: Italian and European
  AR: مطعم إيطالي وأوروبي
- `sectors.restaurant-steak`
  EN: Restaurant: steak and grill
  AR: مطعم مشويات وستيك
- `sectors.restaurant-seafood`
  EN: Restaurant: seafood
  AR: مطعم مأكولات بحرية
- `sectors.restaurant-vegan`
  EN: Restaurant: healthy and plant-based
  AR: مطعم صحي ونباتي
- `sectors.fast-food`
  EN: Fast food and burgers
  AR: وجبات سريعة
- `sectors.bakery`
  EN: Bakery
  AR: مخبز
- `sectors.patisserie`
  EN: Patisserie and cakes
  AR: حلويات وكعك
- `sectors.ice-cream`
  EN: Ice cream and frozen desserts
  AR: آيس كريم
- `sectors.juice`
  EN: Juice and smoothie bar
  AR: عصائر
- `sectors.cloud-kitchen`
  EN: Cloud kitchen
  AR: مطبخ سحابي
- `sectors.bar-lounge`
  EN: Bar and lounge
  AR: بار ولاونج
- `sectors.shisha`
  EN: Shisha café
  AR: مقهى شيشة
- `sectors.catering`
  EN: Catering
  AR: تموين وضيافة
- `sectors.sweets-dates`
  EN: Dates, sweets and nuts
  AR: تمور وحلويات ومكسرات
- `sectors.clinic-general`
  EN: General practice clinic
  AR: عيادة عامة
- `sectors.dental`
  EN: Dental clinic
  AR: عيادة أسنان
- `sectors.aesthetic-clinic`
  EN: Aesthetic and dermatology clinic
  AR: عيادة جلدية وتجميل
- `sectors.plastic-surgery`
  EN: Plastic surgery
  AR: جراحة تجميلية
- `sectors.hair-transplant`
  EN: Hair restoration clinic
  AR: زراعة الشعر
- `sectors.eye`
  EN: Eye clinic and optometry
  AR: عيادة عيون
- `sectors.fertility`
  EN: Fertility and women's health
  AR: الخصوبة وصحة المرأة
- `sectors.paediatric`
  EN: Paediatric clinic
  AR: عيادة أطفال
- `sectors.orthopaedic`
  EN: Orthopaedics and sports medicine
  AR: عظام وطب رياضي
- `sectors.mental-health`
  EN: Mental health and therapy
  AR: صحة نفسية
- `sectors.physio`
  EN: Physiotherapy and rehabilitation
  AR: علاج طبيعي
- `sectors.hospital`
  EN: Hospital
  AR: مستشفى
- `sectors.pharmacy`
  EN: Pharmacy
  AR: صيدلية
- `sectors.lab`
  EN: Diagnostic laboratory and imaging
  AR: مختبر وأشعة
- `sectors.veterinary`
  EN: Veterinary clinic
  AR: عيادة بيطرية
- `sectors.alt-medicine`
  EN: Alternative and traditional medicine
  AR: طب بديل
- `sectors.nutrition`
  EN: Nutrition and weight management
  AR: تغذية وإدارة الوزن
- `sectors.home-care`
  EN: Home healthcare and nursing
  AR: رعاية منزلية
- `sectors.salon-women`
  EN: Women's salon
  AR: صالون نسائي
- `sectors.barber`
  EN: Barber and men's grooming
  AR: حلاق رجالي
- `sectors.nails-lashes`
  EN: Nails, lashes and brows
  AR: أظافر ورموش وحواجب
- `sectors.spa`
  EN: Spa and massage
  AR: سبا ومساج
- `sectors.hair-colour`
  EN: Hair specialist and colourist
  AR: تلوين وعناية بالشعر
- `sectors.makeup`
  EN: Make-up artist and bridal
  AR: مكياج وعرائس
- `sectors.cosmetics-brand`
  EN: Cosmetics and skincare brand
  AR: مستحضرات تجميل
- `sectors.gym`
  EN: Gym and fitness club
  AR: نادي رياضي
- `sectors.boutique-fitness`
  EN: Boutique studio (pilates, yoga)
  AR: استوديو لياقة
- `sectors.martial-arts`
  EN: Martial arts and combat
  AR: فنون قتالية
- `sectors.personal-training`
  EN: Personal training and coaching
  AR: تدريب شخصي
- `sectors.sports-academy`
  EN: Sports academy
  AR: أكاديمية رياضية
- `sectors.pizza`
  EN: Pizza restaurant
  AR: مطعم بيتزا
- `sectors.burgers`
  EN: Burger restaurant
  AR: مطعم برجر
- `sectors.shawarma`
  EN: Shawarma and grills
  AR: شاورما ومشويات
- `sectors.fried-chicken`
  EN: Fried chicken and sandwiches
  AR: دجاج مقلي وساندويتش
- `sectors.sushi`
  EN: Japanese and sushi
  AR: مطعم ياباني وسوشي
- `sectors.emirati`
  EN: Emirati cuisine
  AR: المطبخ الإماراتي
- `sectors.lebanese`
  EN: Lebanese and Levantine
  AR: مطعم لبناني وشامي
- `sectors.chinese`
  EN: Chinese and dim sum
  AR: مطعم صيني
- `sectors.thai-viet`
  EN: Thai and Vietnamese
  AR: مطعم تايلندي وفيتنامي
- `sectors.mexican`
  EN: Mexican and Latin
  AR: مطعم مكسيكي
- `sectors.turkish-persian`
  EN: Turkish and Persian
  AR: مطعم تركي وإيراني
- `sectors.french-fine`
  EN: French and European fine kitchen
  AR: مطبخ فرنسي وأوروبي
- `sectors.brunch`
  EN: Breakfast and brunch
  AR: فطور وبرانش
- `sectors.specialty-coffee`
  EN: Specialty coffee bar
  AR: قهوة مختصة
- `sectors.nightclub`
  EN: Club and nightlife venue
  AR: ملهى ليلي
- `sectors.legal-corporate`
  EN: Law: corporate and commercial
  AR: محاماة: شركات وتجارة
- `sectors.legal-family`
  EN: Law: family and personal status
  AR: محاماة: أحوال شخصية
- `sectors.legal-criminal`
  EN: Law: criminal and litigation
  AR: محاماة: القضايا الجنائية والتقاضي
- `sectors.legal-property`
  EN: Law: property and employment
  AR: محاماة: عقارات وعمل
- `sectors.dental-ortho`
  EN: Dental: orthodontics and aligners
  AR: تقويم الأسنان
- `sectors.dental-implants`
  EN: Dental: implants and cosmetic
  AR: زراعة وتجميل الأسنان
- `sectors.dental-kids`
  EN: Dental: paediatric
  AR: أسنان الأطفال
- `sectors.dermatology`
  EN: Dermatology (medical skin)
  AR: الأمراض الجلدية
- `sectors.ent-cardio`
  EN: ENT, cardiology and internal medicine
  AR: طب الأنف والأذن والحنجرة (ENT) وأمراض القلب والباطنة
- `sectors.service-centre-brand`
  EN: Brand service centre
  AR: مركز خدمة الوكيل
- `sectors.rental-luxury-subscription`
  EN: Car subscription
  AR: اشتراك سيارات
- `sectors.broker`
  EN: Real estate brokerage
  AR: وساطة عقارية
- `sectors.developer`
  EN: Property developer
  AR: مطور عقاري
- `sectors.holiday-homes`
  EN: Holiday homes operator
  AR: بيوت العطلات
- `sectors.property-management`
  EN: Property management
  AR: إدارة العقارات
- `sectors.interior-design`
  EN: Interior design and fit-out
  AR: تصميم داخلي وتشطيب
- `sectors.cleaning`
  EN: Cleaning services
  AR: خدمات تنظيف
- `sectors.maintenance`
  EN: Maintenance and handyman
  AR: صيانة
- `sectors.ac-plumbing`
  EN: AC, plumbing and electrical
  AR: تكييف (AC) وسباكة وكهرباء
- `sectors.pest`
  EN: Pest control
  AR: مكافحة حشرات
- `sectors.landscaping`
  EN: Landscaping and pools
  AR: حدائق ومسابح
- `sectors.moving`
  EN: Moving and storage
  AR: نقل وتخزين
- `sectors.contracting`
  EN: Building contractor
  AR: مقاولات
- `sectors.laundry`
  EN: Laundry and dry cleaning
  AR: مغسلة
- `sectors.maids`
  EN: Domestic helper agency
  AR: مكتب عمالة منزلية
- `sectors.dealer-new`
  EN: New car dealer
  AR: وكيل سيارات
- `sectors.dealer-used`
  EN: Used car dealer
  AR: سيارات مستعملة
- `sectors.rental`
  EN: Car rental
  AR: تأجير سيارات
- `sectors.garage`
  EN: Garage and servicing
  AR: ورشة سيارات
- `sectors.detailing`
  EN: Car wash and detailing
  AR: غسيل وتلميع سيارات
- `sectors.spare-parts`
  EN: Spare parts and tyres
  AR: قطع غيار وإطارات
- `sectors.bikes-boats`
  EN: Motorbikes and marine
  AR: دراجات نارية وقوارب
- `sectors.fashion-women`
  EN: Fashion: women and modest wear
  AR: أزياء نسائية وعبايات
- `sectors.fashion-men`
  EN: Fashion: men, kandura and tailoring
  AR: أزياء رجالية وخياطة
- `sectors.fashion-kids`
  EN: Children's wear and toys
  AR: ملابس وألعاب أطفال
- `sectors.jewellery`
  EN: Jewellery and watches
  AR: مجوهرات وساعات
- `sectors.perfume`
  EN: Perfumes and oud
  AR: عطور وعود
- `sectors.footwear-bags`
  EN: Footwear and bags
  AR: أحذية وحقائب
- `sectors.furniture`
  EN: Furniture and home decor
  AR: أثاث وديكور
- `sectors.electronics`
  EN: Electronics and mobile phones
  AR: إلكترونيات وهواتف
- `sectors.supermarket`
  EN: Supermarket and grocery
  AR: سوبرماركت وبقالة
- `sectors.specialty-food`
  EN: Specialty food shop
  AR: متجر أغذية متخصصة
- `sectors.florist`
  EN: Florist and gifts
  AR: زهور وهدايا
- `sectors.books-stationery`
  EN: Books and stationery
  AR: كتب وقرطاسية
- `sectors.sports-goods`
  EN: Sports and outdoor goods
  AR: معدات رياضية
- `sectors.pets`
  EN: Pet shop and supplies
  AR: مستلزمات حيوانات
- `sectors.optical`
  EN: Optical retail
  AR: نظارات
- `sectors.online-store`
  EN: Online-only store
  AR: متجر إلكتروني
- `sectors.hardware`
  EN: Hardware and building materials
  AR: أدوات ومواد بناء
- `sectors.art-craft`
  EN: Art, craft and photography supplies
  AR: مستلزمات الفنون والحرف والتصوير
- `sectors.nursery`
  EN: Nursery and early years
  AR: حضانة
- `sectors.school`
  EN: School
  AR: مدرسة
- `sectors.tutoring`
  EN: Tutoring and learning centre
  AR: مركز تعليمي
- `sectors.language`
  EN: Language institute
  AR: معهد لغات
- `sectors.training`
  EN: Professional training institute
  AR: معهد تدريب
- `sectors.university`
  EN: College and university
  AR: جامعة وكلية
- `sectors.arts-classes`
  EN: Music, art and dance classes
  AR: فنون وموسيقى
- `sectors.driving`
  EN: Driving school
  AR: مدرسة قيادة
- `sectors.law`
  EN: Law firm and legal consultancy
  AR: مكتب محاماة
- `sectors.audit-tax`
  EN: Audit, accounting and tax
  AR: تدقيق ومحاسبة وضرائب
- `sectors.consultancy`
  EN: Management consultancy
  AR: استشارات إدارية
- `sectors.business-setup`
  EN: Business set-up and PRO
  AR: تأسيس الشركات وخدمات PRO
- `sectors.marketing-agency`
  EN: Marketing and creative agency
  AR: وكالة تسويق
- `sectors.recruitment`
  EN: Recruitment and staffing
  AR: توظيف
- `sectors.architecture`
  EN: Architecture and engineering
  AR: هندسة ومعمار
- `sectors.insurance`
  EN: Insurance broker or agency
  AR: وساطة تأمين
- `sectors.exchange`
  EN: Money exchange and remittance
  AR: صرافة وتحويلات
- `sectors.wealth`
  EN: Wealth, brokerage and funds
  AR: إدارة ثروات
- `sectors.hotel`
  EN: Hotel
  AR: فندق
- `sectors.resort`
  EN: Resort and beach club
  AR: منتجع
- `sectors.hotel-apartments`
  EN: Hotel apartments
  AR: شقق فندقية
- `sectors.tour-operator`
  EN: Tour operator and travel agency
  AR: سياحة وسفر
- `sectors.desert-marine`
  EN: Desert, marine and activity tours
  AR: رحلات وأنشطة
- `sectors.wedding-venue`
  EN: Wedding and event venue
  AR: قاعة أفراح وفعاليات
- `sectors.event-organiser`
  EN: Event organiser and management
  AR: تنظيم فعاليات
- `sectors.photo-video`
  EN: Photography and video production
  AR: تصوير وإنتاج
- `sectors.entertainment`
  EN: Entertainment and attractions
  AR: ترفيه ومعالم
- `sectors.software`
  EN: Software and app studio
  AR: برمجيات وتطبيقات
- `sectors.it-support`
  EN: IT support and managed services
  AR: دعم تقنية المعلومات (IT) والخدمات المُدارة
- `sectors.telecom-iot`
  EN: Telecom, security and smart systems
  AR: اتصالات وأنظمة ذكية
- `sectors.courier`
  EN: Courier and delivery
  AR: توصيل وشحن
- `sectors.freight`
  EN: Freight and shipping
  AR: شحن ونقل بضائع
- `sectors.warehousing`
  EN: Warehousing and fulfilment
  AR: مستودعات
- `sectors.printing`
  EN: Printing and signage
  AR: طباعة ولوحات
- `sectors.manufacturing`
  EN: Light manufacturing and trading
  AR: تصنيع وتجارة
- `sectors.religious-charity`
  EN: Charity and community
  AR: جمعيات خيرية ومجتمعية
- `sectors.childcare-services`
  EN: Family and kids services
  AR: خدمات عائلية

### service-chats (3 lines, gated)

- `service-chats.name.website`
  EN: Website
  AR: الموقع الإلكتروني
- `service-chats.name.social-content`
  EN: Social media content creation
  AR: إنشاء محتوى وسائل التواصل الاجتماعي
- `service-chats.name.seo-geo`
  EN: SEO, GEO and related services
  AR: تحسين محركات البحث (SEO) و(GEO) والخدمات ذات الصلة

### service-names (1 line, gated)

- `service-names.social-content-scheduling`
  EN: Social media content and scheduling
  AR: محتوى وسائل التواصل الاجتماعي وجدولته

### services (8 lines, waiting)

- `services.search-optimisation.name`
  EN: SEO, GEO, AEO, AIO and SXO
  AR: SEO وGEO وAEO وAIO وSXO
- `services.search-optimisation.d0`
  EN: SEO: Ranking in Google search results.
  AR: SEO: الظهور في نتائج بحث Google.
- `services.search-optimisation.d1`
  EN: GEO: Being named in the answers that chat assistants give.
  AR: GEO: أن يُذكر اسمك في الإجابات التي تقدمها المساعدات الذكية.
- `services.search-optimisation.d2`
  EN: AEO: Your answer shown directly when people ask a question.
  AR: AEO: أن تظهر إجابتك مباشرة عندما يطرح الناس سؤالهم.
- `services.search-optimisation.d3`
  EN: AIO: Appearing in the summary Google shows above its results.
  AR: AIO: الظهور في الملخص الذي يعرضه Google أعلى نتائجه.
- `services.search-optimisation.d4`
  EN: SXO: The page people land on answers them and leads them to get in
  touch.
  AR: SXO: أن تجيب الصفحة التي يصل إليها الزائر عن سؤاله وتقوده إلى التواصل.
- `services.logo.name`
  EN: Logo & Brand Identity
  AR: الشعار والهوية البصرية
- `services.website.name`
  EN: Website Design & Build
  AR: تصميم وبناء المواقع

### setup-choices (24 lines, waiting)

- `setup-choices.offers.legend`
  EN: Prices or special offers in the campaign
  AR: الأسعار أو العروض الخاصة في الحملة
- `setup-choices.offers.yes`
  EN: Yes, show them
  AR: نعم، تُعرض
- `setup-choices.offers.no`
  EN: No, leave them out
  AR: لا، لا تُعرض
- `setup-choices.leads.legend`
  EN: Where interested people are sent
  AR: وجهة المهتمين
- `setup-choices.leads.whatsapp`
  EN: My WhatsApp
  AR: WhatsApp الخاص بي
- `setup-choices.leads.platform`
  EN: Messages kept on the platform
  AR: الرسائل على المنصة نفسها
- `setup-choices.focus.legend`
  EN: Where to focus
  AR: نطاق الاستهداف
- `setup-choices.focus.emirate`
  EN: The emirate of my trade licence
  AR: الإمارة المذكورة في رخصتي التجارية
- `setup-choices.focus.uae`
  EN: The whole UAE
  AR: دولة الإمارات العربية المتحدة كاملة
- `setup-choices.messages.legend`
  EN: Messages
  AR: الرسائل
- `setup-choices.messages.agency`
  EN: The agency replies
  AR: تتولى الوكالة الرد
- `setup-choices.messages.client`
  EN: I reply
  AR: أتولى الرد بنفسي
- `setup-choices.comments.legend`
  EN: Comments from the audience
  AR: تعليقات الجمهور
- `setup-choices.comments.agency`
  EN: The agency replies
  AR: تتولى الوكالة الرد
- `setup-choices.comments.client`
  EN: I reply
  AR: أتولى الرد بنفسي
- `setup-choices.consider`
  EN: Consider Arabic for content creation
  AR: النظر في إنتاج محتوى باللغة العربية
- `setup-choices.item.pages-and-profiles`
  EN: Pages and profiles
  AR: الصفحات والحسابات
- `setup-choices.item.advertising-accounts`
  EN: Advertising accounts
  AR: الحسابات الإعلانية
- `setup-choices.item.analytics-and-tags`
  EN: Analytics and tags
  AR: التحليلات والوسوم
- `setup-choices.item.search-console`
  EN: Search console
  AR: أداة بحث الموقع
- `setup-choices.item.website-and-domain`
  EN: Website and domain
  AR: الموقع الإلكتروني والنطاق
- `setup-choices.item.store-and-product-feed`
  EN: Store and product feed
  AR: المتجر وقائمة المنتجات
- `setup-choices.item.crm-and-messaging`
  EN: CRM and messaging platforms
  AR: أنظمة إدارة العملاء ومنصات المراسلة
- `setup-choices.item.brand-files`
  EN: The brand's own files
  AR: ملفات العلامة التجارية

### social-report-roi (8 lines, gated)

- `social-report-roi.reachNone`
  EN: reach: not measurable yet, the platforms have sent no count
  AR: الوصول: لا يمكن قياسه بعد، فلم ترسل المنصات أي رقم
- `social-report-roi.reachAlone`
  EN: reach {reach}, there is no earlier period to compare with
  AR: الوصول {reach}، لا توجد مدة سابقة للمقارنة
- `social-report-roi.reachChanged`
  EN: reach changed by {change} per cent against the period before we started,
  to {reach}
  AR: تغيّر الوصول بنسبة {change} بالمئة مقارنة بالفترة التي سبقت بدايتنا،
  ليبلغ {reach}
- `social-report-roi.clicksNoPosts`
  EN: link clicks: not measurable yet, nothing was posted in the period
  AR: نقرات الروابط: لا يمكن قياسها بعد، فلم يُنشر شيء في الفترة
- `social-report-roi.clicksNone`
  EN: link clicks: the platforms recorded none
  AR: نقرات الروابط: لم تسجّل المنصات أي نقرة
- `social-report-roi.clickOne`
  EN: 1 link click
  AR: عدد النقرات على الروابط: 1
- `social-report-roi.clicksMany`
  EN: {n} link clicks
  AR: عدد النقرات على الروابط: {n}
- `social-report-roi.report`
  EN: Your report for {from} to {to}. What we posted: {posts}. What the
  platforms recorded: {reach}; {eng}; {clicks}. {enq} These are counts of
  activity, not money earned, and they cannot show that a post caused an
  enquiry.
  AR: تقريركم عن الفترة من {from} إلى {to}. ما نشرناه: عدد المنشورات {posts}.
  ما سجّلته المنصات: {reach}؛ عدد التفاعلات: {eng}؛ {clicks}. {enq} هذه أعداد
  للنشاط وليست مبالغ محصّلة، ولا تثبت أن منشورًا بعينه جلب استفسارًا.

### social (36 lines, gated)

- `social.lines.intake`
  EN: Tell us about your business and what you want to post. Your brief is
  read back to you before anything is made.
  AR: أخبرنا عن نشاطك التجاري وما تريد نشره. نعرض عليك ملخص طلبك قبل البدء بأي
  عمل.
- `social.lines.making`
  EN: Payment received. We are writing and designing your first {count} posts
  now, in English and Arabic.
  AR: وصلنا الدفع. نكتب ونصمم الآن أولى منشوراتك وعددها {count}، بالإنجليزية
  والعربية.
- `social.lines.preview`
  EN: Your post for {day} on {platform} is ready. Sign in to approve it or
  tell us what to change. Posts with no answer in {hours} hours are approved
  for you.
  AR: منشورك ليوم {day} على {platform} جاهز. سجّل الدخول لاعتماده أو لإخبارنا
  بما تريد تغييره. المنشور الذي لا يصلنا ردٌّ عليه خلال {hours} ساعة نعتمده
  نيابةً عنك.
- `social.lines.reminder`
  EN: A reminder: your post for {day} on {platform} is waiting for you. With
  no answer it is approved for you in {left} hours.
  AR: تذكير: منشورك ليوم {day} على {platform} بانتظارك. إن لم يصلنا ردّ
  فسنعتمده نيابةً عنك بعد {left} ساعة.
- `social.lines.silence`
  EN: You did not answer in {hours} hours, so your post for {day} on
  {platform} was approved as agreed.
  AR: لم يصلنا ردّ خلال {hours} ساعة، فاعتمدنا منشورك ليوم {day} على
  {platform} كما هو متفق عليه.
- `social.lines.revising`
  EN: Thank you. We are changing your post for {day} on {platform} as you
  asked. This is one of your two revision rounds for it.
  AR: شكرًا لك. نعدّل الآن منشورك ليوم {day} على {platform} كما طلبت. هذه إحدى
  جولتَي التعديل المشمولتين لهذا المنشور.
- `social.lines.revised`
  EN: Your changed post for {day} on {platform} is ready. Sign in to approve
  it. With no answer it is approved for you in {hours} hours.
  AR: منشورك المعدَّل ليوم {day} على {platform} جاهز. سجّل الدخول لاعتماده. إن
  لم يصلنا ردّ فسنعتمده نيابةً عنك بعد {hours} ساعة.
- `social.lines.done`
  EN: Your content order is complete. Thank you.
  AR: اكتمل طلب المحتوى الخاص بك. شكرًا لك.
- `social.lines.hold`
  EN: We are polishing your post for {day} on {platform} before you see it. It
  will reach you shortly.
  AR: نصقل منشورك ليوم {day} على {platform} قبل أن تراه. سيصلك قريبًا.
- `social.lines.busy-revising`
  EN: We are already changing your post for {day} on {platform}. Your second
  message came after the change began. When the new version reaches you, you
  can approve it or tell us what else to change.
  AR: نعدّل بالفعل منشورك ليوم {day} على {platform}، ووصلتنا رسالتك الثانية
  بعد بدء التعديل. حين تصلك النسخة الجديدة يمكنك اعتمادها أو إخبارنا بما تريد
  تغييره أيضًا.
- `social.lines.busy-approved`
  EN: Your post for {day} on {platform} is already approved. Nothing more is
  needed from you on it.
  AR: تم اعتماد منشورك ليوم {day} على {platform} بالفعل. لا يلزمك أي شيء آخر
  بشأنه.
- `social.guide.title`
  EN: How to use your content package
  AR: كيف تستخدم باقة المحتوى
- `social.guide.inside`
  EN: What is inside
  AR: محتويات الباقة
- `social.guide.folders`
  EN: One folder for each post, named by its day and network. Each holds the
  caption in English (caption-en.txt) and in Arabic (caption-ar.txt), and the
  pictures.
  AR: مجلد لكل منشور باسم يومه وشبكته. يضم كل مجلد النص بالإنجليزية
  (caption-en.txt) وبالعربية (caption-ar.txt) والصور.
- `social.guide.schedule`
  EN: schedule.csv: every post with its day, network, folder and both
  captions, to load into any scheduling tool you use.
  AR: ‏schedule.csv: كل منشور مع يومه وشبكته ومجلده والنصّين، لتحميله في أي
  أداة جدولة تستخدمها.
- `social.guide.step1`
  EN: 1. Open the post's folder and copy the caption in the language you want
  to post.
  AR: 1. افتح مجلد المنشور وانسخ النص باللغة التي تريد النشر بها.
- `social.guide.step2`
  EN: 2. Upload the pictures from the same folder in the order of their names.
  AR: 2. ارفع الصور من المجلد نفسه بحسب ترتيب أسمائها.
- `social.guide.step3`
  EN: 3. Post it on its day, or schedule it in your tool for that day.
  AR: 3. انشر المنشور في يومه، أو جدوله في أداتك لذلك اليوم.
- `social.guide.changes`
  EN: Want another post? Ask for it in your messages: we will make it for you.
  AR: تريد منشورًا آخر؟ اطلبه من صفحة الرسائل وسنصنعه لك.
- `social.guide.standin`
  EN: Files whose name ends in -standin hold a labelled stand-in, not a
  finished picture; ask us to make it again.
  AR: الملفات التي ينتهي اسمها بالرمز ‎-standin‎ تحمل صورة مؤقتة معلَّمة لا
  صورة نهائية؛ اطلب منا صنعها من جديد.
- `social.ui.title`
  EN: Your post for {day}
  AR: منشورك ليوم {day}
- `social.ui.captionEn`
  EN: Caption in English
  AR: النص بالإنجليزية
- `social.ui.captionAr`
  EN: Caption in Arabic
  AR: النص بالعربية
- `social.ui.approve`
  EN: Approve this post
  AR: اعتمد هذا المنشور
- `social.ui.change`
  EN: Ask for a change
  AR: اطلب تغييرًا
- `social.ui.send`
  EN: Send the change
  AR: أرسل التعديل
- `social.ui.standIn`
  EN: This picture is a placeholder; the final one is made for you.
  AR: هذه الصورة مؤقتة؛ تُصنع لك الصورة النهائية.
- `social.ui.waiting`
  EN: Waiting for you
  AR: بانتظارك
- `social.ui.approved`
  EN: Approved
  AR: معتمد
- `social.ui.revising`
  EN: Being changed
  AR: قيد التعديل
- `social.ui.held`
  EN: Being polished
  AR: قيد الصقل
- `social.ui.open`
  EN: Open the post
  AR: افتح المنشور
- `social.ui.done`
  EN: Thank you. We have it.
  AR: شكرًا لك. وصلنا ردّك.
- `social.ui.noPicture`
  EN: Picture
  AR: الصورة
- `social.labels.piece`
  EN: Your post
  AR: منشورك
- `social.labels.notice`
  EN: Your order
  AR: طلبك

### support-answer (5 lines, gated)

- `support-answer.daysOne`
  EN: 1 working day
  AR: يوم عمل واحد
- `support-answer.daysTwo`
  EN: {n} working days
  AR: يومَي عمل ({n})
- `support-answer.daysFew`
  EN: {n} working days
  AR: ‏{n} أيام عمل
- `support-answer.daysMany`
  EN: {n} working days
  AR: ‏{n} يوم عمل
- `support-answer.management`
  EN: This needs a decision from MubinFlow's management; you will hear back
  within {days}.
  AR: يحتاج هذا الأمر إلى قرار من إدارة MubinFlow، وسيصلك الرد خلال {days}.

### support-decide (2 lines, gated)

- `support-decide.approve`
  EN: Management has approved your request. We will carry it out and write to
  you with the details.
  AR: وافقت الإدارة على طلبك. سننفذه ونراسلك بالتفاصيل.
- `support-decide.decline`
  EN: Management has looked at your request and cannot approve it. Everything
  agreed in your order stays as it is.
  AR: نظرت الإدارة في طلبك وتعذّرت الموافقة عليه. ويبقى كل ما اتُّفق عليه في
  طلب الخدمة كما هو.

### support-entry (2 lines, gated)

- `support-entry.ack`
  EN: We have your message and will reply by e-mail.
  AR: وصلتنا رسالتك وسنردّ عليك بالبريد الإلكتروني.
- `support-entry.forward`
  EN: Support entry {id}: {body}
  AR: طلب دعم {id}: {body}

### terms-plain (11 lines, gated)

- `terms-plain.chat_1`
  EN: We do the work you selected and asked for in the order chat.
  AR: يُنفَّذ العمل وفق ما اخترتَه وطلبتَه في المحادثة.
- `terms-plain.record_1`
  EN: The chat is kept as the record of what you selected.
  AR: تُحفظ المحادثة سجلًّا لما اخترتَه وطلبتَه.
- `terms-plain.record_2`
  EN: It cannot be changed after you pay.
  AR: ولا يمكن تغييرها بعد الدفع.
- `terms-plain.record_3`
  EN: We check our delivery against it.
  AR: ونتحقق من التسليم بالرجوع إليها.
- `terms-plain.revision_1`
  EN: The price includes two revision rounds.
  AR: يشمل السعر جولتي تعديل.
- `terms-plain.revision_2`
  EN: Your feedback must be clear: name the points to change.
  AR: يجب أن تكون ملاحظاتك واضحة: حدّد النقاط المطلوب تغييرها.
- `terms-plain.change_1`
  EN: Anything more is a paid new order.
  AR: أي طلب إضافي هو طلب جديد مدفوع.
- `terms-plain.change_2`
  EN: You pay for it before the work starts.
  AR: تدفع قيمته قبل بدء العمل.
- `terms-plain.money_1`
  EN: Payments are not refunded.
  AR: لا تُرَدّ المبالغ المدفوعة.
- `terms-plain.money_2`
  EN: We give no credits.
  AR: ولا نمنح أرصدة.
- `terms-plain.law_1`
  EN: Where a law gives you a right, the law applies.
  AR: وحيثما يمنحك القانون حقًّا، يسري القانون.

### tiktok-choices (28 lines, waiting)

- `tiktok-choices.ask`
  EN: Before we can publish on TikTok ({account}), choose for each post who
  can see it and what viewers can do. Open your account, then TikTok posts.
  AR: قبل أن ننشر على TikTok ({account}) نحتاج إلى اختياركم لكل منشور: من
  يمكنه مشاهدته وما يمكن للمشاهدين فعله. افتحوا حسابكم ثم «منشورات TikTok».
- `tiktok-choices.title`
  EN: TikTok posts
  AR: منشورات TikTok
- `tiktok-choices.lead`
  EN: TikTok asks you to make these choices yourself for each post. We publish
  a post only after you save its choices.
  AR: يشترط TikTok أن تختاروا هذه الإعدادات بأنفسكم لكل منشور. لا ننشر أي
  منشور إلا بعد حفظ اختياراتكم له.
- `tiktok-choices.empty`
  EN: No TikTok post is waiting for your choices.
  AR: لا يوجد منشور على TikTok ينتظر اختياراتكم.
- `tiktok-choices.when`
  EN: Planned for {when}, UAE time
  AR: موعد النشر {when} بتوقيت الإمارات
- `tiktok-choices.who`
  EN: Who can see this post
  AR: من يمكنه مشاهدة هذا المنشور
- `tiktok-choices.choose`
  EN: Choose
  AR: اختاروا
- `tiktok-choices.levelPUBLIC`
  EN: Everyone
  AR: الجميع
- `tiktok-choices.levelMUTUAL`
  EN: Friends you follow back
  AR: الأصدقاء المتابعون لبعضهم
- `tiktok-choices.levelFOLLOWER`
  EN: Your followers
  AR: متابعوكم
- `tiktok-choices.levelSELF`
  EN: Only you
  AR: أنتم فقط
- `tiktok-choices.viewers`
  EN: Viewers can
  AR: يمكن للمشاهدين
- `tiktok-choices.comment`
  EN: Comment
  AR: التعليق
- `tiktok-choices.duet`
  EN: Duet
  AR: عمل دويتو
- `tiktok-choices.stitch`
  EN: Stitch
  AR: عمل دمج للمقطع
- `tiktok-choices.commercial`
  EN: Commercial content
  AR: المحتوى التجاري
- `tiktok-choices.none`
  EN: It promotes nothing
  AR: لا يروّج لأي شيء
- `tiktok-choices.own`
  EN: It promotes our own business
  AR: يروّج لنشاطنا التجاري
- `tiktok-choices.partner`
  EN: Paid partnership with another brand (cannot be seen by you only)
  AR: شراكة مدفوعة مع علامة تجارية أخرى (لا يمكن أن يكون ظاهرًا لكم فقط)
- `tiktok-choices.consent`
  EN: I have seen this post, I agree to TikTok's Music Usage Confirmation (and
  its Branded Content Policy for a paid partnership), and I ask you to publish
  it.
  AR: شاهدت هذا المنشور، وأوافق على تأكيد استخدام الموسيقى لدى TikTok (وعلى
  سياسة المحتوى الخاص بالعلامات التجارية في حال الشراكة المدفوعة)، وأطلب منكم
  نشره.
- `tiktok-choices.save`
  EN: Save choices
  AR: حفظ الاختيارات
- `tiktok-choices.saved`
  EN: Saved. The post is published at its planned time.
  AR: تم الحفظ. سيُنشر المنشور في موعده المحدد.
- `tiktok-choices.chosen`
  EN: Choices saved
  AR: تم حفظ الاختيارات
- `tiktok-choices.failed-who`
  EN: Choose who can see the post. A paid partnership cannot be seen by you
  only.
  AR: اختاروا من يمكنه مشاهدة المنشور. لا يمكن أن تكون الشراكة المدفوعة ظاهرة
  لكم فقط.
- `tiktok-choices.failed-commercial`
  EN: Say whether the post is commercial content.
  AR: حددوا ما إذا كان المنشور محتوى تجاريًا.
- `tiktok-choices.failed-consent`
  EN: Tick the box to agree before saving.
  AR: يرجى وضع علامة الموافقة قبل الحفظ.
- `tiktok-choices.failed-no-post`
  EN: That post is no longer waiting.
  AR: لم يعد هذا المنشور في الانتظار.
- `tiktok-choices.partly`
  EN: Only part of your post "{id}" went out. Published: {went}. Not
  published: {missed}. We are looking into it.
  AR: لم يُنشر من منشوركم "{id}" إلا جزء. نُشر: {went}. لم يُنشر: {missed}.
  نحن نعالج الأمر.

### watermark (1 line, gated)

- `watermark.mark`
  EN: MubinFlow · Concept preview
  AR: MubinFlow · معاينة

## B. In the app messages (apps/web/src/messages/)

113 lines sit in gated parts; 1476 lines sit in parts with no gate record at
all and are served as they are. Lines per part:

- app: 63
- appBrief: 15
- appConceptChat: 7
- appConcepts: 28
- appServiceChat: 1
- client: 2
- costs: 38
- decide: 22
- docKeys: 76
- firstShot: 24
- health: 73
- me.account: 6
- me.adsFigures: 23
- me.adsPreview: 30
- me.adsRead: 9
- me.agent: 1
- me.ask: 6
- me.chat: 18
- me.connect: 23
- me.figures: 131
- me.googleAds: 5
- me.home: 13
- me.jobProgress: 43
- me.kept: 1
- me.launch: 99
- me.messages: 31
- me.money: 24
- me.orders: 16
- me.piece: 32
- me.plan: 13
- me.questions: 14
- me.revise: 20
- me.setup: 91
- me.tabs: 9
- me.talk: 22
- me.thread: 26
- me.tier: 9
- me.waiting: 11
- operator: 77
- orderConfirm: 32
- payFirst: 9
- refusal: 40
- services: 2
- shell: 9
- signIn: 26
- signup: 72
- standing: 12
- states: 8
- support: 84
- titles: 22
- unsubscribe: 8

### B1. Named in apps/web/arabic-attest.md as awaiting the gate

- `me.waiting.otherTitle`
  EN: An approval waits for you
  AR: اعتماد ينتظرك
- `me.figures.posts.title`
  EN: Each post
  AR: كل منشور
- `me.figures.posts.lead`
  EN: Each post, its figures, and how it compares with usual.
  AR: كل منشور بأرقامه ومقارنته بالمعتاد لديك.
- `me.figures.posts.none`
  EN: No posts yet. They appear here after the first post is out.
  AR: لا منشورات بعد. تظهر هنا بعد نشر أول منشور.
- `me.figures.heroPath`
  EN: the path is {low} to {high}
  AR: المسار من {low} إلى {high}
- `me.chat.agent`
  EN: Onboarding agent
  AR: وكيل الاستقبال
- `me.chat.you`
  EN: You
  AR: أنت
- `me.chat.attach`
  EN: Attach photos or files
  AR: أرفق صوراً أو ملفات
- `me.questions.groups.business`
  EN: Your business
  AR: عملك
- `me.questions.groups.people`
  EN: People and roles
  AR: الأشخاص والأدوار
- `me.questions.groups.money`
  EN: Money and budget
  AR: المال والميزانية
- `me.questions.groups.customers`
  EN: Your customers
  AR: عملاؤك
- `me.questions.groups.access`
  EN: Access and accounts
  AR: الوصول والحسابات
- `me.money.line.present.picture post`
  EN: Picture post
  AR: منشور بصورة
- `me.money.line.present.carousel post`
  EN: Carousel post
  AR: منشور متعدد الصور
- `me.money.line.present.reel`
  EN: Reel
  AR: فيديو قصير (Reels)
- `me.money.line.present.short film`
  EN: Short film
  AR: فيلم قصير
- `me.money.line.present.story`
  EN: Story
  AR: ستوري
- `me.money.line.present.creator-style film`
  EN: Creator-style film
  AR: فيلم بأسلوب صنّاع المحتوى
- `me.money.line.piece`
  EN: {present} on {platform}
  AR: {present} على {platform}
- `me.money.line.pieceSeconds`
  EN: {present} on {platform}, {n} seconds
  AR: {present} على {platform}، {n} ثانية
- `me.money.line.boosting`
  EN: Boosting of published pieces
  AR: ترويج المنشورات المنشورة
- `me.money.line.study`
  EN: Study of your business and its recommendation
  AR: دراسة عملك وتوصيتها
- `me.plan.yours`
  EN: Your tier
  AR: باقتك
- `me.plan.perPackage`
  EN: for one package
  AR: للباقة الواحدة
- `me.jobProgress.title`
  EN: Where your site is
  AR: أين وصل موقعك
- `me.jobProgress.done`
  EN: done
  AR: تم
- `me.jobProgress.stage.paid`
  EN: Paid
  AR: تم الدفع
- `me.jobProgress.stage.designing`
  EN: Designing
  AR: التصميم
- `me.jobProgress.stage.building`
  EN: Building
  AR: البناء
- `me.jobProgress.stage.checking`
  EN: Checking
  AR: الفحص
- `me.jobProgress.stage.ready`
  EN: Ready for you
  AR: جاهز لك
- `me.jobProgress.stage.live`
  EN: Live
  AR: منشور
- `me.jobProgress.note.paid`
  EN: Your order is paid. Thank you.
  AR: تم دفع طلبك. شكرًا لك.
- `me.jobProgress.note.designing`
  EN: We are planning the pages, words and pictures.
  AR: نخطط للصفحات والنصوص والصور.
- `me.jobProgress.note.building`
  EN: We are building your site now.
  AR: نبني موقعك الآن.
- `me.jobProgress.note.checking`
  EN: We are testing your site on phones and computers.
  AR: نختبر موقعك على الهواتف والحواسيب.
- `me.jobProgress.note.ready`
  EN: Your site is ready. Look at it, then ask for changes.
  AR: موقعك جاهز. شاهده، ثم اطلب تعديلًا أو وافق.
- `me.jobProgress.note.live`
  EN: Your site is live.
  AR: موقعك منشور.
- `me.jobProgress.staging.title`
  EN: Your site on a private link
  AR: موقعك على رابط خاص
- `me.jobProgress.staging.lead`
  EN: Only you can open this copy. It is not your live site.
  AR: أنت وحدك تفتح هذه النسخة. ليست موقعك المنشور.
- `me.jobProgress.staging.open`
  EN: Open your site in a new tab
  AR: افتح موقعك في تبويب جديد
- `me.jobProgress.staging.phone`
  EN: Phone
  AR: الهاتف
- `me.jobProgress.staging.desktop`
  EN: Computer
  AR: الحاسوب
- `me.jobProgress.staging.english`
  EN: English
  AR: الإنجليزية
- `me.jobProgress.staging.arabic`
  EN: Arabic
  AR: العربية
- `me.jobProgress.staging.frame`
  EN: Preview of your site
  AR: معاينة موقعك
- `me.jobProgress.staging.note`
  EN: You may be asked for the review login. Or open the link.
  AR: قد يُطلب منك دخول المعاينة. أو افتح الرابط.
- `me.jobProgress.quality.title`
  EN: Quality check
  AR: فحص الجودة
- `me.jobProgress.quality.lead`
  EN: What we tested before showing you your site.
  AR: ما اختبرناه قبل أن نعرض عليك موقعك.
- `me.jobProgress.quality.check.devices`
  EN: Looks right on phones, tablets and computers
  AR: يظهر بشكل صحيح على الهواتف واللوحات والحواسيب
- `me.jobProgress.quality.check.arabic`
  EN: Arabic and English pages read in the right direction
  AR: الصفحات العربية والإنجليزية تُقرأ بالاتجاه الصحيح
- `me.jobProgress.quality.check.forms`
  EN: Forms send and reach us
  AR: النماذج تُرسل وتصلنا
- `me.jobProgress.quality.check.speed`
  EN: Pages load quickly
  AR: الصفحات تُحمَّل بسرعة
- `me.jobProgress.quality.check.links`
  EN: Links, phone and WhatsApp buttons work
  AR: الروابط وأزرار الهاتف و WhatsApp تعمل
- `me.jobProgress.quality.check.mail`
  EN: Email records are set up
  AR: سجلات البريد الإلكتروني مضبوطة
- `me.jobProgress.quality.check.access`
  EN: Works with a keyboard, zoom and screen readers
  AR: يعمل بلوحة المفاتيح والتكبير وقارئات الشاشة
- `me.jobProgress.count`
  EN: {done} of {total} steps done
  AR: {done} من {total} خطوات مكتملة
- `me.jobProgress.leftMinutes`
  EN: About {n} minutes left
  AR: الوقت المتبقي بالدقائق: نحو {n}
- `me.jobProgress.leftHours`
  EN: About {h} hours {m} minutes left
  AR: الوقت المتبقي: نحو {h} س و{m} د
- `me.jobProgress.slower`
  EN: Taking a little longer than usual. We are on it.
  AR: يستغرق وقتًا أطول قليلًا من المعتاد. نحن نعمل على ذلك.
- `me.jobProgress.doing.paid`
  EN: Waiting for your payment
  AR: بانتظار الدفع
- `me.jobProgress.doing.designing`
  EN: Designing your pages, words and pictures
  AR: نصمّم صفحات موقعك ونصوصه وصوره
- `me.jobProgress.doing.building`
  EN: Building your site
  AR: نبني موقعك
- `me.jobProgress.doing.checking`
  EN: Testing your site on phones and computers
  AR: نختبر موقعك على الهواتف والحواسيب
- `me.jobProgress.doing.ready`
  EN: Your site is ready
  AR: موقعك جاهز
- `me.jobProgress.doing.live`
  EN: Your site is live
  AR: موقعك يعمل الآن
- `me.jobProgress.yourTurn`
  EN: It is your turn. We carry on the moment you reply.
  AR: حان دورك. نواصل العمل فور ردّك.
- `me.launch.access.title`
  EN: Access to your Cloudflare account
  AR: الوصول إلى حسابك في Cloudflare
- `me.launch.access.lead.1`
  EN: Your website goes into your own Cloudflare account.
  AR: يُنشر موقعك في حسابك الخاص في Cloudflare.
- `me.launch.access.lead.2`
  EN: To put it there and update it, we need one access
  AR: ولنضعه هناك ونحدّثه نحتاج إلى مفتاح
- `me.launch.access.lead.3`
  EN: key with four permissions and nothing more.
  AR: وصول واحد بأربع صلاحيات لا أكثر.
- `me.launch.access.guideTitle`
  EN: How to make the access key
  AR: كيف تنشئ مفتاح الوصول
- `me.launch.access.guide.signIn`
  EN: Sign in to your own account at dash.cloudflare.com.
  AR: سجّل الدخول إلى حسابك الخاص على dash.cloudflare.com.
- `me.launch.access.guide.accountId.1`
  EN: Open Workers & Pages once. Your Account ID
  AR: افتح Workers & Pages مرة واحدة. ستجد معرّف
- `me.launch.access.guide.accountId.2`
  EN: is there, under Account Details. Copy it.
  AR: الحساب هناك تحت Account Details. انسخه.
- `me.launch.access.guide.tokens.1`
  EN: Open My Profile, then API Tokens. Choose
  AR: افتح My Profile ثم API Tokens. اختر
- `me.launch.access.guide.tokens.2`
  EN: Create Token, then Create Custom Token.
  AR: Create Token ثم Create Custom Token.
- `me.launch.access.guide.permissions`
  EN: Add these four permissions, exactly as written:
  AR: أضف هذه الصلاحيات الأربع كما هي مكتوبة:
- `me.launch.access.guide.resources.1`
  EN: Under Account Resources,
  AR: تحت Account Resources
- `me.launch.access.guide.resources.2`
  EN: include your own account only.
  AR: أضف حسابك وحده.
- `me.launch.access.guide.copy.1`
  EN: Create the token and copy it. Cloudflare
  AR: أنشئ الرمز وانسخه. تعرضه Cloudflare
- `me.launch.access.guide.copy.2`
  EN: shows it only once. Paste it below.
  AR: مرة واحدة فقط. ألصقه أدناه.
- `me.launch.access.endDate.1`
  EN: If you set an end date on the token, we
  AR: إذا حدّدت تاريخ انتهاء للرمز فلن
- `me.launch.access.endDate.2`
  EN: cannot update your website after that date.
  AR: نتمكن من تحديث موقعك بعد ذلك التاريخ.
- `me.launch.access.accountId`
  EN: Account ID
  AR: معرّف الحساب
- `me.launch.access.accountIdHint`
  EN: 32 letters and numbers.
  AR: 32 من الحروف والأرقام.
- `me.launch.access.token`
  EN: Access token
  AR: رمز الوصول
- `me.launch.access.tokenHint`
  EN: Paste it here only. It is not shown again.
  AR: ألصقه هنا فقط. لن يظهر مرة أخرى.
- `me.launch.access.safe.1`
  EN: We keep the token encrypted, and this page never shows
  AR: نحفظ الرمز مشفّراً ولا تعرضه هذه الصفحة أبداً.
- `me.launch.access.safe.2`
  EN: it. Never send it by chat or email. Before we accept
  AR: لا ترسله في المحادثة ولا بالبريد. وقبل قبوله
- `me.launch.access.safe.3`
  EN: it, we check that it opens each of the four parts.
  AR: نتحقق من أنه يفتح كل جزء من الأجزاء الأربعة.
- `me.launch.access.send`
  EN: Check and save access
  AR: تحقّق واحفظ الوصول
- `me.launch.access.held`
  EN: Access is held
  AR: الوصول محفوظ لدينا
- `me.launch.access.givenOn`
  EN: Given on {date}.
  AR: مُنح في {date}.
- `me.launch.access.replace`
  EN: Replace the access
  AR: استبدال الوصول
- `me.launch.access.remove`
  EN: Remove access
  AR: إزالة الوصول
- `me.launch.access.removeWarn.1`
  EN: Your website stays online, but we cannot update it or go back
  AR: يبقى موقعك منشوراً، لكننا لن نتمكن من تحديثه أو الرجوع
- `me.launch.access.removeWarn.2`
  EN: to an earlier version until you give access again. Also delete
  AR: إلى نسخة سابقة حتى تمنح الوصول مرة أخرى. احذف الرمز
- `me.launch.access.removeWarn.3`
  EN: the token in Cloudflare, under My Profile, API Tokens.
  AR: أيضاً من Cloudflare تحت My Profile ثم API Tokens.
- `me.launch.access.removeConfirm`
  EN: Yes, remove access
  AR: نعم، أزل الوصول
- `me.launch.access.removedOn`
  EN: Access removed on {date}.
  AR: أُزيل الوصول في {date}.
- `me.launch.access.ownerOnly`
  EN: Only the account owner can give or remove this access.
  AR: صاحب الحساب وحده يمنح هذا الوصول أو يزيله.
- `me.launch.access.outcome.saved`
  EN: Access checked and saved.
  AR: تم التحقق من الوصول وحفظه.
- `me.launch.access.outcome.removed`
  EN: Access removed. We no longer hold the token.
  AR: أُزيل الوصول. لم نعد نحتفظ بالرمز.
- `me.launch.access.outcome.account-id.1`
  EN: That is not an Account ID. It is 32 letters and
  AR: هذا ليس معرّف حساب. المعرّف 32 من الحروف والأرقام،
- `me.launch.access.outcome.account-id.2`
  EN: numbers, under Account Details in Workers & Pages.
  AR: تجده تحت Account Details في Workers & Pages.
- `me.launch.access.outcome.token-missing`
  EN: Paste the access token, with no spaces.
  AR: ألصق رمز الوصول من دون مسافات.
- `me.launch.access.outcome.token-rejected.1`
  EN: Cloudflare did not accept the token. It may have expired,
  AR: لم تقبل Cloudflare الرمز. ربما انتهت
- `me.launch.access.outcome.token-rejected.2`
  EN: or only part of it was copied. Nothing was changed.
  AR: صلاحيته أو نُسخ جزء منه فقط. لم يتغيّر شيء.
- `me.launch.access.outcome.scope-too-narrow.1`
  EN: The token is missing a permission. Add {rights} with
  AR: تنقص الرمز صلاحية. أضف {rights} بمستوى Edit
- `me.launch.access.outcome.scope-too-narrow.2`
  EN: Edit, then paste the token again. Nothing was changed.
  AR: ثم ألصق الرمز مرة أخرى. لم يتغيّر شيء.
- `me.launch.access.outcome.nothing-opens.1`
  EN: The token opens none of the four parts of this account.
  AR: لا يفتح الرمز أياً من الأجزاء الأربعة في هذا
- `me.launch.access.outcome.nothing-opens.2`
  EN: Check the Account ID, that the token includes your
  AR: الحساب. تحقّق من معرّف الحساب ومن أن الرمز يشمل
- `me.launch.access.outcome.nothing-opens.3`
  EN: account, and the four permissions. Nothing was changed.
  AR: حسابك ومن الصلاحيات الأربع. لم يتغيّر شيء.
- `me.launch.access.outcome.not-found.1`
  EN: Cloudflare does not know that Account ID for this
  AR: لا تعرف Cloudflare معرّف الحساب هذا لهذا الرمز.
- `me.launch.access.outcome.not-found.2`
  EN: token. Check both and try again. Nothing was changed.
  AR: تحقّق منهما وحاول مرة أخرى. لم يتغيّر شيء.
- `me.launch.access.outcome.rate-limited.1`
  EN: Cloudflare asked us to wait. Try again
  AR: طلبت منا Cloudflare الانتظار. حاول
- `me.launch.access.outcome.rate-limited.2`
  EN: a little later. Nothing was changed.
  AR: مرة أخرى بعد قليل. لم يتغيّر شيء.
- `me.launch.access.outcome.host-error.1`
  EN: Cloudflare had a problem just now.
  AR: حدث خلل في Cloudflare الآن.
- `me.launch.access.outcome.host-error.2`
  EN: Try again. Nothing was changed.
  AR: حاول مرة أخرى. لم يتغيّر شيء.
- `me.launch.access.outcome.not-held`
  EN: No access is held.
  AR: لا يوجد وصول محفوظ.
- `me.launch.access.outcome.other.1`
  EN: We could not do that, and nothing was
  AR: لم نتمكن من تنفيذ ذلك ولم يتغيّر
- `me.launch.access.outcome.other.2`
  EN: changed. Try again, or ask us for help.
  AR: شيء. حاول مرة أخرى أو اطلب مساعدتنا.
- `me.launch.domain.title`
  EN: Your domain
  AR: نطاقك
- `me.launch.domain.beforeApproval.1`
  EN: After you approve your website, we set it up in your
  AR: بعد موافقتك على موقعك نُعدّه في
- `me.launch.domain.beforeApproval.2`
  EN: account. The steps for your domain then appear here.
  AR: حسابك، ثم تظهر هنا خطوات النطاق.
- `me.launch.domain.needAccess.1`
  EN: Give access above first. We cannot
  AR: امنح الوصول أعلاه أولاً. لا
- `me.launch.domain.needAccess.2`
  EN: set up your website without it.
  AR: يمكننا إعداد موقعك من دونه.
- `me.launch.domain.preparing.1`
  EN: Your approval is in. The steps for your domain appear
  AR: وصلتنا موافقتك. تظهر هنا خطوات
- `me.launch.domain.preparing.2`
  EN: here once your website is set up in your account.
  AR: النطاق بعد إعداد موقعك في حسابك.
- `me.launch.domain.state.waiting`
  EN: Waiting for your record
  AR: في انتظار سجلّك
- `me.launch.domain.state.seen`
  EN: Record seen
  AR: ظهر السجلّ
- `me.launch.domain.state.live`
  EN: Website live
  AR: الموقع منشور
- `me.launch.domain.done`
  EN: done
  AR: تم
- `me.launch.domain.current`
  EN: now
  AR: الآن
- `me.launch.domain.next.waiting.1`
  EN: Make the changes below where you manage your domain. We
  AR: أجرِ التغييرات أدناه حيث تدير نطاقك. نعيد التحقق
- `me.launch.domain.next.waiting.2`
  EN: check again by ourselves, so there is nothing to press. A
  AR: تلقائياً فلا حاجة إلى الضغط على شيء. وقد يستغرق
- `me.launch.domain.next.waiting.3`
  EN: change at a domain provider can take a while to be seen.
  AR: ظهور التغيير لدى مزوّد النطاق بعض الوقت.
- `me.launch.domain.next.seen.1`
  EN: We can see your record. The website is not
  AR: نرى سجلّك الآن. الموقع ليس منشوراً
- `me.launch.domain.next.seen.2`
  EN: live yet: we call it live only after we have
  AR: بعد: لا نعدّه منشوراً إلا بعد
- `me.launch.domain.next.seen.3`
  EN: put it on your address and read it there.
  AR: وضعه على عنوانك وقراءته هناك.
- `me.launch.domain.next.live`
  EN: Your website is live at your own address.
  AR: موقعك منشور على عنوانك الخاص.
- `me.launch.domain.signIn.1`
  EN: Sign in to your {registrar} account yourself,
  AR: سجّل الدخول بنفسك إلى حسابك لدى
- `me.launch.domain.signIn.2`
  EN: open your domain and then its DNS settings.
  AR: {registrar}، وافتح نطاقك ثم إعدادات DNS.
- `me.launch.domain.writeDown`
  EN: Write down what is there now before you change anything.
  AR: دوّن الموجود الآن قبل أن تغيّر أي شيء.
- `me.launch.domain.record`
  EN: Add or change this record:
  AR: أضف هذا السجلّ أو عدّله:
- `me.launch.domain.type`
  EN: Type
  AR: النوع
- `me.launch.domain.name`
  EN: Name
  AR: الاسم
- `me.launch.domain.value`
  EN: Value
  AR: القيمة
- `me.launch.domain.nameHint`
  EN: Some providers want only www in the Name box.
  AR: يطلب بعض المزوّدين كتابة www فقط في خانة الاسم.
- `me.launch.domain.forward`
  EN: Forward {bare} to the address below.
  AR: حوّل {bare} إلى العنوان أدناه.
- `me.launch.domain.forwardTo`
  EN: Forward to
  AR: التحويل إلى
- `me.launch.domain.apexDns.1`
  EN: {host} without www needs its DNS at Cloudflare.
  AR: يحتاج {host} من دون www إلى أن يكون DNS الخاص به
- `me.launch.domain.apexDns.2`
  EN: Add the domain to your Cloudflare account.
  AR: في Cloudflare. أضف النطاق إلى حسابك في Cloudflare.
- `me.launch.domain.apexCopy.1`
  EN: Before you change name servers, copy every record you
  AR: قبل تغيير خوادم الأسماء انسخ كل سجلّ لديك الآن
- `me.launch.domain.apexCopy.2`
  EN: have now to Cloudflare, the mail records above all.
  AR: إلى Cloudflare، وسجلّات البريد قبل غيرها.
- `me.launch.domain.apexRecord`
  EN: Then add this record at Cloudflare:
  AR: ثم أضف هذا السجلّ في Cloudflare:
- `me.launch.domain.mail.1`
  EN: Leave the mail records (MX, SPF, DKIM, DMARC) as they
  AR: اترك سجلّات البريد (MX وSPF وDKIM وDMARC) كما
- `me.launch.domain.mail.2`
  EN: are, and do not turn on Email Routing: it replaces them.
  AR: هي، ولا تفعّل Email Routing لأنه يستبدلها.
- `me.launch.domain.never.1`
  EN: Do not change the owner, contacts or transfer settings.
  AR: لا تغيّر المالك ولا جهات الاتصال ولا إعدادات النقل.
- `me.launch.domain.never.2`
  EN: Never send us your registrar password or code.
  AR: لا ترسل إلينا كلمة مرور المسجّل أو رمزه أبداً.
- `me.launch.domain.used`
  EN: The record used
  AR: السجلّ المستخدم
- `me.launch.domain.checked`
  EN: Last checked: {time}
  AR: آخر تحقّق: {time}
- `me.launch.domain.copy`
  EN: Copy
  AR: نسخ
- `me.launch.domain.copied`
  EN: Copied
  AR: تم النسخ
- `me.launch.domain.copyFailed`
  EN: Select and copy
  AR: حدّد وانسخ
- `titles.invoicesClient`
  EN: Invoices
  AR: الفواتير
- `titles.signUp`
  EN: Sign up
  AR: إنشاء حساب
- `titles.unsubscribeId`
  EN: Unsubscribe
  AR: إلغاء الاشتراك
- `titles.signIn`
  EN: Sign in
  AR: تسجيل الدخول
- `titles.checkoutClient`
  EN: Choose and pay
  AR: الاختيار والدفع
- `titles.checkoutHostedSession`
  EN: Payment page
  AR: صفحة الدفع
- `titles.clientOrders`
  EN: Orders and invoices
  AR: الطلبات والفواتير
- `titles.clientJob`
  EN: Your website job
  AR: مهمة موقعك
- `titles.clientPlan`
  EN: Your plan
  AR: خطتك
- `titles.clientConnectId`
  EN: Connect
  AR: الربط
- `titles.clientAdsAccount`
  EN: TikTok ads account
  AR: حساب إعلانات TikTok
- `titles.adsPreview`
  EN: Your ads plan
  AR: خطة إعلاناتكم
- `titles.clientFigures`
  EN: My figures
  AR: أرقامي
- `titles.clientAdsFigures`
  EN: Your ads figures
  AR: أرقام إعلاناتكم
- `titles.clientWaiting`
  EN: What waits for me
  AR: ما ينتظرني
- `titles.clientChat`
  EN: Chat about your website
  AR: محادثة عن موقعك
- `titles.clientQuestions`
  EN: Questions
  AR: الأسئلة
- `titles.clientSetup`
  EN: Set-up
  AR: الإعداد
- `titles.clientStudy`
  EN: Your page study
  AR: دراسة صفحتك
- `titles.clientAccount`
  EN: Your account
  AR: حسابك
- `titles.support`
  EN: Support
  AR: الدعم
- `titles.clientMessages`
  EN: Your messages
  AR: رسائلك

### B2. A gated part whose record is stale

signup.checkout: the record (filed 2026-12-17) has 50 lines; the
text now has 52. `signup.checkout.days` and `.start` (labels of
the checkout form) were added after it. Run the gate on
`messages:ar:signup.checkout` again; nothing else changed.

- `signup.checkout.days`
  EN: (none beside it)
  AR: undefined
- `signup.checkout.start`
  EN: (none beside it)
  AR: undefined

## C. Still written in code

Each group is moved into org/client-arabic/ and then gated.
Queued by tools/lib/arabic-scope.mjs. The English is the nearest
English text in the same file (a reading aid, not a guarantee).
Large site sets are gated per site, not per string.
