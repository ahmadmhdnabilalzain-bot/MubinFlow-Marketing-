# Website system copy and search elements

Verified: 2026-12-16

Use for the words a site needs besides its pages: form errors, empty states,
the not-found page, confirmations, the cookie notice, and the elements search
engines read (title, description, headings, URL words, alt text, link text).
Hand the tags to the web developer; do not write code. For article search work
use [SEO article](../playbooks/seo-article.md) and
[search and AI](writing-for-search-and-ai.md).

## Map

- Form errors, line 19; empty states, 40; not-found page, 51.
- Confirmation and cookie notice, 59; search elements, 73.
- Arabic pages, 100; choosing, 118; traps, 126; quality gate, 134;
  legal pages, 143.

## Form errors

Say what went wrong and how to fix it, in plain, positive words, close to the
field [S32][S40109]. Rules:

1. Name the field and the fix: "Enter a UAE mobile number, such as 050 123
   4567" beats "Invalid input".
2. Do not blame ("You entered..."), and avoid "please" in an instruction,
   because it implies a choice [S40109].
3. Keep what the visitor typed so they edit, not retype [S32].
4. Show an error after the visitor has tried, not when they pass over an empty
   field [S32].
5. Do not use an error for a problem the visitor cannot fix; say what the firm
   is doing and when to come back [S40109].
6. No jokes in an error [S32].

Worked case (invented): a quote form with a Dubai address field. "Address not
valid" becomes "Add the area and building, for example Business Bay, Executive
Tower". Record each form's fields, their error strings and the success string
in the copy deck.

## Empty states

A blank area leaves the visitor unsure whether the system works. Write three
things: the status, what the space is for, and the way to start [S40103].

- Search with no result: "No results for 'sofa cleaning'. Try a shorter word,
  or message us and we will help." Keep the query on screen.
- A list not yet filled: say what goes here and give the button that fills it.
- Never show "No records" while content still loads; that false message costs
  trust [S40103]. Ask the developer for a loading state.

## Not-found page

The most common error page is the one most often left in technical words [S32].
Write: what happened (this page is not here), the likely cause in one clause,
and three ways on: the home page, the search box, a contact channel. Keep the
firm's voice but stay plain. Do not hide the status behind a pun. The developer
must return a real not-found status for the page; that is not copy.

## Confirmation and cookie notice

- **Confirmation**: say what happened, what comes next and when, and where to
  find the reference. "Thank you" alone fails.
- **Cookie notice**: offer accept and reject as two buttons of equal standing
  [S40108][judgment], with words that say what each does; after the choice show
  a short confirmation and a way to change it later [S40108]. The banner must
  not stick over content that has focus [S40108]. The compliance pack holds
  what the law asks of the client: [compliance](../../compliance/SKILL.md).
  This is wording, not legal advice.
- **Footer and legal pages**: the licence line, address and contact as the
  client's documents state them; privacy and terms in plain sentences that the
  compliance reader has cleared.

## Search elements

Write these for every page and hand them as a table.

- **Title**: the page's subject and the firm, in the visitor's words. Search
  shows what fits the device width; Google sets no length limit and may
  rewrite it [S17510][S4]. Our house limit is 55 to 60 characters. Put
  the key words first.
- **Description**: a short, accurate summary of the page, unique to the page.
  Google sets no limit, cuts to fit the device and may replace it with page
  text [S5]; our house limit is 150 to 155 characters. Include a fact a visitor
  decides on (hours, a price
  basis, the area served); never a list of keywords [S5].
- **First heading**: one, matching the page's job and its main term.
- **URL words**: short, descriptive, in the audience's language; hyphens
  between words, no long ID numbers [S40104]. For Arabic URLs the developer
  percent-encodes the characters in links [S40104]; agree with the SEO
  specialist whether Arabic pages use Arabic or transliterated words, and keep
  one rule for the whole site.
- **Link text**: descriptive and concise; the same destination gets the same
  text; an image used as a link takes its alt text as anchor text [S40105].
- **Alt text**: by the image's job: informative (say what it shows), decorative
  (empty), functional (say the action), text in an image (repeat the text)
  [S40107]. Write information-rich text in context; no keyword lists [S40106].
  Use short descriptive file names; when images are localised, translate the
  names [S40106].

## Arabic pages

Each Arabic page has its own title, description, heading, alt text and link
text, written in Modern Standard Arabic, not translated word by word from the
English ([localisation](localisation-transcreation.md)). Search terms come from
how Arabic searchers write, not from the English term list
([keywords](social-search-words.md)). The hreflang and language tags tie the
pages together and are the developer's job; each page names itself and its pair
[S6]. The Arabic editor reviews every Arabic row of the table.

Address in Arabic system strings: follow the sheet. Where it is silent, prefer
noun forms and `يرجى` with the verbal noun, which suit a mixed business
audience; the UAE government's own guidance allows the masculine form for
everyone, or `يرجى` with the verbal noun [S40110]. We use the masculine only
when the client chooses it, recorded. Do not use slash forms
(`أدخل/ي`). Keep one choice across the site, so the same action has the same
words on every page; see [address and gender](arabic-address-gender.md).

## Choosing

- Many near-identical pages (products): templates for titles and descriptions
  with page-specific data; generated text must stay human and varied [S5].
- A page that ranks: keep its title and URL, change the body.
- Short on time: finish form errors, the not-found page and the confirmation
  first; they are the states a visitor always reaches.

## Traps

- "An error occurred" with no field, no fix.
- A not-found page that only says "404".
- Alt text stuffed with the search term, or "image of".
- The same description on forty pages.
- A cookie notice with a bright accept and a faint reject.

## Quality gate

Every form has error and success strings; empty and not-found states have words
and ways on; each page has the search elements table; links and images carry
descriptive text; Arabic rows are reviewed.

Guidance for marketers, not legal advice; confirm with the regulator or counsel
before acting.

## Legal pages

The standard privacy, terms and cookies pages are in the web-developer
pack (`skills/web-developer/library/legal/`). Edit them to the site and
the client's tone. A starting text the client reviews: no legal advice,
no claim of compliance.
