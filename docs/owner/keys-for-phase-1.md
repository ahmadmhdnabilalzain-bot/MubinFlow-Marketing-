# Your steps: the keys Phase 1 needs

For the owner of the business. Written 2026-12-06 from the
platforms' own pages, read that day by the workers who built each
connection. Where a page did not say, this says "not found".

> **Never send a key or a token in chat.** Tell the lead which one
> you have ready; a secure form opens for it. Paste it there and
> nowhere else.

Three things, in this order. The first gives your own figures and
your rivals' on Instagram; the second finds the leaders of a field
and reads YouTube and site speed; the third reads rivals where no
official way exists.

## 1. Meta: a token for your own Instagram account and Page

No review by Meta is needed for accounts you own.

1. Your Instagram account must be a professional account
   (Business or Creator) and linked to a Facebook Page you manage.
   A personal Instagram account cannot be read.
2. At developers.facebook.com create a developer account and an
   app, with its basic settings filled in. Which type of app to
   pick on the first screen: not found; pick the one for business
   use.
3. In the app's dashboard add the product "Facebook Login for
   Business" and leave its settings as they are.
4. Open the Graph API Explorer
   (developers.facebook.com/tools/explorer). Choose your app, and
   ask for these permissions: `instagram_basic`,
   `instagram_manage_insights`, `pages_show_list`,
   `pages_read_engagement`, and for the Page's own figures
   `read_insights`. If your role on the Page comes through
   Business Manager, the pages say to add `ads_read` and
   `ads_management` too.
5. Sign in as the Page's admin and accept. The token appears in
   the field named Access Token. Tell the lead you have it and
   paste it into the secure form.
6. That token lasts an hour or two, which is enough for the first
   proof. A token that lasts about 60 days needs the app's
   identifier and secret, which also go through the secure form;
   the product then renews it itself.

Later, for publishing, the app will also ask for
`instagram_content_publish`, and for the Page `pages_manage_posts`
and `publish_video`.

What Meta no longer gives: its interface stopped giving an
account's profile visits and website taps on 8 January 2025. The
Instagram app still shows them. The product reads reach, views,
accounts engaged, interactions, follows and taps on profile links,
and says plainly what it could not read.

## 2. Google: one key, and a second for Gemini

1. Sign in at the Google Cloud console and create a project.
2. Open Billing and link a billing account to the project (Places
   needs billing on).
3. In the API Library switch on "Places API (New)", "YouTube Data
   API" and "PageSpeed Insights API".
4. Under Keys and Credentials choose Create credentials, then API
   key. Restrict the key to those three services and save.
5. Tell the lead; paste the key into the secure form.
6. For Gemini (the viewer that watches a film and hears it): open
   aistudio.google.com/apikey and create a key there. It is a
   separate key and a separate form.

Cost at light use, from the price pages: Places, 35 US dollars for
a thousand searches after the first thousand each month, which are
free; one field in one city is one to three searches. YouTube: no
charge found; a daily allowance. PageSpeed: price not found.

## 3. A data provider: ScrapeCreators

Apify is dropped (`LEDGER.md` 4bu). Rivals' public figures on
Instagram, TikTok and Facebook are read through ScrapeCreators' own
API, paid per use in credits. The key stays in Secrets. Reading
TikTok this way is outside TikTok's terms; using it is the owner's
decision.

1. In the ScrapeCreators dashboard, create an API key for the app.
2. Tell the lead; paste the key into the secure form.
