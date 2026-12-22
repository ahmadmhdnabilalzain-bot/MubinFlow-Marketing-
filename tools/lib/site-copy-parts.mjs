// The parts of the copy that are lists of short lines (first screen,
// tour lines, form, home sections, product questions), written together
// and passed through the Arabic gate in one call.
import { firstScreenDraft } from './site-first-screen.mjs';
import { turnsDraft } from './site-turns.mjs';
import { contactFormDraft } from './site-contact-form.mjs';
import { homeDraft } from './site-home.mjs';
import { faqDraft } from './site-faq.mjs';
import { gateGroups } from './site-gate-lines.mjs';
import { slugOf } from './site-facts.mjs';

/** Every draft, waiting for all so no paid answer is lost. */
async function all(drafts) {
  const done = await Promise.allSettled(drafts);
  const bad = done.filter((d) => d.status === 'rejected');
  if (bad.length > 0) throw new Error(bad.map((b) => b.reason.message)
    .join(' | '));
  return done.map((d) => d.value);
}

export async function lineParts(ctx, f, concept, h1) {
  const [screen, turns, form, home, ...faqs] = await all([
    firstScreenDraft(ctx, f, concept, h1), turnsDraft(ctx, f, concept),
    contactFormDraft(ctx, f), homeDraft(ctx, f),
    ...f.pages.map((name) => faqDraft(ctx, f, name))]);
  const parts = [screen, turns, form, home, ...faqs].filter(Boolean);
  const said = await gateGroups(ctx, 'website-copy-screens',
    parts.map((p) => p.group));
  const made = (p) => p?.build(said.get(p.group.key));
  return { screen: made(screen), turns: made(turns), form: made(form),
    home: made(home), faqs: new Map(faqs.filter(Boolean)
      .map((q) => [q.path, made(q)])) };
}

/** What a returned copy lacks that it must now hold, written and gated:
 * a form without a word, the home sections, a product's questions. */
export async function completed(ctx, f, body, formLacks, legal = []) {
  const lacking = f.pages.filter((name) => body.pages
    .some((p) => p.path === slugOf(name) && !p.faq));
  const [form, home, ...faqs] = await all([
    formLacks ? contactFormDraft(ctx, f) : undefined,
    body.home ? undefined : homeDraft(ctx, f),
    ...lacking.map((name) => faqDraft(ctx, f, name))]);
  const parts = [form, home, ...faqs].filter(Boolean);
  if (parts.length + legal.length === 0) return body;
  const said = await gateGroups(ctx, 'website-copy-new',
    [...parts, ...legal].map((p) => p.group));
  const made = (p) => p.build(said.get(p.group.key));
  const faq = new Map(faqs.filter(Boolean).map((q) => [q.path, made(q)]));
  const rows = new Map(legal.map(made).map((row) => [row.path, row]));
  // only the missing words are new: the returned form's own stay
  return { ...body, ...(form ? { contactForm:
    { ...made(form), ...body.contactForm } } : {}),
    ...(home ? { home: made(home) } : {}),
    pages: body.pages.map((p) => rows.get(p.path) ?? (faq.has(p.path)
      ? { ...p, faq: faq.get(p.path) } : p)) };
}
