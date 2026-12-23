// Text a client approves is never cut and never restated to fit a size
// (W-SITE-DOCS, 4za): every sentence is kept, whole.

/** All of `must`, then all of `may`. */
export const whole = (must, may = []) => [...must, ...may].join(' ');
