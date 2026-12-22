// The story of piece p2 for a lab order: the approved words, as beats.
const moves = (m) => m;
export const story = { beats: [
  { purpose: 'hook', words: 'Your systems have never been introduced.',
    moves: moves('The systems are strangers in one room.'),
    show: { kind: 'systems', systems: ['Quotation system', 'CRM', 'ERP',
      'Payroll', 'and many more'].map((name) => ({ name })) } },
  { purpose: 'tension', words: "You're the go-between.",
    moves: moves('One question is carried by hand between them.'),
    show: { kind: 'chat', who: 'Client', messages: [{ side: 'them',
      text: 'Any news on my claim?' }] } },
  { purpose: 'turn', words: "Now they're one.",
    moves: moves('They turn, meet and lock into one form.'),
    show: { kind: 'systems', systems: ['Quotation system', 'CRM', 'ERP',
      'Payroll'].map((name) => ({ name })),
    one: { name: 'MubinFlow - Insurance Brokers' } } },
  { purpose: 'payoff', words: 'Their own app shows it.',
    moves: moves('The question crosses in one line, out as an answer.'),
    show: { kind: 'app', title: 'Your claim',
      items: ['Filed', 'Under review'] } },
  { purpose: 'close', words: 'Finally introduced.',
    moves: moves('The wordmark is what they became.'),
    show: { kind: 'end', action: 'Book a demo' } }] };
