# Words: writing Arabic for a UAE site

Build and typesetting: `../build/arabic.md` (H12).

## Which Arabic

Formal Modern Standard Arabic, plain, as a good newspaper writes (B41).
A Gulf dialect line is written only when the client asks, and never on a
website (ledger 4ke). Never an Emirati dialect in an ad. Gulf readers
are reached by plain standard Arabic and by Gulf facts: their areas,
hours, weekend and words for things.

## Write it, do not translate it

Start from the facts and the reader, not from the English line. Test: hide
the English; does the Arabic still sound like someone speaking?

- Verb first is natural for events: «نخبز كل يوم قبل الفجر».
- Noun first is right for a headline or a plain fact: «المعاينة مجانية»
  (only if true).
- Use the verb, not «قم بـ»: «احجزوا», not «قوموا بحجز».
- «بسرعة», not «بشكل سريع»; «قهوتنا طازجة», not «تعتبر قهوتنا طازجة».

## Address

Choose once and keep it. Until the client chooses, use the neutral forms
(noun line, "we"). The choices: the masculine imperative only if the client
chooses it; otherwise «يرجى» with the noun, or a noun line, or "we"
(«نصلكم»). A page a family reads takes the noun or «نحن». No «أدخل/ي».
Our worked pieces use the plural imperative («اطلبوا»): the client
chooses it on the brand sheet, or the line is turned into a noun.

## Menu and buttons

Keep one level across the menu: «خدماتنا» with «تواصل معنا», or
«الخدمات» with «اتصل بنا»; never a mix.

The table's verbs are the plural choice; neutral is «حجز موعد».

| English | Arabic |
|---|---|
| Book your visit | احجزوا موعدكم |
| Send the request | إرسال الطلب |
| Try again | إعادة المحاولة |
| Frequently asked questions | الأسئلة الشائعة |
| Opening hours | ساعات العمل |
| Price quote | طلب عرض سعر |

## Numbers and punctuation

One digit family on the page; Western digits are usual in the UAE. Use
«،» «؛» «؟». Money «1,500 درهم». Latin names and phone numbers keep
left-to-right order.

## Before anyone sees it

Run `node tools/arabic-check.mjs <file>` (needs `hunspell`). The Arabic
in these pages passed it (spelling and rules), not the Arabic gate (4me)
or a second reader: treat the examples as [untried]. Every client line
goes through the gate before it is shown.
