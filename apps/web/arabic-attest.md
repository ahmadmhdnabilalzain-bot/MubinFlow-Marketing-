# Arabic added by FX1, awaiting the attested-usage check (4cx)

New Arabic lines in `src/messages/ar.json`, not yet through the
gulf-reader's attested-usage check. Until then they are plain Modern
Standard wording; nothing tells a client a native speaker read them.

- `me.figures.posts.*` (title, lead, none)
- `me.questions.groups.*` (five group labels)
- `me.money.line.*` (piece names: ستوري and ريلز are transliterations
  to attest; the rest is plain Modern Standard)
- `me.waiting.otherTitle`
- `titles.*` (twenty page titles)
- Money is shown as "AED" and the figure in both languages.

## Added by w-grant-wire, awaiting the Arabic record gate (4me)

- The "could not make a change" lines are served in English only until
  they have an Arabic record. The token field and its delete advice are
  gone with the grant (4rz).

## Added by w-app-visual-2, awaiting the attested-usage check (4cx)

- `me.plan.yours`, `me.plan.perPackage`; `me.chat.agent`, `me.chat.you`,
  `me.chat.attach`: plain Modern Standard wording, no native reader yet.
- `me.figures.heroPath`: plain Modern Standard wording.

## Added by the client job page progress work, awaiting the gate

- `me.jobProgress.*` (stages, notes, private link, quality check):
  plain Modern Standard wording, no native reader yet.

## Added by the client app restyle (app-u8), awaiting the gate

- `app.*` (skip link, home status card, orders stage words, account
  profile and roles, job page leads, sign-in and sign-up step lines):
  plain Modern Standard wording, no native reader yet.

## Added by the messages-centre work (w-d-messages), awaiting the gate

- `me.thread.*` (title, lead, new count, empty state, kind and sender
  labels, download line, reply lines): plain Modern Standard wording,
  no native reader yet. The texts of delivery, reminders and site
  notices are the flow's own Arabic lines, not new here.

## Added by the owner dashboard restyle (w-u-owner), awaiting the gate

All formal Modern Standard Arabic (4rh), no native reader yet. New lines
in `src/owner/` (read only, shown on `/owner` and in its reports):

- Support view (`build-support.ts`, `words.ts`, `ui-words.ts`): الدعم;
  نموذج الدعم; شكوى; جديد; مفتوح; مغلق; "رسائل نموذج الدعم والشكاوى،
  الأحدث أولًا."; الرسائل; غير مغلقة; الشكاوى; وقت الاستلام; النوع;
  الموضوع; القناة.
- Costs (`build-costs.ts`): حسب الخدمة; حسب المزوّد (النداءات
  المدفوعة); النداءات والرسوم المدفوعة; النداءات; المزوّد; بنود الكلفة;
  المقابل; "من سجلات الاستخدام، للكلف فقط. تنتظر الأسعار حتى تُعرف
  الكلفة الفعلية لكل خدمة."
- Orders (`build-core.ts`): الدفع; مرحلة العمل.
- Service and cost-kind words (`words.ts`): الموقع الإلكتروني;
  المحتوى الاجتماعي العضوي; الإعلانات الاجتماعية المدفوعة; إعلانات
  البحث المدفوعة; الكلمات المفتاحية للبحث; دون خدمة محددة; النماذج
  اللغوية; الصور; الفيديو; الصوت; الاستضافة; أخرى.

## Added by the job page work (app-u8, round 3), awaiting the gate

- `app.job.*` (rounds counter and lines, guidance-only hosting lead,
  guide-in-zip line, preview fallback, kind title) and the extra
  `docKeys.*` labels (about seventy document field names): plain
  Modern Standard wording, no native reader yet. The rounds lines in
  `app.job` replace the gated store's lines on this page, so the page
  reads in Arabic while that group has no passing record.

## Added by the owner dashboard second pass (W-U2), awaiting the gate

Formal Modern Standard Arabic (4rh), no native reader yet. In
`src/owner/`: the support view now reads the help tickets (4np):
طلب مساعدة; طلبات المساعدة والشكاوى من أداة المساعدة، الأحدث أولًا.;
الصفحة. The client console (`build-core.ts`): الطلبات وكلفة كل منها;
مراجعات مستنداته; طلبات المساعدة والشكاوى; الكلمات; الحكم; الملاحظة.
The health view (`build-ops.ts`): صلاحيات الربط; الربط; تنتهي.

## Added by W-S, awaiting the attested-usage check (4cx)

- `support.*` (the support page: title, lead, the ten FAQ answers, the
  form's words and its errors): plain Modern Standard Arabic (4rh),
  no record yet. Stripe stays in Latin letters.

## Added by ads-walk (the ads plan page), awaiting the gate

- `me.adsPreview.failed`, `.refused` and `.said.*` (what the client is
  told after approving an ad, asking a change or approving the budget):
  plain Modern Standard wording, no native reader yet.

## Added by w-launch-walk, awaiting the attested-usage check (4cx)

- `me.chat.begin` (now takes the service's name), `me.thread.kind.intake`
  ("Order chat"), `me.thread.sendIntake`: plain Modern Standard wording,
  no native reader yet.

## Added by the instant build (4xm), awaiting the gate

- `me.jobProgress.count`, `leftMinutes`, `leftHours`, `slower` and
  `doing.*` (the build bar): plain Modern Standard wording, no native
  reader yet (the Arabic client screens may hold no English sentence,
  LEDGER 4rh, so these are not held in English).
- `order.working-time`, `order.needs-you-time`, `delay.message-time`,
  `logo.msg.working-time`, `logo.msg.needs-you-time`: held lines in
  `org/client-arabic/held.json` (4wa), English in both languages.

## Client launch screens (`me.launch`), awaiting the gate

- `me.launch.access.*` and `me.launch.domain.*`: the host access guide,
  its answers and the domain steps. Plain Modern Standard wording, no
  native reader yet, no gate record. Product names and the permission
  names stay in English as Cloudflare shows them.

## Client order and piece lines, awaiting the gate

- `client.order.step.hosting` and `client.piece.preview` were taken out
  after their groups' gate run; every line still shown is the approved
  one (4wa). The next run of `order` and `piece` drops them.

## Checkout lines held in English, awaiting the gate

- `signup.checkoutHeld.*` (start day, number of days, the new-order tier
  name, the service question): added or reworded after the checkout's
  gate run. On the next run they move back into `signup.checkout`.
- The records of `me.job` and `signup.checkout` are the gate's own
  files again; a line taken out since a run leaves them
  (`tools/arabic-retire.mjs`, which records it as retired).

## Added by w-host-sites, awaiting the Arabic record gate (4me)

- `payFirst.arabic-logo-not-ready` and `payFirst.dialect-held`: the
  Arabic file held the English. Plain Modern Standard wording; no
  record yet.
