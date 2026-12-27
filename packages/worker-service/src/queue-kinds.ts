/** Kinds of team-queue matter that no person or seat closes: only the
 * thing itself does. Such a matter asks no one to act on the order. */
export const CLOSES_ITSELF: ReadonlySet<string> = new Set(["ads-door"]);
