# D81 questions: app-marketing vendor reads (2026-12-14)

Q1. An app's apple-app-site-association file sits behind a redirect to
www. Will universal links work, and what does Apple require? Key: no;
https with a valid certificate and no redirects; one file and one
entitlement per subdomain. [S20000]

Q2. (expert) After fixing assetlinks.json, how soon does an Android
user see the change? Key: Android 15 and higher re-verifies in the
background, up to seven days; Android 14 and lower only at install or
update. [S20001]

Q3. A keyword field with Arabic terms is rejected although it has
under 100 characters. Why? Key: Apple counts 100 bytes and Arabic
letters take two bytes each in UTF-8 (the byte count is Apple's,
the two-byte figure is the pack's judgment). [S20005]

Q4. (selection) A grocery app has no proven value yet and wants push.
Which iOS prompt, and why not the other? Key: provisional
authorisation, quiet delivery with Keep and Turn Off; the full prompt
only once, so spend it after the first success moment. [S20003]

Q5. (expert) An app targeting Android 12L is denied once. When is it
asked again? Key: not until reinstall or a target of 13 or higher.
[S20002]

Q6. How many Play listing experiments can run at once? Key: one
default graphics experiment or up to five localised ones; up to two
variants each. [S20004]
