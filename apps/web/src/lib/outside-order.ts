// What a client is told when they ask for something outside their
// order (LEDGER 4qy). Nobody prices it; it can be added as a new order.
export const OUTSIDE_ORDER = {
  en: "This is outside your order; it can be added as a new order.",
  ar: "هذا خارج نطاق طلبك؛ ويمكن إضافته كطلب جديد." } as const;
