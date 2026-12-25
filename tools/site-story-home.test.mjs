// A product with no filed story still has its section on the home page:
// its name links to its own page, else no page leads there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { storyHome } from './lib/site-build/story/home.mjs';

const both = (t) => ({ en: t, ar: t });
const group = (n) => ({ product: both(n), note: both('Demo'),
  action: both('Ask'), screens: [], to: '/contact' });

test('a product with no story still links to its page', () => {
  const groups = ['Brokers', 'Projects'].map(group);
  const lead = [{ k: 'h', level: 1, t: 'Head' }, { k: 'p', t: 'Said.' }];
  const html = storyHome({ lead, sections: [[{ k: 'p', t: 'Words.' }]] }, {
    lang: 'en', first: { groups, headline: both('Head'),
      lead: both('Said.'), menu: [] }, screens: {},
    links: ['/c', '/c'], about: ['/en/brokers', '/en/projects'],
    stories: { Brokers: { cover: { desk: 'd' }, pictures: { d: { en: {
      src: 'img/d.png', w: 16, h: 10 } } } } }, words: {},
    english: [[{ k: 'p', t: 'Words.' }]], count: () => '',
  }, { products: [], closing: { heading: both('End') } });
  assert.match(html, /<a href="\/en\/projects">/);
  assert.doesNotMatch(html.slice(html.indexOf('sty-moment')), /undefined/);
});
