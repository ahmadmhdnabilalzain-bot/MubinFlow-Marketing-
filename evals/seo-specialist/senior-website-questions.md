# Questions: SEO Specialist, senior audit for a website order

### Q1: why must a 3D hero page carry its words as HTML?
Google renders with headless Chromium after a queue and does not interact
with the page; canvas or texture text is not page text. Headline, prices,
phone, links and answers are HTML. File:
frameworks/seo-for-3d-and-scroll-sites.md.

### Q2: how is a scroll-linked section made indexable?
It is present at load or loads when it enters the viewport (native
lazy-loading or `IntersectionObserver`), never behind a scroll, click or
swipe handler. Horizontal or infinite scroll gets persistent paged URLs.
File: frameworks/seo-for-3d-and-scroll-sites.md.

### Q3: a scene tells five services in one URL; what is wrong?
One URL, one main topic: the services compete and none ranks. Each
service that should rank gets its own page, `h1` and links from the scene.
File: frameworks/seo-for-3d-and-scroll-sites.md.

### Q4: how do you serve a poster tier without cloaking?
Choose the tier by capability (feature tests, network, reduced motion),
never by user agent, and keep the same text and links. Google defines
cloaking as different content for users and search engines. File:
frameworks/seo-for-3d-and-scroll-sites.md.

### Q5: name three pre-launch tests for a script-heavy page.
Raw HTML with script off holds headline, links, title, canonical and
hreflang; URL Inspection live test shows the same text; raw against
rendered text length; poster tier and reduced motion carry the same text.
File: frameworks/seo-for-3d-and-scroll-sites.md.

### Q6: when is SoftwareApplication eligible for a Google rich result?
Only with a name, `offers.price` and an `aggregateRating` or `review` of the
app. A firm with no real reviews adds no such markup and invents no rating.
File: frameworks/b2b-software-site-seo.md.

### Q7: where does Organization markup go?
On the home page or one page about the firm; it need not be on every page.
Use `sameAs` links to real profiles. File:
frameworks/b2b-software-site-seo.md.

### Q8: which integration pages may a software site publish?
Only for tools the product really connects to today, each with how it works
and what it needs. A page for a connection that does not exist is a false
claim. File: frameworks/b2b-software-site-seo.md.

### Q9: what rules govern a comparison or alternatives page?
Factual, fair, with where the client's product is not the best fit; each
claim dated and from the vendor's public page, re-checked quarterly; the
client signs the page because naming companies carries legal and brand
risk. File: frameworks/b2b-software-site-seo.md.

### Q10: what do OAI-SearchBot, GPTBot and ChatGPT-User do?
OAI-SearchBot surfaces sites in ChatGPT search; GPTBot is for model
training; ChatGPT-User fetches pages on a user's request. Decide each with
the client and log it. File: frameworks/b2b-software-site-seo.md.

### Q11: what makes a page ineligible for Google's AI features?
It must be indexed and eligible to show with a snippet, so `nosnippet` (or
a very low `max-snippet`) removes it. No special markup or `llms.txt` is
needed. File: playbooks/site-order-seo-brief.md.

### Q12: what URL rules go in the new-site brief for English and Arabic?
One URL per language, hreflang with return links and fully qualified
alternates, `x-default` fallback; no automatic redirect by presumed
language; no IP-based content; default `/en/` and `/ar/` subdirectories;
slugs in the page language. File: playbooks/site-order-seo-brief.md.

### Q13: when does SEO join a website order?
Before design is final, at the sitemap and first-screen idea, so titles,
text-in-HTML and one URL per topic are designed in, not retrofitted. File:
playbooks/site-order-seo-brief.md.

### Q14: how do you report a B2B software site with a weeks-long cycle?
Non-brand clicks to product, solution and comparison pages and demo
requests first; held and accepted demos later with the lag stated; joined
to the CRM by an enquiry id. No promised ranking or demo count. File:
frameworks/b2b-software-site-seo.md.
