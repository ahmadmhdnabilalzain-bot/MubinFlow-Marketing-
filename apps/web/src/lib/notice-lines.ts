// What an order's notices say on a page: each sentence once, however
// often the same thing happened.
export const noticeLines = (notices: { text: string }[]): string[] =>
  [...new Set(notices.map((n) => n.text))];
