// Money is the owner's (LEDGER 4gi; org/settled): no page lets an agent
// seat approve a purchase, a paid plan or a subscription. The words vary,
// so a sentence is at fault when it names a seat, a thing bought and an act
// of approval together, and leaves the owner out.
import fs from 'node:fs';
import path from 'node:path';

const SEAT = new RegExp('\\b(managing[- ]director|((operations|account|'
  + 'project|performance|creative|product)[- ](manager|lead|director))|'
  + '(costing|marketing|trend)[- ]analyst|[a-z]+[- ]specialist|'
  + '(web|logo|graphic|sound)[- ](developer|designer)|film[- ]editor|'
  + 'film[- ]producer|marketing[- ]strategist|quality[- ]reviewer|'
  + 'copywriter|compositor|colourist|the director)\\b', 'i');

const BOUGHT = new RegExp('\\bpurchas(e|es|ing)\\b(?! (event|intent))|'
  + '(?<!media[- ])\\bbuy(s|ing)?\\b(?!;)|'
  + '\\bpaid[- ](plan|tier|tool|service|seat|licen[cs]e|'
  + 'account|lookup|add-?on|version|upgrade|data|'
  + 'edition|product|feature)s?\\b|\\bsubscriptions? '
  + '(to|fee|cost)|\\b(tier|plan) (rise|upgrade)\\b|\\braising the plan\\b|'
  + '\\bupgrad\\w+ (the |a )?(tool|plan|tier)|\\btool is paid\\b|'
  + '\\b(decides?|settles?) (on )?((the|any|extra|new) )*spend\\b|'
  + '\\bpayment is the\\b|\\bapproval and payment\\b|\\bpaid test\\b|'
  + '\\bmore money\\b|\\b(is|are) paid[:;)]|\\(paid[;,)]|'
  + '\\b(proof|licence|license|subscription) cost\\b|\\bspend\\b[^.]{0,40}'
  + '\\b(tool|buying|upgrading)\\b', 'i');

const APPROVES = new RegExp('\\b(need(s|ed)?|approv(e|es|ed|al)|settl(e|es|ed)|'
  + 'decid(e|es|ed)|signs?( off)?|authori[sz](e|es|ed)|releases?|\'s act|'
  + 'go(es)? to|ask(s)?( for)?)\\b', 'i');

// The owner named as the one who pays, or spend inside an order's budget.
const OWNERS = /\bowner\b(?! of)|order'?s? (own )?budget/i;
const DENIES = /\b(not|no need for|without) (the )?owner\b/i;

const sentences = (text) => text.split(/\n\s*\n|\n(?=\s*([-*|#]|\d+\.) )/)
  .filter(Boolean).flatMap((b) => b.replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z`*(\[-])/));

// In the managing director's own pack the seat is spoken to as "you".
const SPOKEN = /\byou (decide|settle|approve|sign|release|authori[sz]e)/i;

/** The sentences of a page that hand a purchase to an agent seat. */
export const seatSpends = (text, own = false) => sentences(text)
  .filter((s) => (SEAT.test(s) && APPROVES.test(s) || own && SPOKEN.test(s))
    && BOUGHT.test(s)
    && (DENIES.test(s) || !OWNERS.test(s)))
  .map((s) => s.trim());

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? pages(path.join(dir, e.name))
    : /\.(md|json)$/.test(e.name) ? [path.join(dir, e.name)] : []));

/** Every page under skills/, each fault as `file: sentence`. */
export const packSpends = (root) => pages(path.join(root, 'skills'))
  .flatMap((f) => seatSpends(fs.readFileSync(f, 'utf8'),
    f.includes('/managing-director/'))
    .map((s) => `${path.relative(root, f)}: ${s}`));
