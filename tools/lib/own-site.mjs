// A rival is a business's own page: it gives its contact, menu or
// booking. A review or a guide about it is a source, never a rival.
const GUIDES = new RegExp('(^|\\.)(tripadvisor|zomato|yelp|wanderlog|'
  + 'restaurantguru|timeoutdubai|timeout|talabat|deliveroo|careem|google)'
  + '\\.[a-z.]+$');
const REVIEW = new RegExp('\\b(as an? [a-z ]+ myself|my (visit|experience)'
  + '|i (was|visited|tried|had|loved|ordered|recommend))\\b', 'i');
const CONTACT = [/\btel:|\bmailto:|wa\.me\/|api\.whatsapp\.com/i,
  /(\+971|\b00971|\b0(5\d|[2-9]))[ -]?\d{3}[ -]?\d{3,4}\b/,
  /\]\([^)]*(menu|order|book|reserv|contact)[^)]*\)/i, /\bAED ?\d/,
  /^#+ *(our (menu|locations|branches)|contact us)\b/im];

/** Why the page is not the business's own, or null when it is. */
export function notOwn(url, markdown) {
  const text = String(markdown);
  if (GUIDES.test(new URL(url).hostname)) return 'a guide or listing site';
  if (REVIEW.test(text)) return 'written as a visitor\'s review';
  return CONTACT.some((re) => re.test(text)) ? null
    : 'no contact, menu or booking of its own';
}
