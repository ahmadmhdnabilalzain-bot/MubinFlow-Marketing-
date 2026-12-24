# Headless CMS: content modelling, previews and publishing

Verified: 2026-12-13 (Payload and Astro documentation read).

Use when: a client wants editors to manage content separately from the front end
(a framework site, an app, several channels), or a headless CMS must be chosen
and modelled. Not for: rendering and crawling choices (see
[headless and SPA](../../frameworks/headless-and-spa.md)), WordPress as the CMS
(see [WordPress theme code](wordpress-theme-code.md)).

Map: modelling from "Model the content, not the page"; bilingual
fields from "Arabic and English"; previews from "Preview and publish";
access from "Access and hooks"; the choice from "Choosing".

## Model the content, not the page

- Rule: model what the content is (a service, a case study, a person,
  an offer), not where it appears (a hero, a left column). The same
  entry then feeds the site, an email and an app. [judgment]
- Vocabulary (Payload's, common across CMSs): a collection is a group
  of records that share a schema; a global holds content that exists
  once (settings, navigation, footer); fields define the schema and
  build the editor screen. [S5439]
- Starting point: write the content types on one page before choosing
  a tool: for each, the fields, who edits them, the language rule, and
  where each is shown. A client with ten types or fewer needs no more.
- Reference fields over copied text: an author, a branch, an offer are
  records others point to, so one edit updates every page.
- Slugs: one unique, lowercase slug per entry per language, generated from the
  title and then locked after publish; changing a live slug needs a redirect
  (see [schema and redirects](../../frameworks/structured-data-redirects.md)).
- Trap: a rich-text field used as a page builder. Editors then break
  the layout. Use structured blocks (a limited list of block types
  with fixed fields) for flexible pages. [judgment]
- Trap: modelling for the design of today. A field called
  `heroLeftText` dies at the next redesign.
- Trap: required fields forgotten for SEO: title, meta description,
  social image, canonical, alt text. Make them required in the
  schema, not a hope.

## Arabic and English

- Rule: decide between field-level and document-level localisation.
  Field-level: one entry holds `title.en` and `title.ar`; right when
  the pages mirror each other. Document-level: separate entries linked
  by a translation group; right when the Arabic site has different
  pages. [judgment]
- Payload lists localisation among its features; check the CMS's own
  page for how it stores fallbacks. [S5439]
- Starting point: field-level for service pages and offers; document
  level for a blog whose Arabic posts are written, not translated.
- Trap: a fallback that silently shows English on the Arabic page. Prefer "not
  published in Arabic" and hide the language switch for that page. See
  [bilingual and RTL pages](../../playbooks/bilingual-rtl-pages.md).
- Trap: Arabic search and sorting. Arabic text has normalisation
  issues (alef variants, diacritics); test the CMS search with them.
- Set `dir` and `lang` per entry in the front end, not per site.

## Preview and publish

- Rule: editors must see a draft on the real front end before publish.
  Build a preview route that fetches the draft with a secret token,
  sets no-index, and is not cached. [judgment]
- Starting point: draft and published states; scheduled publish; a
  publish webhook that triggers the front end's revalidation or build
  (see [API and webhooks](api-and-webhooks.md)); a stored version
  history so an editor can roll back.
- Type safety: in Astro, a content collection with a loader and a
  Zod-style schema validates every entry at build time; a bad CMS
  entry fails the build. [S5415]
- Trap: a full rebuild on every edit makes editors wait minutes. Use
  on-demand revalidation per path or tag where the framework offers
  it (see [React and Next.js](react-and-nextjs.md)).
- Trap: preview and production share a token. Use separate tokens,
  read-only for the front end.

## Access and hooks

- Rule: access control decides who can read, update or delete each
  document, and what editors see in the admin; hooks run side effects
  at stages of the document lifecycle. [S5439]
- Starting point: three roles (editor, publisher, admin); only
  publishers can publish; the front end reads with a read-only key
  that sees only published content.
- Use hooks for: slug creation, image processing, the publish webhook,
  audit entries. Keep hooks fast; slow work goes to a queue.
- Trap: the public API exposes drafts or internal fields. Test as an
  anonymous caller.
- Trap: media. Set size and type limits, require alt text, and serve through a
  CDN with resized variants (see
  [media and fonts](../../frameworks/media-and-fonts.md)).

## Asset library

- Rule: one folder per type (photo, logo, document, video); every
  asset has required alt text in both languages and a rights field
  (owner, licence, end date); pages reference an asset by id, never by
  copied file. [judgment]
- Before delete, run a usage check: list every page that references
  the asset; block the delete while any remain.

## Choosing

- Payload, Strapi or Directus (self-hosted, code-first): fits a client with a
  developer, custom fields and data ownership concerns. Misfit: a client with no
  one to patch and host a server. Hosting in the UAE and data location are
  decisions for the client (see [uae](../../uae.md)).
- Sanity, Contentful or similar (hosted): fits a team that wants
  maintained infrastructure and live collaboration; has a usage price
  that the client approves (a new paid service also needs the
  owner). Misfit: tight
  budgets with many editors.
- Files in the repository (Markdown with content collections): fits a
  small site edited by a developer or through a Git-based editor.
  Misfit: editors who cannot use Git.
- WordPress as a headless source: fits a client already on WordPress
  who wants a new front end. Misfit: starting from nothing.
- Stay with the platform's own CMS (Shopify, Webflow): fits most small
  UAE businesses. Headless is a cost; justify it with a requirement
  the platform cannot meet.

## Quality gate

Done when the content types are written down and reviewed by the
client; every type has required SEO fields; the Arabic rule is stated
per type; an editor previewed a draft on the real front end; the
public API returns only published fields; and a publish triggers a
revalidation within a stated time.
