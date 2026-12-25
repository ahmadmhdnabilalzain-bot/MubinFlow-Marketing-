/** A stand-in seat's yes to a ruling, as a real seat is asked to give it. */
export const had = (words) => JSON.stringify({ confirmed: true, words });

/** A manager's ruling as a stand-in gives it. */
export const ruled = (words, stands = true) =>
  JSON.stringify({ stands, words });
